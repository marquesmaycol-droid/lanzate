import { createHash, timingSafeEqual } from 'crypto';

let warnedJwtFallback = false;
let warnedAdminFallback = false;

export function getJwtSecret(): string {
  const explicit = process.env.JWT_SECRET?.trim();
  if (explicit && explicit !== 'secret') {
    return explicit;
  }

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (serviceKey) {
    if (!warnedJwtFallback) {
      warnedJwtFallback = true;
      console.warn(
        '[SECURITY] JWT_SECRET no está configurado; derivando clave de firma desde SUPABASE_SERVICE_ROLE_KEY. Define JWT_SECRET explícitamente en producción.'
      );
    }
    return createHash('sha256').update(`lanzate-jwt:${serviceKey}`).digest('hex');
  }

  if (!warnedJwtFallback && (process.env.NODE_ENV === 'production' || process.env.VERCEL)) {
    warnedJwtFallback = true;
    console.error('[SECURITY CRITICAL] JWT_SECRET no configurado en producción.');
  }
  return 'lanzate-dev-only-jwt-secret';
}

export function getAdminKey(): string {
  const explicit = process.env.ADMIN_KEY?.trim();
  if (explicit) return explicit;

  if (!warnedAdminFallback && (process.env.NODE_ENV === 'production' || process.env.VERCEL)) {
    warnedAdminFallback = true;
    console.error('[SECURITY CRITICAL] ADMIN_KEY no configurado en producción.');
  }
  return 'lanzate-admin-dev';
}

export function isAdminKeyMatch(provided?: string): boolean {
  const cleanProvided = (provided || '').trim();
  const expected = getAdminKey();
  if (!cleanProvided || !expected) return false;

  const a = Buffer.from(cleanProvided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
