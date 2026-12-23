import { describe, expect, it } from 'vitest';
import { getActiveSession, loginAdmin, logoutAdmin } from '../services/auth/authService';
import { sanitizeUrl, slugify } from '../utils/security';
import { buildServiceWhatsAppMessage, getServiceWhatsAppUrl } from '../utils/whatsapp';

describe('Security & WhatsApp Helpers', () => {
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
});
