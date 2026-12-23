import type { AdminSession } from '../../types';
import { safeEqual, sha256Hex } from '../../utils/security';

const SESSION_KEY = 'khan_csc_admin_session_v2';
const SESSION_DURATION_MS = 60 * 60 * 1000; // 60 minutes

export function getAuthConfig(): {
  isDemoMode: boolean;
  expectedUsername: string;
  hasPasswordHash: boolean;
} {
  const envHash = (import.meta.env.VITE_ADMIN_PASSWORD_HASH as string | undefined)?.trim() || '';
  const envUser = (import.meta.env.VITE_ADMIN_USERNAME as string | undefined)?.trim() || 'admin';
  const envDemoFlag = (import.meta.env.VITE_ADMIN_DEMO_MODE as string | undefined)?.trim().toLowerCase();

  const hasPasswordHash = /^[a-f0-9]{64}$/i.test(envHash);
  const isDemoMode = !hasPasswordHash && envDemoFlag !== 'false';

  return {
    isDemoMode,
    expectedUsername: envUser,
    hasPasswordHash,
  };
}

export function getActiveSession(): AdminSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdminSession;
    if (!parsed || !parsed.token || typeof parsed.expiresAt !== 'number') {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    if (Date.now() > parsed.expiresAt) {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    return parsed;
  } catch {
    sessionStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export function refreshSessionExpiry(): AdminSession | null {
  const current = getActiveSession();
  if (!current) return null;
  const updated: AdminSession = {
    ...current,
    expiresAt: Date.now() + SESSION_DURATION_MS,
  };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(updated));
  return updated;
}

export function logoutAdmin(): void {
  sessionStorage.removeItem(SESSION_KEY);
}

function createSessionToken(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function loginAdmin(username: string, password: string): Promise<AdminSession> {
  const cleanUser = username.trim();
  const cfg = getAuthConfig();

  if (!cleanUser) {
    throw new Error('Username is required.');
  }

  if (cfg.hasPasswordHash) {
    const expectedHash = (import.meta.env.VITE_ADMIN_PASSWORD_HASH as string).trim().toLowerCase();
    const providedHash = await sha256Hex(password);
    if (cleanUser !== cfg.expectedUsername || !safeEqual(providedHash, expectedHash)) {
      throw new Error('Invalid admin credentials.');
    }
    const session: AdminSession = {
      token: createSessionToken(),
      username: cleanUser,
      role: 'admin',
      authMode: 'env-hash',
      issuedAt: Date.now(),
      expiresAt: Date.now() + SESSION_DURATION_MS,
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  }

  if (!cfg.isDemoMode) {
    throw new Error(
      'Admin login is disabled because neither VITE_ADMIN_PASSWORD_HASH nor VITE_ADMIN_DEMO_MODE=true is configured.'
    );
  }

  if (cleanUser !== cfg.expectedUsername) {
    throw new Error(`In Demo Mode, please enter username "${cfg.expectedUsername}".`);
  }

  if (password.trim().length < 4) {
    throw new Error('In Demo Mode, enter any passphrase of at least 4 characters (demo local session only).');
  }

  const session: AdminSession = {
    token: createSessionToken(),
    username: cleanUser,
    role: 'admin',
    authMode: 'demo',
    issuedAt: Date.now(),
    expiresAt: Date.now() + SESSION_DURATION_MS,
  };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function loginDemoQuick(): AdminSession {
  const cfg = getAuthConfig();
  if (!cfg.isDemoMode) {
    throw new Error('Quick demo login is unavailable when custom password hash authentication is enabled.');
  }
  const session: AdminSession = {
    token: createSessionToken(),
    username: cfg.expectedUsername,
    role: 'admin',
    authMode: 'demo',
    issuedAt: Date.now(),
    expiresAt: Date.now() + SESSION_DURATION_MS,
  };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}
