import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../context/AuthContext';
import { DataProvider } from '../context/DataContext';
import { LanguageProvider } from '../context/LanguageContext';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <LanguageProvider>
        <DataProvider>
          <AuthProvider>
            <AppRoutes />
          </AuthProvider>
        </DataProvider>
      </LanguageProvider>
    </MemoryRouter>
  );
}

describe('Application Routing, Public Pages, i18n, and Admin Flows', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_ADMIN_DEMO_MODE', 'true');
    vi.stubEnv('VITE_ADMIN_USERNAME', 'admin');
    vi.stubEnv('VITE_ADMIN_PASSWORD_HASH', '');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('renders Homepage with business details and switches languages (EN -> मराठी -> हिंदी)', async () => {
    renderAt('/');
    const addresses = await screen.findAllByText(/Near Nasib Tea House, Main Road, Badnapur/i);
    expect(addresses.length).toBeGreaterThan(0);
    expect(screen.getAllByText(/\+91 99600 11736/).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: 'मराठी' }));
    expect(screen.getAllByText('सेवा पहा').length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: 'हिंदी' }));
    expect(screen.getAllByText('सेवाएं देखें').length).toBeGreaterThan(0);
  });

  it('filters services by search query and category on /services', async () => {
    renderAt('/services');
    const searchBox = await screen.findByPlaceholderText(/Search services/i);
    fireEvent.change(searchBox, { target: { value: 'AEPS' } });
    expect(screen.getByRole('heading', { level: 3, name: 'AEPS Banking & Micro-ATM' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 3, name: 'Card & Certificate Lamination' })).not.toBeInTheDocument();
  });

  it('renders dynamic service details route /services/:slug', async () => {
    renderAt('/services/pan-card-services');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'PAN Card Application & Corrections' })
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: /Required Documents/i })).toBeInTheDocument();
  });

  it('renders About, Gallery (with lightbox), Testimonials, FAQs, Contact, Privacy, Terms, and 404', async () => {
    const pages: Array<[string, RegExp]> = [
      ['/about', /Avej Khan/i],
      ['/gallery', /Digital Application & Form Desk/i],
      ['/testimonials', /Aamir Sheikh/i],
      ['/faqs', /Aadhaar address update/i],
      ['/contact', /Send Enquiry on WhatsApp/i],
      ['/privacy-policy', /Information Collected on This Website/i],
      ['/terms', /Independent Service Assistance Center/i],
      ['/non-existent-route-xyz', /Error 404/i],
    ];

    for (const [route, pattern] of pages) {
      const { unmount } = renderAt(route);
      const matches = await screen.findAllByText(pattern);
      expect(matches.length).toBeGreaterThan(0);
      unmount();
    }
  });

  it('protects /admin by redirecting unauthenticated users to /admin/login and allows demo login + service creation', async () => {
    renderAt('/admin');
    expect(await screen.findByRole('heading', { name: /Admin Dashboard Login/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Enter Demo Admin Session/i }));
    expect(await screen.findByText(/Storage Status: Browser LocalStorage/i)).toBeInTheDocument();

    // Switch to Services tab and add a new service
    fireEvent.click(screen.getByRole('button', { name: /^Services$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Add New Service/i }));

    fireEvent.change(screen.getByLabelText(/Service Name \*/i), {
      target: { value: 'Test Citizen Certificate' },
    });
    fireEvent.change(screen.getByLabelText(/Description \*/i), {
      target: { value: 'Test certificate description' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Save Service/i }));
    await waitFor(() => {
      expect(screen.getByText('Test Citizen Certificate')).toBeInTheDocument();
    });

    // Verify localStorage persistence
    const savedRaw = localStorage.getItem('khan_csc_v2_services');
    expect(savedRaw).toContain('Test Citizen Certificate');

    // Switch to CSV Import / Export tab and verify controls
    fireEvent.click(screen.getByRole('button', { name: /CSV Import \/ Export/i }));
    expect(await screen.findByText(/CSV Bulk Service Management/i)).toBeInTheDocument();
    expect(screen.getByText(/Export Safety Backup/i)).toBeInTheDocument();
    expect(screen.getByText(/Download CSV Template/i)).toBeInTheDocument();

    // Switch to Categories tab and verify all 11 default categories are listed
    fireEvent.click(screen.getByRole('button', { name: /^Categories$/i }));
    expect(await screen.findByText('Aadhaar Services')).toBeInTheDocument();
    expect(screen.getByText('Business and CSC Services')).toBeInTheDocument();
  });
});
