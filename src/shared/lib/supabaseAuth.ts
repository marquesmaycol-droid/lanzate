export interface GoogleAuthUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  accessToken: string;
}

export type OAuthIntent =
  | 'creator-register'
  | 'create-campaign'
  | 'auth-modal'
  | 'business-portal'
  | 'creator-portal';

interface StoredOAuthIntent {
  intent: OAuthIntent;
  role?: 'entrepreneur' | 'influencer';
}

const INTENT_KEY = 'lanzate_oauth_intent';
const USER_KEY = 'lanzate_google_user';
const RECOVERY_TOKEN_KEY = 'lanzate_recovery_token';

export function getStoredRecoveryToken(): string {
  try {
    return sessionStorage.getItem(RECOVERY_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function clearStoredRecoveryToken(): void {
  try {
    sessionStorage.removeItem(RECOVERY_TOKEN_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getSupabaseClientConfig(): { url: string; anonKey: string } | null {
  const rawUrl = ((import.meta as any).env?.VITE_SUPABASE_URL as string | undefined)?.trim();
  const anonKey = ((import.meta as any).env?.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';
  if (!rawUrl) return null;
  const cleanUrl = rawUrl.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
  return { url: cleanUrl, anonKey };
}

export function getStoredGoogleUser(): GoogleAuthUser | null {
  try {
    const raw = sessionStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as GoogleAuthUser) : null;
  } catch {
    return null;
  }
}

export function storeGoogleUser(user: GoogleAuthUser | null): void {
  try {
    if (user) sessionStorage.setItem(USER_KEY, JSON.stringify(user));
    else sessionStorage.removeItem(USER_KEY);
  } catch {
    // Ignore storage quota errors
  }
}

export function saveOAuthIntent(intent: OAuthIntent, role?: 'entrepreneur' | 'influencer'): void {
  try {
    sessionStorage.setItem(INTENT_KEY, JSON.stringify({ intent, role }));
  } catch {
    // Ignore storage errors
  }
}

function consumeOAuthIntent(): StoredOAuthIntent | null {
  try {
    const raw = sessionStorage.getItem(INTENT_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(INTENT_KEY);
    return JSON.parse(raw) as StoredOAuthIntent;
  } catch {
    return null;
  }
}

export function startGoogleOAuth(intent: OAuthIntent, role?: 'entrepreneur' | 'influencer'): boolean {
  const cfg = getSupabaseClientConfig();
  if (!cfg) return false;
  saveOAuthIntent(intent, role);
  const redirectTo = window.location.origin;
  window.location.href = `${cfg.url}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(redirectTo)}`;
  return true;
}

function decodeJwtPayload(token: string): Record<string, any> | null {
  try {
    const part = token.split('.')[1];
    if (!part) return null;
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function hasPendingOAuthCallback(): boolean {
  if (typeof window === 'undefined') return false;
  const hash = window.location.hash || '';
  const search = window.location.search || '';
  return (
    hash.includes('access_token=') ||
    hash.includes('error=') ||
    search.includes('error=')
  );
}

export async function completeOAuthFromUrl(): Promise<{
  user: GoogleAuthUser | null;
  intent?: OAuthIntent;
  role?: 'entrepreneur' | 'influencer';
  isRecovery?: boolean;
  error?: string;
}> {
  const hash = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : '';
  const search = window.location.search.startsWith('?') ? window.location.search.slice(1) : '';
  const hashParams = new URLSearchParams(hash);
  const queryParams = new URLSearchParams(search);

  const errorCode = hashParams.get('error') || queryParams.get('error');
  const errorDesc = hashParams.get('error_description') || queryParams.get('error_description');

  if (errorCode || errorDesc) {
    const saved = consumeOAuthIntent();
    window.history.replaceState(null, '', window.location.pathname);
    return {
      user: null,
      intent: saved?.intent,
      role: saved?.role,
      error: errorDesc || 'No se pudo completar el acceso con Google.',
    };
  }

  const accessToken = hashParams.get('access_token');
  const authType = hashParams.get('type') || queryParams.get('type');
  if (accessToken && authType === 'recovery') {
    try {
      sessionStorage.setItem(RECOVERY_TOKEN_KEY, accessToken);
    } catch {
      // Ignore storage errors
    }
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    return { user: null, isRecovery: true };
  }

  if (!accessToken) {
    return { user: null };
  }

  const saved = consumeOAuthIntent();
  window.history.replaceState(null, '', window.location.pathname + window.location.search);

  const cfg = getSupabaseClientConfig();
  let user: GoogleAuthUser | null = null;

  if (cfg?.anonKey) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 10000);
    try {
      const res = await fetch(`${cfg.url}/auth/v1/user`, {
        headers: {
          apikey: cfg.anonKey,
          Authorization: `Bearer ${accessToken}`,
        },
        signal: controller.signal,
      });
      if (res.ok) {
        const data = await res.json();
        const meta = data?.user_metadata || {};
        const email = String(data?.email || '');
        user = {
          id: String(data?.id || ''),
          name: String(meta.full_name || meta.name || email.split('@')[0] || 'Usuario'),
          email,
          avatar: meta.avatar_url || meta.picture,
          accessToken,
        };
      }
    } catch {
      // Fall back to decoding token payload below
    } finally {
      window.clearTimeout(timer);
    }
  }

  if (!user) {
    const payload = decodeJwtPayload(accessToken);
    if (payload?.email || payload?.sub) {
      const meta = payload.user_metadata || {};
      const email = String(payload.email || '');
      user = {
        id: String(payload.sub || ''),
        name: String(meta.full_name || meta.name || email.split('@')[0] || 'Usuario'),
        email,
        avatar: meta.avatar_url || meta.picture,
        accessToken,
      };
    }
  }

  if (user) {
    storeGoogleUser(user);
    return { user, intent: saved?.intent, role: saved?.role };
  }

  return {
    user: null,
    intent: saved?.intent,
    role: saved?.role,
    error: 'Google respondió, pero no pudimos leer tu perfil. Verifica VITE_SUPABASE_ANON_KEY.',
  };
}
