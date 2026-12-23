import { CheckCircle2, Cloud, Download, RefreshCw, RotateCcw, Unlink, XCircle } from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useData } from '../../context/DataContext';
import { isValidAppsScriptUrl } from '../../services/storage/googleSheetsAdapter';
import { getConfiguredSheetUrl } from '../../services/storage/localStorageAdapter';

export function AdminIntegrationsTab({ onNotify }: { onNotify: (msg: string) => void }) {
  const {
    services,
    categories,
    siteContent,
    faqs,
    testimonials,
    gallery,
    syncFromGoogleSheet,
    disconnectGoogleSheet,
    resetAllToDefaults,
    storageStatus,
  } = useData();

  const [sheetUrl, setSheetUrl] = useState(getConfiguredSheetUrl());
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleSyncSheet = async () => {
    setSyncMessage(null);
    if (!isValidAppsScriptUrl(sheetUrl)) {
      setSyncMessage({
        ok: false,
        text: 'Please enter a valid HTTPS Google Apps Script Web App URL (https://script.google.com/...).',
      });
      return;
    }

    setSyncing(true);
    try {
      const result = await syncFromGoogleSheet(sheetUrl);
      setSyncMessage({
        ok: true,
        text: `Synced ${result.count} service(s) from Google Sheets in ${result.elapsedMs}ms and cached locally.`,
      });
      onNotify(`Synced ${result.count} services from Google Sheets.`);
    } catch (err) {
      setSyncMessage({
        ok: false,
        text: err instanceof Error ? err.message : 'Connection failed.',
      });
    } finally {
      setSyncing(false);
    }
  };

  const handleDisconnect = () => {
    disconnectGoogleSheet();
    setSheetUrl('');
    setSyncMessage({
      ok: true,
      text: 'Disconnected Google Sheet URL. Application remains in local storage mode.',
    });
    onNotify('Google Sheet disconnected.');
  };

  const handleExportJsonBackup = () => {
    const bundle = {
      exportedAt: new Date().toISOString(),
      services,
      categories,
      siteContent,
      faqs,
      testimonials,
      gallery,
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `khan-csc-full-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onNotify('Exported full JSON backup.');
  };

  const handleResetAll = async () => {
    await resetAllToDefaults();
    setConfirmResetOpen(false);
    onNotify('All catalog & website data reset to built-in defaults.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900">
          Optional Google Sheets &amp; Data Backup
        </h2>
        <p className="text-sm text-slate-600">
          Connect the optional Google Apps Script Web App endpoint (<code>khan-services-sheet.gs</code>) or export full JSON backups.
        </p>
      </div>

      {/* Google Sheets Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900/8 text-navy-900">
            <Cloud className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Google Sheets Apps Script Integration (Optional)
            </h3>
            <p className="text-xs text-slate-500">
              Deploy <code>google-apps-script/khan-services-sheet.gs</code> as a Web App and paste its <code>/exec</code> URL below.
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <input
            type="url"
            value={sheetUrl}
            onChange={(e) => setSheetUrl(e.target.value)}
            placeholder="https://script.google.com/macros/s/.../exec"
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
          <button
            type="button"
            disabled={syncing}
            onClick={handleSyncSheet}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-navy-800 disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{syncing ? 'Testing & Syncing...' : 'Test & Sync Sheet'}</span>
          </button>
          {storageStatus.googleSheetUrl && (
            <button
              type="button"
              onClick={handleDisconnect}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <Unlink className="h-4 w-4" aria-hidden="true" />
              <span>Disconnect</span>
            </button>
          )}
        </div>

        {syncMessage && (
          <div
            className={`mt-4 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium ${
              syncMessage.ok
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-red-200 bg-red-50 text-red-800'
            }`}
          >
            {syncMessage.ok ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            )}
            <span>{syncMessage.text}</span>
          </div>
        )}
      </div>

      {/* JSON Backup & Reset */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h3 className="font-display text-base font-bold text-slate-900">Full JSON Backup</h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Export all services, categories, FAQs, testimonials, gallery items, and site settings into a single JSON snapshot.
          </p>
          <button
            type="button"
            onClick={handleExportJsonBackup}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download Full JSON Backup</span>
          </button>
        </div>

        <div className="rounded-2xl border border-red-200 bg-red-50/50 p-6 shadow-xs">
          <h3 className="font-display text-base font-bold text-red-950">Reset to Default Catalog</h3>
          <p className="mt-1 text-xs leading-relaxed text-red-900/80">
            Clears browser <code>localStorage</code> edits and restores the original 25 services, 11 categories, and default content.
          </p>
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-red-700"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset All Data</span>
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset All Local Data?"
        description="This will erase all local edits to services, categories, FAQs, testimonials, gallery, and homepage content in this browser and restore defaults. Export a CSV/JSON backup first if needed."
        confirmLabel="Reset Everything"
        onConfirm={handleResetAll}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
}
