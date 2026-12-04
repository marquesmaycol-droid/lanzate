import { Request, Response } from 'express';
import { leadsRepository } from '../repositories/leads.repository.js';
import { notificationService } from '../services/notification.service.js';

export const listCreators = (_req: Request, res: Response) => {
  res.json({ success: true, data: leadsRepository.listCreators() });
};

export const getCreatorById = (req: Request, res: Response) => {
  const profile = leadsRepository.getCreatorById(req.params.id);
  if (!profile) {
    return res.status(404).json({ success: false, error: 'Creador no encontrado' });
  }
  res.json({ success: true, data: profile });
};

export const registerCreator = (req: Request, res: Response) => {
  const payload = req.body?.creator ?? req.body;

  if (!payload || typeof payload !== 'object' || !payload.name || !payload.handle) {
    return res.status(400).json({
      success: false,
      error: 'Se requiere al menos nombre y usuario/handle del creador.',
    });
  }

  const saved = leadsRepository.saveCreator(payload);
  notificationService.notifyNewCreator(saved);

  res.status(201).json({ success: true, data: saved });
};

