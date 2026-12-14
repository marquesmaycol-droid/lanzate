import { Request, Response, NextFunction } from 'express';
import { legalRepository } from '../repositories/legal.repository.js';
import { notificationService } from '../services/notification.service.js';
import { isAdminKeyMatch } from '../lib/secrets.js';

export const createLegalClaim = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = req.body || {};
    const fullName = String(body.fullName || '').trim();
    const documentType = body.documentType;
    const documentNumber = String(body.documentNumber || '').trim();
    const address = String(body.address || '').trim();
    const phone = String(body.phone || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const isMinor = Boolean(body.isMinor);
    const guardianName = String(body.guardianName || '').trim();
    const claimType = body.claimType === 'queja' ? 'queja' : body.claimType === 'reclamo' ? 'reclamo' : '';
    const serviceDescription = String(body.serviceDescription || '').trim();
    const detail = String(body.detail || '').trim();
    const consumerRequest = String(body.consumerRequest || '').trim();
    const amountRaw = body.amountClaimed;

    if (fullName.length < 3) {
      return res.status(400).json({ success: false, error: 'Ingresa tu nombre completo o razón social.' });
    }
    if (!['DNI', 'CE', 'RUC', 'Pasaporte'].includes(documentType) || documentNumber.length < 6) {
      return res.status(400).json({ success: false, error: 'Ingresa un documento de identidad válido.' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, error: 'Ingresa un correo electrónico válido.' });
    }
    if (phone.replace(/\D/g, '').length < 7) {
      return res.status(400).json({ success: false, error: 'Ingresa un número telefónico válido.' });
    }
    if (address.length < 5) {
      return res.status(400).json({ success: false, error: 'Ingresa tu domicilio o distrito.' });
    }
    if (isMinor && guardianName.length < 3) {
      return res.status(400).json({
        success: false,
        error: 'Ingresa el nombre del padre, madre o representante del menor.',
      });
    }
    if (!claimType) {
      return res.status(400).json({ success: false, error: 'Selecciona si registras un Reclamo o Queja.' });
    }
    if (!serviceDescription || detail.length < 10 || consumerRequest.length < 5) {
      return res.status(400).json({
        success: false,
        error: 'Completa el servicio, detalle y pedido concreto de tu hoja de reclamación.',
      });
    }

    const amountClaimed =
      amountRaw !== undefined && amountRaw !== null && amountRaw !== '' && Number.isFinite(Number(amountRaw))
        ? Math.max(0, Number(amountRaw))
        : undefined;

    const saved = await legalRepository.createClaim({
      fullName,
      documentType,
      documentNumber,
      address,
      phone,
      email,
      isMinor,
      guardianName: isMinor ? guardianName : undefined,
      claimType,
      serviceDescription,
      amountClaimed,
      detail,
      consumerRequest,
    });

    notificationService.notifyNewLegalClaim(saved);

    return res.status(201).json({ success: true, data: saved });
  } catch (err) {
    next(err);
  }
};

export const listLegalClaims = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const provided = req.headers['x-admin-key'] as string | undefined;
    if (!isAdminKeyMatch(provided)) {
      return res.status(401).json({ success: false, error: 'Clave de administrador inválida.' });
    }
    const claims = await legalRepository.listClaims();
    return res.json({ success: true, data: claims });
  } catch (err) {
    next(err);
  }
};
