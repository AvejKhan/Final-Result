import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getActiveSession, loginAdmin, logoutAdmin } from '../services/auth/authService';
import { sanitizeUrl, sha256Hex, slugify } from '../utils/security';
import { buildServiceWhatsAppMessage, getServiceWhatsAppUrl } from '../utils/whatsapp';

describe('Security & WhatsApp Helpers', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_ADMIN_DEMO_MODE', 'true');
    vi.stubEnv('VITE_ADMIN_USERNAME', 'admin');
    vi.stubEnv('VITE_ADMIN_PASSWORD_HASH', '');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('blocks dangerous URLs and allows safe http/https/relative/raster data URLs', () => {
    expect(sanitizeUrl('javascript:alert(1)')).toBe('');
    expect(sanitizeUrl('vbscript:msgbox(1)')).toBe('');
    expect(sanitizeUrl('data:text/html,<script>alert(1)</script>')).toBe('');
    expect(sanitizeUrl('https://example.com/photo.png')).toBe('https://example.com/photo.png');
    expect(sanitizeUrl('/logo.png')).toBe('/logo.png');
    expect(sanitizeUrl('data:image/png;base64,AAAA')).toBe('data:image/png;base64,AAAA');
  });

  it('slugifies service names cleanly', () => {
    expect(slugify('PAN Card & Corrections!')).toBe('pan-card-corrections');
  });

  it('builds multilingual and custom WhatsApp enquiry links', () => {
    const enMsg = buildServiceWhatsAppMessage({ name: 'PAN Card', whatsappMessage: '' }, 'en');
    expect(enMsg).toContain('PAN Card');

    const mrMsg = buildServiceWhatsAppMessage({ name: 'पॅन कार्ड', whatsappMessage: '' }, 'mr');
    expect(mrMsg).toContain('नमस्कार');

    const hiMsg = buildServiceWhatsAppMessage({ name: 'पैन कार्ड', whatsappMessage: '' }, 'hi');
    expect(hiMsg).toContain('नमस्ते');

    const url = getServiceWhatsAppUrl({ name: 'PAN Card', whatsappMessage: 'Custom hello' }, 'en', '919960011736');
    expect(url).toContain('https://wa.me/919960011736?text=');
    expect(url).toContain(encodeURIComponent('Custom hello'));
  });

  it('handles demo admin login, session lookup, and logout', async () => {
    expect(getActiveSession()).toBeNull();
    const session = await loginAdmin('admin', 'demo1234');
    expect(session.username).toBe('admin');
    expect(session.authMode).toBe('demo');
    expect(getActiveSession()?.token).toBe(session.token);

    logoutAdmin();
    expect(getActiveSession()).toBeNull();
  });

  it('verifies configured SHA-256 credentials and rejects invalid credentials', async () => {
    const testHash = await sha256Hex('StrongPass#2026');
    vi.stubEnv('VITE_ADMIN_DEMO_MODE', 'false');
    vi.stubEnv('VITE_ADMIN_USERNAME', 'owner@example.com');
    vi.stubEnv('VITE_ADMIN_PASSWORD_HASH', testHash);

    await expect(loginAdmin('owner@example.com', 'wrongpass')).rejects.toThrow(/Invalid admin credentials/i);
    await expect(loginAdmin('other@example.com', 'StrongPass#2026')).rejects.toThrow(/Invalid admin credentials/i);

    const session = await loginAdmin('owner@example.com', 'StrongPass#2026');
    expect(session.username).toBe('owner@example.com');
    expect(session.authMode).toBe('env-hash');
  });
});
