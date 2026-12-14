import { Request, Response, NextFunction } from 'express';
import { leadsRepository } from '../repositories/leads.repository.js';
import { collaborationsRepository } from '../repositories/collaborations.repository.js';
import { legalRepository } from '../repositories/legal.repository.js';
import { isAdminKeyMatch } from '../lib/secrets.js';

function isAuthorized(req: Request): boolean {
  const provided = req.headers['x-admin-key'] as string | undefined;
  return isAdminKeyMatch(provided);
}

function escapeCsv(value: unknown): string {
  const raw = Array.isArray(value) ? value.join('; ') : String(value ?? '');
  // Mitigate CSV Formula Injection when opened in Excel / Google Sheets
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

function toCsv(rows: Record<string, any>[], columns: string[]): string {
  const header = columns.join(',');
  const lines = rows.map((row) => columns.map((col) => escapeCsv(row[col])).join(','));
  return [header, ...lines].join('\r\n');
}

export const getAdminLeads = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!isAuthorized(req)) {
      return res.status(401).json({ success: false, error: 'Clave de administrador inválida' });
    }

    const [data, collaborations, legalClaims] = await Promise.all([
      leadsRepository.getAllLeads(),
      collaborationsRepository.listAll(),
      legalRepository.listClaims().catch(() => []),
    ]);
    res.json({
      success: true,
      data: {
        ...data,
        collaborations,
        legalClaims,
        totals: {
          ...data.totals,
          collaborations: collaborations.length,
          legalClaims: legalClaims.length,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

export const verifyEscrowPayment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!isAuthorized(req)) {
      return res.status(401).json({ success: false, error: 'Clave de administrador inválida' });
    }
    const id = req.params.id;
    if (!id) {
      return res.status(400).json({ success: false, error: 'ID de colaboración inválido.' });
    }

    const existing = await collaborationsRepository.getById(id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Colaboración no encontrada.' });
    }

    const updated = await collaborationsRepository.updateById(id, {
      status: existing.status === 'applied' ? 'selected' : existing.status,
      escrowStatus: 'verified',
      verifiedAt: new Date().toISOString(),
    });

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

export const exportAdminLeadsCsv = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!isAuthorized(req)) {
      return res.status(401).json({ success: false, error: 'Clave de administrador inválida' });
    }

    const type = req.query.type === 'creators' ? 'creators' : 'campaigns';

    if (type === 'creators') {
      const creators = await leadsRepository.listCreators();
      const columns = [
        'id',
        'createdAt',
        'name',
        'handle',
        'location',
        'specialty',
        'platforms',
        'followers',
        'priceRange',
        'whatsapp',
        'email',
        'leadStatus',
      ];
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="creadores-leads.csv"');
      return res.send('\uFEFF' + toCsv(creators, columns));
    }

    const campaigns = await leadsRepository.listCampaigns();
    const columns = [
      'id',
      'createdAt',
      'brand_name',
      'brand_social',
      'product_service',
      'region',
      'objective',
      'target_platforms',
      'estimated_budget',
      'contact_whatsapp',
      'contact_email',
      'notes',
      'leadStatus',
    ];
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="campanas-leads.csv"');
    return res.send('\uFEFF' + toCsv(campaigns, columns));
  } catch (err) {
    next(err);
  }
};
