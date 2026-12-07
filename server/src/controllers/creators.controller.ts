import { Request, Response, NextFunction } from 'express';
import { leadsRepository, sanitizeCreatorPublic } from '../repositories/leads.repository.js';
import { notificationService } from '../services/notification.service.js';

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
        error: 'Se requiere al menos nombre y usuario/handle del creador.',
      });
    }

    const existing = await leadsRepository.findDuplicateCreator({
      handle: payload.handle,
      whatsapp: payload.whatsapp,
      email: payload.email,
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        code: 'DUPLICATE_CREATOR',
        error: 'Ya existe un perfil registrado con ese @usuario, WhatsApp o correo.',
        data: existing,
      });
    }

    const saved = await leadsRepository.saveCreator(payload);
    notificationService.notifyNewCreator(saved);

    res.status(201).json({ success: true, data: saved });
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

    const updated = await leadsRepository.updateCreator(id, payload);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Creador no encontrado.' });
    }

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};
