import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthRequest } from '../middleware/auth.middleware.js';
import { leadsRepository, sanitizeCampaignPublic, sanitizeCreatorPublic, sanitizeCreatorUnlockedForBrand } from '../repositories/leads.repository.js';
import { getUnlockedCreatorIdsForRequest } from './creators.controller.js';
import { notificationService } from '../services/notification.service.js';
import { getMatchesForCampaign } from '../services/matchingEngine.js';
import { hashPassword } from '../lib/password.js';

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

function getAuthenticatedBusinessSession(req: Request): { id?: string; role?: string; email?: string } | null {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id?: string; role?: string; email?: string };
    return decoded?.role === 'entrepreneur' ? decoded : null;
  } catch {
    return null;
  }
}

export const getAllCampaigns = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await leadsRepository.listCampaigns();
    res.json({ success: true, data: data.map(sanitizeCampaignPublic) });
  } catch (err) {
    next(err);
  }
};

export const getCampaignById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const campaign = await leadsRepository.getCampaignById(req.params.id);
    if (!campaign) return res.status(404).json({ success: false, error: 'Campaña no encontrada' });
    res.json({ success: true, data: sanitizeCampaignPublic(campaign) });
  } catch (err) {
    next(err);
  }
};

export const createCampaign = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const body = req.body || {};
    const existingSession = getAuthenticatedBusinessSession(req);
    const brandId = req.user?.id || existingSession?.id || 'lead_public_user';

    const phoneDigits = String(body.contact_whatsapp || '').replace(/\D/g, '');
    if (phoneDigits.length < 9) {
      return res.status(400).json({
        success: false,
        error: 'Ingresa un número de WhatsApp válido (9 dígitos).',
      });
    }

    const rawEmail =
      (typeof body.contact_email === 'string' && body.contact_email.trim()) ||
      existingSession?.email ||
      '';
    const normalizedEmail = rawEmail.trim().toLowerCase();
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        error: 'Ingresa un correo electrónico válido.',
      });
    }

    let passwordHashToStore: string | undefined;

    if (!existingSession) {
      const existingBusiness = await leadsRepository.findDuplicateBusiness({
        whatsapp: body.contact_whatsapp,
        email: normalizedEmail,
      });

      if (existingBusiness) {
        return res.status(409).json({
          success: false,
          code: 'DUPLICATE_BUSINESS',
          error:
            'Ya existe una cuenta de negocio registrada con ese WhatsApp o correo. Inicia sesión para crear nuevas campañas.',
        });
      }

      const rawPassword = typeof body.password === 'string' ? body.password.trim() : '';
      if (rawPassword.length < 6) {
        return res.status(400).json({
          success: false,
          error: 'Crea una contraseña de al menos 6 caracteres para proteger tu cuenta.',
        });
      }
      passwordHashToStore = hashPassword(rawPassword);
    } else if (existingSession.id) {
      const existingCampaign = await leadsRepository.getCampaignById(existingSession.id);
      if (existingCampaign?.password_hash) {
        passwordHashToStore = existingCampaign.password_hash;
      }
    }

    const { password: _plain, ...cleanBody } = body;
    const newCamp = await leadsRepository.saveCampaign({
      ...cleanBody,
      contact_email: normalizedEmail,
      brand_id: brandId,
      ...(passwordHashToStore ? { password_hash: passwordHashToStore } : {}),
    });

    notificationService.notifyNewCampaign(newCamp);

    const token = jwt.sign(
      {
        id: newCamp.id,
        role: 'entrepreneur',
        whatsapp: newCamp.contact_whatsapp,
        email: newCamp.contact_email,
      },
      JWT_SECRET,
      { expiresIn: '14d' }
    );

    res.status(201).json({ success: true, data: newCamp, token });
  } catch (err) {
    next(err);
  }
};

export const getCampaignMatches = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const campaign = await leadsRepository.getCampaignById(req.params.id);

    if (!campaign) {
      return res.status(404).json({ success: false, error: 'Campaña no encontrada' });
    }

    const queryOverrides: any = {};
    if (req.query.region) queryOverrides.region = req.query.region as string;
    if (req.query.category) queryOverrides.category = req.query.category as string;

    const mergedCampaign = { ...campaign, ...queryOverrides };

    const [allProfiles, unlockedIds] = await Promise.all([
      leadsRepository.listCreators(),
      getUnlockedCreatorIdsForRequest(req),
    ]);
    const sanitized = allProfiles.map((p: any) =>
      unlockedIds.has(p.id) ? sanitizeCreatorUnlockedForBrand(p) : sanitizeCreatorPublic(p)
    );
    const matches = getMatchesForCampaign(mergedCampaign, sanitized);

    res.json({ success: true, data: matches });
  } catch (err) {
    next(err);
  }
};
