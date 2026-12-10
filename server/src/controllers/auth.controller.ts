import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { memoryDB } from '../db/memoryDB.js';
import { leadsRepository, sanitizeCampaignPublic, sanitizeCreatorPublic } from '../repositories/leads.repository.js';
import { verifyPassword } from '../lib/password.js';

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

function signAccountToken(payload: { id: string; role: 'entrepreneur' | 'influencer'; whatsapp?: string; email?: string }): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '14d' });
}

function decodeJwtEmail(token: string): string | null {
  try {
    const part = token.split('.')[1];
    if (!part) return null;
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const decoded = JSON.parse(Buffer.from(base64, 'base64').toString('utf8'));
    return typeof decoded?.email === 'string' ? decoded.email.trim().toLowerCase() : null;
  } catch {
    return null;
  }
}

async function verifyOAuthEmail(accessToken?: string, expectedEmail?: string): Promise<boolean> {
  if (!accessToken || !expectedEmail) return false;
  const target = expectedEmail.trim().toLowerCase();
  const supaUrl = (process.env.SUPABASE_URL?.trim() || process.env.VITE_SUPABASE_URL?.trim() || '').replace(/\/+$/, '');
  const anonKey = (process.env.VITE_SUPABASE_ANON_KEY?.trim() || process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '');

  if (supaUrl && anonKey) {
    try {
      const res = await fetch(`${supaUrl}/auth/v1/user`, {
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${accessToken}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        return String(data?.email || '').trim().toLowerCase() === target;
      }
      return false;
    } catch {
      // Fallback to JWT claim check on transient network issues
    }
  }

  return decodeJwtEmail(accessToken) === target;
}

function verifyBearerSession(req: Request): { id?: string; role?: string } | null {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) return null;
  try {
    return jwt.verify(token, JWT_SECRET) as { id?: string; role?: string };
  } catch {
    return null;
  }
}

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const db = memoryDB.get();

  const user = db.users.find((u: any) => u.email === email && u.password_hash === password);
  if (!user) return res.status(401).json({ success: false, error: 'Credenciales inválidas' });

  const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ success: true, data: { user, token } });
};

/**
 * Parses a manual login identifier (`email` or phone/WhatsApp number).
 * Does not accept @handle so manual login works strictly via email or WhatsApp.
 */
function parseLoginIdentifier(input: {
  identifier?: unknown;
  email?: unknown;
  whatsapp?: unknown;
}): { email?: string; whatsapp?: string } | null {
  const raw = typeof input.identifier === 'string' ? input.identifier.trim() : '';
  const candidate = raw || String(input.email || input.whatsapp || '').trim();
  if (!candidate) return null;

  if (candidate.includes('@') && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidate)) {
    return { email: candidate.toLowerCase() };
  }

  // Only treat as phone if it doesn't start with '@' (avoid matching handle digits as phone)
  if (!candidate.startsWith('@')) {
    const digits = candidate.replace(/\D/g, '');
    if (digits.length >= 6) {
      return { whatsapp: candidate };
    }
  }

  return null;
}

/**
 * Authenticated account lookup:
 * - Google OAuth: verified via `oauthAccessToken` matching `email`
 * - Manual login (Email or WhatsApp): requires `password` verified against `password_hash`
 * - Portal refresh/hydration: verified via Bearer JWT or unguessable `campaignId`
 */
export const lookupAccount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      role,
      identifier,
      whatsapp,
      email,
      password,
      oauthAccessToken,
      campaignId,
      id,
    } = req.body || {};

    const normalizedRole = role === 'creator' ? 'influencer' : role;
    const session = verifyBearerSession(req);
    const hasGoogleAuth = Boolean(email && oauthAccessToken && (await verifyOAuthEmail(oauthAccessToken, email)));

    if (normalizedRole === 'entrepreneur') {
      const hasValidSession =
        (session && session.role === 'entrepreneur') || Boolean(campaignId);

      let parsedManual: { email?: string; whatsapp?: string } | null = null;
      if (!hasGoogleAuth && !hasValidSession) {
        parsedManual = parseLoginIdentifier({ identifier, email, whatsapp });
        if (!parsedManual) {
          return res.status(400).json({
            success: false,
            error: 'Ingresa un correo electrónico válido o número de WhatsApp.',
          });
        }
        if (!password || typeof password !== 'string' || !password.trim()) {
          return res.status(400).json({
            success: false,
            error: 'Ingresa tu contraseña para continuar.',
          });
        }
      }

      const campaigns = await leadsRepository.lookupBusinessCampaigns({
        whatsapp: parsedManual?.whatsapp ?? whatsapp,
        email: parsedManual?.email ?? email,
        campaignId,
      });

      if (campaigns.length === 0) {
        return res.json({ success: true, data: [] });
      }

      if (!hasGoogleAuth && !hasValidSession) {
        const storedHashes = campaigns.map((c) => c.password_hash).filter(Boolean);
        if (storedHashes.length === 0) {
          return res.status(403).json({
            success: false,
            code: 'PASSWORD_NOT_SET',
            error: 'Esta cuenta se creó con Google o sin contraseña. Ingresa con Google para acceder.',
          });
        }
        const matchesPassword = storedHashes.some((hash) => verifyPassword(password, hash));
        if (!matchesPassword) {
          return res.status(401).json({
            success: false,
            error: 'Contraseña incorrecta. Verifica tus datos e intenta nuevamente.',
          });
        }
      }

      const first = campaigns[0];
      const token = signAccountToken({
        id: first.id,
        role: 'entrepreneur',
        whatsapp: first.contact_whatsapp || parsedManual?.whatsapp || whatsapp,
        email: first.contact_email || parsedManual?.email || email,
      });

      return res.json({
        success: true,
        data: campaigns.map(sanitizeCampaignPublic),
        token,
      });
    }

    if (normalizedRole === 'influencer') {
      const hasValidSession = session && session.role === 'influencer';

      let parsedManual: { email?: string; whatsapp?: string } | null = null;
      if (!hasGoogleAuth && !hasValidSession) {
        parsedManual = parseLoginIdentifier({ identifier, email, whatsapp });
        if (!parsedManual) {
          return res.status(400).json({
            success: false,
            error: 'Ingresa un correo electrónico válido o número de WhatsApp.',
          });
        }
        if (!password || typeof password !== 'string' || !password.trim()) {
          return res.status(400).json({
            success: false,
            error: 'Ingresa tu contraseña para continuar.',
          });
        }
      }

      const creator = await leadsRepository.lookupCreatorAccount({
        whatsapp: parsedManual?.whatsapp ?? whatsapp,
        email: parsedManual?.email ?? email,
        id,
      });

      if (!creator) {
        return res.json({ success: true, data: null });
      }

      if (!hasGoogleAuth && !hasValidSession) {
        if (!creator.password_hash) {
          return res.status(403).json({
            success: false,
            code: 'PASSWORD_NOT_SET',
            error: 'Esta cuenta se creó con Google o sin contraseña. Ingresa con Google para acceder.',
          });
        }
        if (!verifyPassword(password, creator.password_hash)) {
          return res.status(401).json({
            success: false,
            error: 'Contraseña incorrecta. Verifica tus datos e intenta nuevamente.',
          });
        }
      }

      const token = signAccountToken({
        id: creator.id,
        role: 'influencer',
        whatsapp: creator.whatsapp,
        email: creator.email,
      });

      return res.json({
        success: true,
        data: sanitizeCreatorPublic(creator),
        token,
      });
    }

    return res.status(400).json({ success: false, error: 'Rol inválido para consulta.' });
  } catch (err) {
    next(err);
  }
};
