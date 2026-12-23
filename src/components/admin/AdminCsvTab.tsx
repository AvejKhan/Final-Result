import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  ShieldCheck,
  Upload,
  XCircle,
} from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { useData } from '../../context/DataContext';
import {
  applyCsvImport,
  CSV_COLUMNS,
  downloadUtf8Csv,
  exportCsvErrorReport,
  generateSampleTemplateCsv,
  parseAndValidateServicesCsv,
  servicesToCsvString,
  type CsvParseSummary,
} from '../../services/csv/serviceCsv';

export function AdminCsvTab({ onNotify }: { onNotify: (msg: string) => void }) {
  const { services, updateServices } = useData();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fileName, setFileName] = useState<string>('');
  const [preview, setPreview] = useState<CsvParseSummary | null>(null);
  const [importResult, setImportResult] = useState<{
    created: number;
    updated: number;
    skippedInvalid: number;
  } | null>(null);

  const handleDownloadTemplate = () => {
    downloadUtf8Csv('khan-services-template.csv', generateSampleTemplateCsv());
    onNotify('Downloaded sample CSV template.');
  };

  const handleExportAll = () => {
    const csv = servicesToCsvString(services);
    downloadUtf8Csv('khan-services-export.csv', csv);
    onNotify(`Exported ${services.length} services to CSV.`);
  };

  const handleExportBackup = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    const csv = servicesToCsvString(services);
    downloadUtf8Csv(`khan-services-backup-${stamp}.csv`, csv);
    onNotify(`Backup exported (${services.length} services).`);
  };

  const handleFileSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportResult(null);
    setFileName(file.name);
    const text = await file.text();
    const parsed = parseAndValidateServicesCsv(text, services);
    setPreview(parsed);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCancelImport = () => {
    setPreview(null);
    setFileName('');
    onNotify('CSV import cancelled. Existing services were not modified.');
  };

  const handleConfirmImport = async () => {
    if (!preview || preview.validCount === 0) return;
    const outcome = applyCsvImport(services, preview);
    await updateServices(outcome.merged);
    setImportResult({
      created: outcome.created,
      updated: outcome.updated,
      skippedInvalid: outcome.skippedInvalid,
    });
    setPreview(null);
    setFileName('');
    onNotify(
      `CSV import complete: ${outcome.created} added, ${outcome.updated} updated${
        outcome.skippedInvalid ? `, ${outcome.skippedInvalid} invalid skipped` : ''
      }.`
    );
  };

  const handleDownloadErrors = () => {
    if (!preview || preview.errors.length === 0) return;
    const report = exportCsvErrorReport(preview.errors);
    downloadUtf8Csv('khan-csv-import-errors.csv', report);
    onNotify(`Downloaded error report (${preview.errors.length} issue(s)).`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900">
          CSV Bulk Service Management
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Manage your entire service catalog via UTF-8 CSV spreadsheets (supports English, मराठी, हिंदी, quoted commas, and multiline descriptions).
        </p>
      </div>

      {/* Step 1: Backup, Export & Template Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={handleExportBackup}
          className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-left transition hover:bg-amber-100/70"
        >
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
          <div>
            <div className="text-sm font-bold text-amber-950">1. Export Safety Backup</div>
            <div className="mt-0.5 text-xs text-amber-800">
              Download a dated CSV backup before any bulk update.
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={handleExportAll}
          className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:bg-slate-50"
        >
          <Download className="mt-0.5 h-5 w-5 shrink-0 text-navy-800" aria-hidden="true" />
          <div>
            <div className="text-sm font-bold text-slate-900">2. Export Existing Services</div>
            <div className="mt-0.5 text-xs text-slate-600">
              Download all {services.length} current services to edit in Excel / Sheets.
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={handleDownloadTemplate}
          className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:bg-slate-50"
        >
          <FileSpreadsheet className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
          <div>
            <div className="text-sm font-bold text-slate-900">3. Download CSV Template</div>
            <div className="mt-0.5 text-xs text-slate-600">
              Includes required headers and English/Marathi sample rows.
            </div>
          </div>
        </button>
      </div>

      {/* Import Result Summary */}
      {importResult && (
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-950">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
          <div>
            <h3 className="font-bold">CSV Import Summary</h3>
            <p className="mt-1">
              Added <strong>{importResult.created}</strong> new service(s), updated{' '}
              <strong>{importResult.updated}</strong> existing service(s), and skipped{' '}
              <strong>{importResult.skippedInvalid}</strong> invalid row(s).
            </p>
          </div>
        </div>
      )}

      {/* Upload Box */}
      <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-8 text-center">
        <Upload className="mx-auto h-9 w-9 text-navy-800" aria-hidden="true" />
        <h3 className="mt-3 font-display text-base font-bold text-slate-900">
          Import Services from CSV
        </h3>
        <p className="mx-auto mt-1 max-w-xl text-xs text-slate-600">
          Required columns: <code>{CSV_COLUMNS.join(', ')}</code>. Separate multiple required documents with a pipe (<code>|</code>). Nothing is modified until you review the preview and click Apply.
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,text/csv"
          onChange={handleFileSelected}
          className="sr-only"
          id="csv-upload-input"
        />
        <label
          htmlFor="csv-upload-input"
          className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-navy-800"
        >
          <Upload className="h-4 w-4" aria-hidden="true" />
          <span>Choose CSV File to Preview</span>
        </label>
      </div>

      {/* Preview & Validation Report */}
      {preview && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Import Preview: <span className="font-mono text-sm text-navy-800">{fileName}</span>
              </h3>
              <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
                <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">
                  Total Rows: {preview.totalRows}
                </span>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700">
                  New: {preview.createCount}
                </span>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-blue-700">
                  Updates: {preview.updateCount}
                </span>
                <span className="rounded-full bg-red-50 px-3 py-1 text-red-700">
                  Invalid: {preview.invalidCount}
                </span>
                {preview.duplicateIds.length > 0 && (
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-amber-800">
                    Duplicate IDs: {preview.duplicateIds.join(', ')}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {preview.errors.length > 0 && (
                <button
                  type="button"
                  onClick={handleDownloadErrors}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download Error Report ({preview.errors.length})</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleCancelImport}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel Import
              </button>

              <button
                type="button"
                disabled={preview.validCount === 0}
                onClick={handleConfirmImport}
                className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Apply {preview.validCount} Valid Row(s)
              </button>
            </div>
          </div>

          {preview.missingColumns.length > 0 && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              <XCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <strong>Missing required columns:</strong> {preview.missingColumns.join(', ')}. Existing records have not been modified.
              </div>
            </div>
          )}

          {preview.errors.length > 0 && preview.missingColumns.length === 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
              <div className="flex items-center gap-2 font-bold">
                <AlertCircle className="h-4 w-4 text-amber-700" aria-hidden="true" />
                <span>Row Validation Errors Found</span>
              </div>
              <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto">
                {preview.errors.map((err, i) => (
                  <li key={`${err.rowNumber}-${err.field}-${i}`}>
                    Row {err.rowNumber} ({err.id || 'no ID'} / <strong>{err.field}</strong>):{' '}
                    {err.message}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {preview.rows.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 font-bold text-slate-500 uppercase">
                  <tr>
                    <th className="px-3 py-2.5">Row</th>
                    <th className="px-3 py-2.5">Action</th>
                    <th className="px-3 py-2.5">ID</th>
                    <th className="px-3 py-2.5">Name</th>
                    <th className="px-3 py-2.5">Category</th>
                    <th className="px-3 py-2.5">Price</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-3 py-2.5">Validation Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {preview.rows.map((row) => (
                    <tr
                      key={row.rowNumber}
                      className={row.action === 'invalid' ? 'bg-red-50/60' : 'hover:bg-slate-50'}
                    >
                      <td className="px-3 py-2.5 font-mono text-slate-500">{row.rowNumber}</td>
                      <td className="px-3 py-2.5">
                        {row.action === 'create' && (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800">
                            NEW
                          </span>
                        )}
                        {row.action === 'update' && (
                          <span className="rounded-full bg-blue-100 px-2 py-0.5 font-bold text-blue-800">
                            UPDATE
                          </span>
                        )}
                        {row.action === 'invalid' && (
                          <span className="rounded-full bg-red-100 px-2 py-0.5 font-bold text-red-800">
                            INVALID
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 font-mono">{row.raw.id || '—'}</td>
                      <td className="px-3 py-2.5 font-semibold text-slate-900">
                        {row.raw.name || '—'}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">{row.raw.category || '—'}</td>
                      <td className="px-3 py-2.5 text-slate-600">
                        {row.raw.priceType} {row.raw.price ? `(${row.raw.price})` : ''}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">{row.raw.status || '—'}</td>
                      <td className="px-3 py-2.5 text-red-700">
                        {row.errors.length > 0
                          ? row.errors.map((e) => e.message).join(' | ')
                          : 'Ready'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
