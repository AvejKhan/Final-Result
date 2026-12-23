import {
  CheckCircle2,
  Cloud,
  Database,
  ExternalLink,
  FileSpreadsheet,
  FolderTree,
  Globe,
  HardDrive,
  LayoutDashboard,
  ListChecks,
  LogOut,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SeoHead } from '../../components/SeoHead';
import { AdminCategoriesTab } from '../../components/admin/AdminCategoriesTab';
import { AdminContentTab } from '../../components/admin/AdminContentTab';
import { AdminCsvTab } from '../../components/admin/AdminCsvTab';
import { AdminIntegrationsTab } from '../../components/admin/AdminIntegrationsTab';
import { AdminServicesTab } from '../../components/admin/AdminServicesTab';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';

type AdminTab = 'overview' | 'services' | 'categories' | 'csv' | 'content' | 'integrations';

export function AdminDashboardPage() {
  const { session, logout } = useAuth();
  const { services, categories, storageStatus, siteContent } = useData();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [toast, setToast] = useState<string>('');

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? '' : curr));
    }, 4500);
  };

  const activeCount = services.filter((s) => s.status === 'active').length;
  const inactiveCount = services.length - activeCount;
  const recentlyModified = [...services]
    .filter((s) => Boolean(s.updatedAt))
    .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
    .slice(0, 5);

  const handleLogout = () => {
    logout();
    navigate('/admin/login', { replace: true });
  };

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'services', label: 'Services', icon: ListChecks },
    { id: 'categories', label: 'Categories', icon: FolderTree },
    { id: 'csv', label: 'CSV Import / Export', icon: FileSpreadsheet },
    { id: 'content', label: 'Website Content', icon: Globe },
    { id: 'integrations', label: 'Sheets & Backup', icon: Cloud },
  ];

  return (
    <>
      <SeoHead
        title={`Admin Dashboard | ${siteContent.businessName}`}
        description="Manage services, categories, CSV import/export, and website content."
      />

      <div className="min-h-screen bg-slate-100">
        {/* Top Admin Header */}
        <header className="border-b border-slate-200 bg-navy-950 text-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <img
                src={`${import.meta.env.BASE_URL}logo.png`}
                alt="Logo"
                className="h-9 w-9 rounded-lg border border-white/20 object-cover"
              />
              <div>
                <h1 className="font-display text-base font-extrabold">
                  Khan MultiServices · Admin CMS
                </h1>
                <p className="text-[11px] text-slate-300">
                  Signed in as <strong>{session?.username}</strong> ({session?.authMode === 'demo' ? 'Demo Session' : 'Verified Session'})
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                to="/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                <span>View Site</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-500"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {/* Honest Storage Status Banner */}
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-xs leading-relaxed text-blue-950">
            <HardDrive className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" />
            <div>
              <div className="font-bold">
                Storage Status: Browser LocalStorage (Local Device Only)
                {storageStatus.googleSheetUrl ? ' + Optional Google Sheet URL Configured' : ''}
              </div>
              <p className="mt-0.5 text-blue-900">
                Changes saved here persist in <strong>this browser on this device only</strong> and do not automatically update the live site for other visitors. Export a CSV/JSON backup regularly, or connect a backend database / Google Sheets Web App when ready for multi-visitor publishing.
              </p>
            </div>
          </div>

          {toast && (
            <div
              role="status"
              className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              <span>{toast}</span>
            </div>
          )}

          {/* Main Grid: Sidebar Tabs + Content */}
          <div className="grid gap-6 lg:grid-cols-12">
            <aside className="lg:col-span-3">
              <nav
                aria-label="Admin sections"
                className="flex gap-1.5 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-xs lg:flex-col"
              >
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`inline-flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition ${
                        active
                          ? 'bg-navy-900 text-white'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </aside>

            <main className="lg:col-span-9">
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* Stat Cards */}
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
                        <span>Total Services</span>
                        <Database className="h-4 w-4 text-navy-800" aria-hidden="true" />
                      </div>
                      <div className="mt-2 font-display text-3xl font-extrabold text-slate-900">
                        {services.length}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
                        <span>Active Services</span>
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      </div>
                      <div className="mt-2 font-display text-3xl font-extrabold text-emerald-700">
                        {activeCount}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
                        <span>Inactive Services</span>
                        <XCircle className="h-4 w-4 text-slate-400" aria-hidden="true" />
                      </div>
                      <div className="mt-2 font-display text-3xl font-extrabold text-slate-600">
                        {inactiveCount}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
                        <span>Categories</span>
                        <FolderTree className="h-4 w-4 text-saffron-600" aria-hidden="true" />
                      </div>
                      <div className="mt-2 font-display text-3xl font-extrabold text-slate-900">
                        {categories.length}
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <h2 className="font-display text-lg font-bold text-slate-900">Quick Actions</h2>
                    <div className="mt-4 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => setActiveTab('services')}
                        className="rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-navy-800"
                      >
                        Manage Services
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('csv')}
                        className="rounded-xl bg-saffron-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-saffron-500"
                      >
                        Import / Export CSV
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('categories')}
                        className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        Manage Categories
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('content')}
                        className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        Edit Website Content
                      </button>
                    </div>
                  </div>

                  {/* Recently Modified Services */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Recently Modified Services
                    </h2>
                    {recentlyModified.length === 0 ? (
                      <p className="mt-3 text-sm text-slate-500">
                        No services have been modified in this browser yet. Edit a service or import a CSV to see recent activity here.
                      </p>
                    ) : (
                      <ul className="mt-4 divide-y divide-slate-100">
                        {recentlyModified.map((svc) => (
                          <li key={svc.id} className="flex items-center justify-between py-3 text-sm">
                            <div>
                              <span className="font-mono text-xs text-slate-400">{svc.id}</span>{' '}
                              <span className="font-bold text-slate-900">{svc.name}</span>
                              <span className="ml-2 text-xs text-slate-500">({svc.category})</span>
                            </div>
                            <span className="text-xs text-slate-500">
                              {svc.updatedAt ? new Date(svc.updatedAt).toLocaleString('en-IN') : ''}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'services' && <AdminServicesTab onNotify={notify} />}
              {activeTab === 'categories' && <AdminCategoriesTab onNotify={notify} />}
              {activeTab === 'csv' && <AdminCsvTab onNotify={notify} />}
              {activeTab === 'content' && <AdminContentTab onNotify={notify} />}
              {activeTab === 'integrations' && <AdminIntegrationsTab onNotify={notify} />}
            </main>
          </div>
        </div>
      </div>
    </>
  );
}
