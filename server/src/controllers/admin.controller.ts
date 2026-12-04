import { Request, Response } from 'express';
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

export const getAdminLeads = (req: Request, res: Response) => {
  if (!isAuthorized(req)) {
    return res.status(401).json({ success: false, error: 'Clave de administrador inválida' });
  }

  res.json({ success: true, data: leadsRepository.getAllLeads() });
};

export const exportAdminLeadsCsv = (req: Request, res: Response) => {
  if (!isAuthorized(req)) {
    return res.status(401).json({ success: false, error: 'Clave de administrador inválida' });
  }

  const type = req.query.type === 'creators' ? 'creators' : 'campaigns';

  if (type === 'creators') {
    const creators = leadsRepository.listCreators();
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

  const campaigns = leadsRepository.listCampaigns();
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
};

