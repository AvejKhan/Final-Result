import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  getActiveSession,
  getAuthConfig,
  loginAdmin,
  loginDemoQuick,
  logoutAdmin,
  refreshSessionExpiry,
} from '../services/auth/authService';
import type { AdminSession } from '../types';

interface AuthContextValue {
  session: AdminSession | null;
  isAuthenticated: boolean;
  authConfig: ReturnType<typeof getAuthConfig>;
  login: (username: string, password: string) => Promise<AdminSession>;
  loginDemo: () => AdminSession;
  logout: () => void;
  touchSession: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AdminSession | null>(() => getActiveSession());
  const authConfig = getAuthConfig();

  useEffect(() => {
    const timer = window.setInterval(() => {
      const current = getActiveSession();
      setSession(current);
    }, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const next = await loginAdmin(username, password);
    setSession(next);
    return next;
  }, []);

  const loginDemo = useCallback(() => {
    const next = loginDemoQuick();
    setSession(next);
    return next;
  }, []);

  const logout = useCallback(() => {
    logoutAdmin();
    setSession(null);
  }, []);

  const touchSession = useCallback(() => {
    const refreshed = refreshSessionExpiry();
    setSession(refreshed);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        isAuthenticated: Boolean(session),
        authConfig,
        login,
        loginDemo,
        logout,
        touchSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
