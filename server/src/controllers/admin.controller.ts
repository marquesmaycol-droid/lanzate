import { Request, Response, NextFunction } from 'express';
import { leadsRepository } from '../repositories/leads.repository.js';

function isAuthorized(req: Request): boolean {
  const expected = process.env.ADMIN_KEY?.trim() || 'lanzate-admin-dev';
  const provided =
    (req.headers['x-admin-key'] as string | undefined)?.trim() ||
    (typeof req.query.key === 'string' ? req.query.key.trim() : '');
  return provided === expected;
}

function escapeCsv(value: unknown): string {
  const raw = Array.isArray(value) ? value.join('; ') : String(value ?? '');
  return `"${raw.replace(/"/g, '""')}"`;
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

    const data = await leadsRepository.getAllLeads();
    res.json({ success: true, data });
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
