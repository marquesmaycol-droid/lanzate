import { Request, Response, NextFunction } from 'express';
import { leadsRepository } from '../repositories/leads.repository.js';
import { notificationService } from '../services/notification.service.js';

export const listCreators = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await leadsRepository.listCreators();
    res.json({ success: true, data });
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
    res.json({ success: true, data: profile });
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

    const saved = await leadsRepository.saveCreator(payload);
    notificationService.notifyNewCreator(saved);

    res.status(201).json({ success: true, data: saved });
  } catch (err) {
    next(err);
  }
};
