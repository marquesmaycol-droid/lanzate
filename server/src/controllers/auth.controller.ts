import { Request, Response, NextFunction } from 'express';
import { memoryDB } from '../db/memoryDB.js';
import { leadsRepository, sanitizeCampaignPublic, sanitizeCreatorPublic } from '../repositories/leads.repository.js';
import jwt from 'jsonwebtoken';

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const db = memoryDB.get();

  const user = db.users.find((u: any) => u.email === email && u.password_hash === password);
  if (!user) return res.status(401).json({ success: false, error: 'Credenciales inválidas' });

  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
  res.json({ success: true, data: { user, token } });
};

/**
 * Targeted account lookup so clients never fetch all users' private WhatsApp/emails.
 */
export const lookupAccount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { role, whatsapp, email, handle, campaignId, id } = req.body || {};

    if (role === 'entrepreneur') {
      const campaigns = await leadsRepository.lookupBusinessCampaigns({
        whatsapp,
        email,
        campaignId,
      });
      return res.json({
        success: true,
        data: campaigns.map(sanitizeCampaignPublic),
      });
    }

    if (role === 'influencer') {
      const creator = await leadsRepository.lookupCreatorAccount({
        handle,
        whatsapp,
        email,
        id,
      });
      return res.json({
        success: true,
        data: creator ? sanitizeCreatorPublic(creator) : null,
      });
    }

    return res.status(400).json({ success: false, error: 'Rol inválido para consulta.' });
  } catch (err) {
    next(err);
  }
};