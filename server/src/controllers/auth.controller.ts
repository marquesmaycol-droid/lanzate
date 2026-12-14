import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { memoryDB } from '../db/memoryDB.js';
import { leadsRepository, sanitizeCampaignPublic, sanitizeCreatorSelf } from '../repositories/leads.repository.js';
import { hashPassword, verifyPassword } from '../lib/password.js';
import { getJwtSecret } from '../lib/secrets.js';

function signAccountToken(payload: { id: string; role: 'entrepreneur' | 'influencer'; whatsapp?: string; email?: string }): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: '14d' });
}

async function resolveVerifiedOAuthEmail(accessToken?: string): Promise<string | null> {
  if (!accessToken) return null;
  const supaUrl = (process.env.SUPABASE_URL?.trim() || process.env.VITE_SUPABASE_URL?.trim() || '').replace(/\/+$/, '');
  const anonKey = (process.env.VITE_SUPABASE_ANON_KEY?.trim() || process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '');

  if (!supaUrl || !anonKey) {
    return null;
  }

  try {
    const res = await fetch(`${supaUrl}/auth/v1/user`, {
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data?.email === 'string' ? data.email.trim().toLowerCase() : null;
  } catch {
    return null;
  }
}

async function verifyOAuthEmail(accessToken?: string, expectedEmail?: string): Promise<boolean> {
  if (!accessToken || !expectedEmail) return false;
  const verifiedEmail = await resolveVerifiedOAuthEmail(accessToken);
  return Boolean(verifiedEmail && verifiedEmail === expectedEmail.trim().toLowerCase());
}

function verifyBearerSession(
  req: Request
): { id?: string; role?: string; email?: string; whatsapp?: string } | null {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) return null;
  try {
    return jwt.verify(token, getJwtSecret()) as {
      id?: string;
      role?: string;
      email?: string;
      whatsapp?: string;
    };
  } catch {
    return null;
  }
}

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const db = memoryDB.get();

  const user = db.users.find((u: any) => u.email === email && u.password_hash === password);
  if (!user) return res.status(401).json({ success: false, error: 'Credenciales inválidas' });

  const token = jwt.sign({ id: user.id, role: user.role }, getJwtSecret(), { expiresIn: '7d' });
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
    const rawAuthHeader = req.headers.authorization;
    const hasBearerHeader = Boolean(rawAuthHeader?.startsWith('Bearer '));
    const session = verifyBearerSession(req);
    const hasGoogleAuth = Boolean(email && oauthAccessToken && (await verifyOAuthEmail(oauthAccessToken, email)));

    if (hasBearerHeader && !session && !hasGoogleAuth && !password) {
      return res.status(401).json({
        success: false,
        code: 'SESSION_EXPIRED',
        error: 'Tu sesión expiró por seguridad. Vuelve a iniciar sesión.',
      });
    }

    if (normalizedRole === 'entrepreneur') {
      const hasValidSession = Boolean(session && session.role === 'entrepreneur' && session.id);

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

      const campaigns = await leadsRepository.lookupBusinessCampaigns(
        hasValidSession
          ? {
              campaignId: session!.id,
              whatsapp: session!.whatsapp,
              email: session!.email,
            }
          : hasGoogleAuth
            ? { email: String(email || '').trim().toLowerCase() }
            : {
                whatsapp: parsedManual?.whatsapp ?? whatsapp,
                email: parsedManual?.email ?? email,
              }
      );

      if (campaigns.length === 0) {
        if (hasValidSession) {
          return res.status(401).json({
            success: false,
            code: 'SESSION_EXPIRED',
            error: 'No encontramos tu sesión activa. Inicia sesión nuevamente.',
          });
        }
        if (hasGoogleAuth) {
          return res.json({ success: true, data: [] });
        }

        const creatorMatch = await leadsRepository.lookupCreatorAccount({
          whatsapp: parsedManual?.whatsapp ?? whatsapp,
          email: parsedManual?.email ?? email,
        });
        if (creatorMatch) {
          return res.status(403).json({
            success: false,
            code: 'WRONG_ROLE_ACCOUNT',
            registeredRole: 'influencer',
            error:
              'Estos datos pertenecen a una cuenta de Creador. Selecciona "Soy Creador" para iniciar sesión.',
          });
        }

        return res.status(404).json({
          success: false,
          code: 'ACCOUNT_NOT_FOUND',
          error: 'No encontramos ninguna cuenta de Marca registrada con ese correo o WhatsApp.',
        });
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
      const hasValidSession = Boolean(session && session.role === 'influencer' && session.id);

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

      const creator = await leadsRepository.lookupCreatorAccount(
        hasValidSession
          ? { id: session!.id }
          : hasGoogleAuth
            ? { email: String(email || '').trim().toLowerCase() }
            : {
                whatsapp: parsedManual?.whatsapp ?? whatsapp,
                email: parsedManual?.email ?? email,
              }
      );

      if (!creator) {
        if (hasValidSession) {
          return res.status(401).json({
            success: false,
            code: 'SESSION_EXPIRED',
            error: 'No encontramos tu sesión activa. Inicia sesión nuevamente.',
          });
        }
        if (hasGoogleAuth) {
          return res.json({ success: true, data: null });
        }

        const brandMatches = await leadsRepository.lookupBusinessCampaigns({
          whatsapp: parsedManual?.whatsapp ?? whatsapp,
          email: parsedManual?.email ?? email,
        });
        if (brandMatches.length > 0) {
          return res.status(403).json({
            success: false,
            code: 'WRONG_ROLE_ACCOUNT',
            registeredRole: 'entrepreneur',
            error:
              'Estos datos pertenecen a una cuenta de Marca. Selecciona "Soy Marca" para iniciar sesión.',
          });
        }

        return res.status(404).json({
          success: false,
          code: 'ACCOUNT_NOT_FOUND',
          error: 'No encontramos ningún perfil de Creador registrado con ese correo o WhatsApp.',
        });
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
        data: sanitizeCreatorSelf(creator),
        token,
      });
    }

    return res.status(400).json({ success: false, error: 'Rol inválido para consulta.' });
  } catch (err) {
    next(err);
  }
};

export const forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { role, email } = req.body || {};
    const normalizedRole = role === 'creator' || role === 'influencer' ? 'influencer' : role === 'entrepreneur' ? 'entrepreneur' : '';
    const emailKey = typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (!normalizedRole) {
      return res.status(400).json({ success: false, error: 'Selecciona si eres Negocio o Creador.' });
    }
    if (!emailKey || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailKey)) {
      return res.status(400).json({ success: false, error: 'Ingresa un correo electrónico válido.' });
    }

    const accountExists =
      normalizedRole === 'entrepreneur'
        ? (await leadsRepository.lookupBusinessCampaigns({ email: emailKey })).length > 0
        : Boolean(await leadsRepository.lookupCreatorAccount({ email: emailKey }));

    const originHeader =
      (typeof req.headers.origin === 'string' && req.headers.origin.trim()) ||
      process.env.APP_URL?.trim() ||
      `${req.protocol}://${req.get('host') || 'localhost:3000'}`;
    const cleanOrigin = originHeader.replace(/\/+$/, '');
    const redirectTo = `${cleanOrigin}/reset-password`;

    const supaUrl = (process.env.SUPABASE_URL?.trim() || process.env.VITE_SUPABASE_URL?.trim() || '').replace(/\/+$/, '');
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    const anonKey = process.env.VITE_SUPABASE_ANON_KEY?.trim() || serviceKey || '';

    if (accountExists && supaUrl && serviceKey) {
      try {
        await fetch(`${supaUrl}/auth/v1/admin/users`, {
          method: 'POST',
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email: emailKey, email_confirm: true }),
        });

        await fetch(`${supaUrl}/auth/v1/recover?redirect_to=${encodeURIComponent(redirectTo)}`, {
          method: 'POST',
          headers: {
            apikey: anonKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email: emailKey }),
        });
      } catch (err) {
        console.error('Supabase recover failed:', err);
      }
      return res.json({
        success: true,
        message: 'Si ese correo está registrado, enviamos un enlace a tu bandeja para restablecer tu contraseña.',
      });
    }

    let devResetUrl: string | undefined;
    if (accountExists && process.env.NODE_ENV !== 'production') {
      const resetToken = jwt.sign(
        { purpose: 'password_reset', role: normalizedRole, email: emailKey },
        getJwtSecret(),
        { expiresIn: '20m' }
      );
      devResetUrl = `/reset-password?token=${encodeURIComponent(resetToken)}&role=${normalizedRole}`;
      console.log(`[DEV PASSWORD RESET] ${cleanOrigin}${devResetUrl}`);
    }

    return res.json({
      success: true,
      message: 'Si ese correo está registrado, enviamos un enlace a tu bandeja para restablecer tu contraseña.',
      ...(devResetUrl ? { devResetUrl } : {}),
    });
  } catch (err) {
    next(err);
  }
};

export const resetPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { role, newPassword, oauthAccessToken, resetToken } = req.body || {};
    const passwordTrim = typeof newPassword === 'string' ? newPassword.trim() : '';

    if (passwordTrim.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Tu nueva contraseña debe tener al menos 6 caracteres.',
      });
    }

    let verifiedEmail: string | null = null;
    let resolvedRole: 'entrepreneur' | 'influencer' | '' =
      role === 'creator' || role === 'influencer'
        ? 'influencer'
        : role === 'entrepreneur'
          ? 'entrepreneur'
          : '';

    if (typeof oauthAccessToken === 'string' && oauthAccessToken.trim()) {
      verifiedEmail = await resolveVerifiedOAuthEmail(oauthAccessToken.trim());
    } else if (typeof resetToken === 'string' && resetToken.trim()) {
      try {
        const decoded = jwt.verify(resetToken.trim(), getJwtSecret()) as {
          purpose?: string;
          role?: string;
          email?: string;
        };
        if (decoded?.purpose === 'password_reset' && decoded?.email) {
          verifiedEmail = decoded.email.trim().toLowerCase();
          if (!resolvedRole && (decoded.role === 'entrepreneur' || decoded.role === 'influencer')) {
            resolvedRole = decoded.role;
          }
        }
      } catch {
        return res.status(401).json({
          success: false,
          error: 'El enlace de recuperación expiró o no es válido.',
        });
      }
    }

    if (!verifiedEmail) {
      return res.status(401).json({
        success: false,
        error: 'Enlace de recuperación inválido o expirado. Solicita uno nuevo.',
      });
    }

    if (!resolvedRole) {
      return res.status(400).json({
        success: false,
        error: 'Selecciona el tipo de cuenta (Negocio o Creador).',
      });
    }

    const passwordHash = hashPassword(passwordTrim);

    if (resolvedRole === 'influencer') {
      const creator = await leadsRepository.lookupCreatorAccount({ email: verifiedEmail });
      if (!creator) {
        return res.status(404).json({
          success: false,
          error: `No encontramos una cuenta de creador asociada a ${verifiedEmail}.`,
        });
      }
      await leadsRepository.updateCreator(creator.id, { password_hash: passwordHash });
      return res.json({
        success: true,
        message: 'Contraseña de creador actualizada correctamente. Ya puedes iniciar sesión.',
      });
    }

    const updatedBrand = await leadsRepository.updateBusinessPasswordByEmail(verifiedEmail, passwordHash);
    if (!updatedBrand) {
      return res.status(404).json({
        success: false,
        error: `No encontramos una cuenta de negocio asociada a ${verifiedEmail}.`,
      });
    }

    return res.json({
      success: true,
      message: 'Contraseña de marca actualizada correctamente. Ya puedes iniciar sesión.',
    });
  } catch (err) {
    next(err);
  }
};
