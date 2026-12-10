import { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import os from 'os';
import path from 'path';
import jwt from 'jsonwebtoken';
import { AuthRequest } from '../middleware/auth.middleware.js';
import { leadsRepository, sanitizeCreatorPublic, sanitizeCreatorUnlockedForBrand } from '../repositories/leads.repository.js';
import { collaborationsRepository } from '../repositories/collaborations.repository.js';
import { notificationService } from '../services/notification.service.js';
import { hashPassword } from '../lib/password.js';
import { validateAntiContactText } from '../lib/privacy.js';

const JWT_SECRET = process.env.JWT_SECRET || 'secret';
const STORAGE_BUCKET = 'creator-portfolios';
const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
const MAX_VIDEO_BYTES = 25 * 1024 * 1024;
const LOCAL_MEDIA_DIR = path.join(os.tmpdir(), 'lanzate-creator-media');

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
};

function getOwnershipError(req: AuthRequest, id: string): { status: number; error: string } | null {
  if (!req.user) {
    return { status: 401, error: 'Inicia sesión como creador para continuar.' };
  }
  if (req.user.role !== 'influencer' || req.user.id !== id) {
    return { status: 403, error: 'No tienes permiso para modificar este perfil.' };
  }
  return null;
}

function isSafeMediaUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith('/api/creators/media/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export async function getUnlockedCreatorIdsForRequest(req: Request): Promise<Set<string>> {
  const unlocked = new Set<string>();
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) return unlocked;

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as {
      id?: string;
      role?: string;
      email?: string;
      whatsapp?: string;
    };
    if (decoded?.role !== 'entrepreneur') return unlocked;

    const campaigns = await leadsRepository.lookupBusinessCampaigns({
      campaignId: decoded.id,
      whatsapp: decoded.whatsapp,
      email: decoded.email,
    });
    const ids = campaigns.map((c: any) => c.id).filter(Boolean);
    if (ids.length === 0) return unlocked;

    const collabs = await collaborationsRepository.listByCampaignIds(ids);
    collabs.forEach((col) => {
      if (col.escrowStatus === 'verified' || col.escrowStatus === 'released') {
        unlocked.add(col.creatorId);
      }
    });
  } catch {
    // Ignore invalid/expired token on optional public read routes
  }
  return unlocked;
}

export const listCreators = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [data, unlockedIds] = await Promise.all([
      leadsRepository.listCreators(),
      getUnlockedCreatorIdsForRequest(req),
    ]);
    res.json({
      success: true,
      data: data.map((c: any) =>
        unlockedIds.has(c.id) ? sanitizeCreatorUnlockedForBrand(c) : sanitizeCreatorPublic(c)
      ),
    });
  } catch (err) {
    next(err);
  }
};

export const getCreatorById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [profile, unlockedIds] = await Promise.all([
      leadsRepository.getCreatorById(req.params.id),
      getUnlockedCreatorIdsForRequest(req),
    ]);
    if (!profile) {
      return res.status(404).json({ success: false, error: 'Creador no encontrado' });
    }
    const payload = unlockedIds.has(profile.id)
      ? sanitizeCreatorUnlockedForBrand(profile)
      : sanitizeCreatorPublic(profile);
    res.json({ success: true, data: payload });
  } catch (err) {
    next(err);
  }
};

export const registerCreator = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payload = req.body?.creator ?? req.body;

    if (!payload || typeof payload !== 'object' || !payload.name || !payload.handle) {
      return res.status(400).json({
        success: false,
        error: 'Se requiere al menos nombre y usuario del creador.',
      });
    }

    const phoneDigits = String(payload.whatsapp || '').replace(/\D/g, '');
    if (phoneDigits.length < 9) {
      return res.status(400).json({
        success: false,
        error: 'Ingresa un número de WhatsApp válido (9 dígitos).',
      });
    }

    const normalizedEmail = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        error: 'Ingresa un correo electrónico válido.',
      });
    }

    const rawPassword = typeof payload.password === 'string' ? payload.password.trim() : '';
    if (rawPassword.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Crea una contraseña de al menos 6 caracteres para proteger tu cuenta.',
      });
    }

    const existing = await leadsRepository.findDuplicateCreator({
      handle: payload.handle,
      whatsapp: payload.whatsapp,
      email: normalizedEmail,
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        code: 'DUPLICATE_CREATOR',
        error: 'Ya existe una cuenta registrada con ese @usuario, WhatsApp o correo.',
        data: sanitizeCreatorPublic(existing),
      });
    }

    const { password: _plain, ...restPayload } = payload;
    const saved = await leadsRepository.saveCreator({
      ...restPayload,
      email: normalizedEmail,
      password_hash: hashPassword(rawPassword),
    });
    notificationService.notifyNewCreator(saved);

    const token = jwt.sign(
      { id: saved.id, role: 'influencer', email: saved.email },
      JWT_SECRET,
      { expiresIn: '14d' }
    );

    res.status(201).json({ success: true, data: saved, token });
  } catch (err) {
    next(err);
  }
};

export const updateCreator = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const payload = req.body?.creator ?? req.body;
    const id = req.params.id;
    if (!id || !payload) {
      return res.status(400).json({ success: false, error: 'Datos inválidos para actualizar.' });
    }

    const authErr = getOwnershipError(req, id);
    if (authErr) {
      return res.status(authErr.status).json({ success: false, error: authErr.error });
    }

    if (payload.bio !== undefined) {
      const bioText = String(payload.bio || '').trim();
      if (bioText.length > 240) {
        return res.status(400).json({
          success: false,
          error: 'Tu bio corta no debe superar los 240 caracteres.',
        });
      }
      const bioCheck = validateAntiContactText(bioText);
      if (!bioCheck.ok) {
        return res.status(400).json({ success: false, error: bioCheck.error });
      }
      payload.bio = bioCheck.clean;
    }

    if (payload.socialUrl !== undefined) {
      const social = String(payload.socialUrl || '').trim();
      if (social && !/^https:\/\/.+/i.test(social)) {
        return res.status(400).json({
          success: false,
          error: 'Ingresa un enlace válido de tu red social que empiece con https://',
        });
      }
      payload.socialUrl = social;
    }

    if (payload.payoutMethod !== undefined) {
      const method = String(payload.payoutMethod || '').trim();
      if (method && !['Yape', 'Plin', 'CCI'].includes(method)) {
        return res.status(400).json({
          success: false,
          error: 'Método de cobro no válido. Elige Yape, Plin o CCI.',
        });
      }
      const account = String(payload.payoutAccount || '').replace(/\s+/g, '').trim();
      if (method && !account) {
        return res.status(400).json({
          success: false,
          error: 'Ingresa el número o cuenta CCI donde recibirás tus cobros.',
        });
      }
      if ((method === 'Yape' || method === 'Plin') && !/^\d{9}$/.test(account.replace(/^\+?51/, ''))) {
        return res.status(400).json({
          success: false,
          error: `Ingresa un número de ${method} válido de 9 dígitos.`,
        });
      }
      if (method === 'CCI' && !/^\d{20}$/.test(account)) {
        return res.status(400).json({
          success: false,
          error: 'El CCI debe tener exactamente 20 dígitos.',
        });
      }
      payload.payoutMethod = method;
      payload.payoutAccount = account;
    }

    if (payload.avatarUrl !== undefined && !isSafeMediaUrl(String(payload.avatarUrl || '').trim())) {
      return res.status(400).json({
        success: false,
        error: 'URL de foto de perfil inválida.',
      });
    }

    if (payload.portfolioVideos !== undefined) {
      if (!Array.isArray(payload.portfolioVideos) || payload.portfolioVideos.length > 3) {
        return res.status(400).json({
          success: false,
          error: 'Puedes guardar máximo 3 videos en tu portafolio.',
        });
      }
      const invalidVideo = payload.portfolioVideos.some(
        (u: unknown) => typeof u !== 'string' || !u.trim() || !isSafeMediaUrl(u.trim())
      );
      if (invalidVideo) {
        return res.status(400).json({
          success: false,
          error: 'Uno de los videos del portafolio tiene una URL inválida.',
        });
      }
    }

    const { password, ...restPayload } = payload;
    const updateInput = {
      ...restPayload,
      ...(typeof password === 'string' && password.trim().length >= 6
        ? { password_hash: hashPassword(password.trim()) }
        : {}),
    };

    const updated = await leadsRepository.updateCreator(id, updateInput);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Creador no encontrado.' });
    }

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

export const createUploadSignedUrl = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id;
    const authErr = getOwnershipError(req, id);
    if (authErr) {
      return res.status(authErr.status).json({ success: false, error: authErr.error });
    }

    const { kind, contentType, sizeBytes } = req.body || {};
    if (kind !== 'avatar' && kind !== 'video') {
      return res.status(400).json({ success: false, error: 'Tipo de archivo inválido.' });
    }

    const mime = String(contentType || '').toLowerCase().trim();
    const ext = MIME_TO_EXT[mime];
    if (
      !ext ||
      (kind === 'avatar' && !mime.startsWith('image/')) ||
      (kind === 'video' && !mime.startsWith('video/'))
    ) {
      return res.status(400).json({
        success: false,
        error:
          kind === 'avatar'
            ? 'Formato no permitido. Usa JPG, PNG o WebP.'
            : 'Formato no permitido. Sube video MP4 o WebM sin marca de agua.',
      });
    }

    const size = Number(sizeBytes || 0);
    const maxBytes = kind === 'avatar' ? MAX_AVATAR_BYTES : MAX_VIDEO_BYTES;
    if (!Number.isFinite(size) || size <= 0 || size > maxBytes) {
      return res.status(400).json({
        success: false,
        error:
          kind === 'avatar'
            ? 'La foto debe pesar máximo 5 MB.'
            : 'El video debe pesar máximo 25 MB.',
      });
    }

    const flatName = `${id}-${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const objectPath = `${id}/${flatName}`;

    const supaUrl = (process.env.SUPABASE_URL?.trim() || process.env.VITE_SUPABASE_URL?.trim() || '').replace(
      /\/+$/,
      ''
    );
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

    if (supaUrl && serviceKey) {
      const signRes = await fetch(
        `${supaUrl}/storage/v1/object/upload/sign/${STORAGE_BUCKET}/${objectPath}`,
        {
          method: 'POST',
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({}),
        }
      );

      if (!signRes.ok) {
        const errText = await signRes.text();
        return res.status(502).json({
          success: false,
          error: `No pudimos autorizar la subida en Supabase Storage (${signRes.status}). Verifica el bucket "${STORAGE_BUCKET}".`,
          detail: errText,
        });
      }

      const signJson: any = await signRes.json();
      const rawUrl = String(signJson?.url || '');
      const signedUrl = rawUrl.startsWith('http')
        ? rawUrl
        : rawUrl.startsWith('/storage/v1')
          ? `${supaUrl}${rawUrl}`
          : `${supaUrl}/storage/v1${rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`}`;
      const publicUrl = `${supaUrl}/storage/v1/object/public/${STORAGE_BUCKET}/${objectPath}`;

      return res.json({
        success: true,
        data: {
          mode: 'signed_url',
          signedUrl,
          publicUrl,
          contentType: mime,
        },
      });
    }

    return res.json({
      success: true,
      data: {
        mode: 'local',
        signedUrl: `/api/creators/${encodeURIComponent(id)}/local-media/${encodeURIComponent(flatName)}`,
        publicUrl: `/api/creators/media/${encodeURIComponent(flatName)}`,
        contentType: mime,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const uploadLocalMedia = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id;
    const authErr = getOwnershipError(req, id);
    if (authErr) {
      return res.status(authErr.status).json({ success: false, error: authErr.error });
    }

    const safeFile = path.basename(req.params.fileName || '');
    if (!safeFile || !safeFile.startsWith(`${id}-`) || !Buffer.isBuffer(req.body)) {
      return res.status(400).json({ success: false, error: 'Archivo inválido.' });
    }

    fs.mkdirSync(LOCAL_MEDIA_DIR, { recursive: true });
    fs.writeFileSync(path.join(LOCAL_MEDIA_DIR, safeFile), req.body);

    return res.json({
      success: true,
      publicUrl: `/api/creators/media/${encodeURIComponent(safeFile)}`,
    });
  } catch (err) {
    next(err);
  }
};

export const serveLocalMedia = (req: Request, res: Response) => {
  const safeFile = path.basename(req.params.fileName || '');
  if (!safeFile) return res.status(404).end();
  const fullPath = path.resolve(LOCAL_MEDIA_DIR, safeFile);
  if (!fullPath.startsWith(path.resolve(LOCAL_MEDIA_DIR)) || !fs.existsSync(fullPath)) {
    return res.status(404).end();
  }
  return res.sendFile(fullPath);
};
