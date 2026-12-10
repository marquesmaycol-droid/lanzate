import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { leadsRepository, sanitizeCreatorPublic } from '../repositories/leads.repository.js';
import { notificationService } from '../services/notification.service.js';
import { hashPassword } from '../lib/password.js';

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

export const listCreators = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await leadsRepository.listCreators();
    res.json({ success: true, data: data.map(sanitizeCreatorPublic) });
  } catch (err) {
    next(err);
  }
};

export const getCreatorById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await leadsRepository.getCreatorById(req.params.id);
    if (!profile) {
      return res.status(404).json({ success: false, error: 'Creador no encontrado' });
    }
    res.json({ success: true, data: sanitizeCreatorPublic(profile) });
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

export const updateCreator = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const payload = req.body?.creator ?? req.body;
    const id = req.params.id;
    if (!id || !payload) {
      return res.status(400).json({ success: false, error: 'Datos inválidos para actualizar.' });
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
