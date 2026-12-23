import {
  Copy,
  Edit2,
  Eye,
  EyeOff,
  ImagePlus,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { formatServicePrice } from '../../components/ServiceCard';
import { useData } from '../../context/DataContext';
import { useLanguage } from '../../context/LanguageContext';
import type { ServiceItem, ServicePriceType, ServiceStatus } from '../../types';
import { cleanText, sanitizeUrl, slugify, validateAndReadImageFile } from '../../utils/security';

function nextServiceId(services: ServiceItem[]): string {
  let maxNum = services.length;
  services.forEach((s) => {
    const match = /^S(\d+)$/i.exec(s.id.trim());
    if (match) {
      const val = Number(match[1]);
      if (val > maxNum) maxNum = val;
    }
  });
  return `S${String(maxNum + 1).padStart(3, '0')}`;
}

export function AdminServicesTab({ onNotify }: { onNotify: (msg: string) => void }) {
  const { services, categories, updateServices } = useData();
  const { t } = useLanguage();

  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ServiceStatus>('all');

  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [docDraft, setDocDraft] = useState('');
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<ServiceItem | null>(null);

  const orderedCategories = useMemo(
    () => [...categories].sort((a, b) => a.order - b.order),
    [categories]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...services]
      .filter((s) => {
        if (catFilter !== 'all' && s.category.toLowerCase() !== catFilter.toLowerCase()) {
          return false;
        }
        if (statusFilter !== 'all' && s.status !== statusFilter) {
          return false;
        }
        if (!q) return true;
        return (
          s.name.toLowerCase().includes(q) ||
          s.id.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [services, query, catFilter, statusFilter]);

  const openNew = () => {
    setIsNew(true);
    setFormError('');
    setDocDraft('');
    setEditing({
      id: nextServiceId(services),
      name: '',
      slug: '',
      category: orderedCategories[0]?.name || 'Other Digital Services',
      description: '',
      price: '',
      priceType: 'contact',
      requiredDocuments: [],
      eligibility: 'As applicable under official guidelines',
      processingTime: 'Contact center for estimate',
      image: '',
      whatsappMessage: '',
      status: 'active',
      featured: false,
      sortOrder: services.length + 1,
    });
  };

  const openEdit = (svc: ServiceItem) => {
    setIsNew(false);
    setFormError('');
    setDocDraft('');
    setEditing({
      ...svc,
      requiredDocuments: [...svc.requiredDocuments],
    });
  };

  const handleDuplicate = async (svc: ServiceItem) => {
    const newId = nextServiceId(services);
    const copyName = `${svc.name} (Copy)`;
    const copy: ServiceItem = {
      ...svc,
      id: newId,
      name: copyName,
      slug: `${slugify(svc.slug || svc.name)}-${newId.toLowerCase()}`,
      featured: false,
      sortOrder: services.length + 1,
      updatedAt: new Date().toISOString(),
    };
    await updateServices([...services, copy]);
    onNotify(`Duplicated "${svc.name}" as ${newId}.`);
  };

  const handleToggleStatus = async (svc: ServiceItem) => {
    const nextStatus: ServiceStatus = svc.status === 'active' ? 'inactive' : 'active';
    const next = services.map((s) =>
      s.id === svc.id
        ? { ...s, status: nextStatus, updatedAt: new Date().toISOString() }
        : s
    );
    await updateServices(next);
    onNotify(`"${svc.name}" marked ${nextStatus}.`);
  };

  const handleCategoryInlineChange = async (svc: ServiceItem, nextCategory: string) => {
    const next = services.map((s) =>
      s.id === svc.id
        ? { ...s, category: nextCategory, updatedAt: new Date().toISOString() }
        : s
    );
    await updateServices(next);
    onNotify(`Moved "${svc.name}" to ${nextCategory}.`);
  };

  const handleImageFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setFormError('');
    try {
      const dataUrl = await validateAndReadImageFile(file);
      setEditing({ ...editing, image: dataUrl });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not load image.');
    }
  };

  const addRequiredDoc = () => {
    if (!editing) return;
    const clean = cleanText(docDraft, 250);
    if (!clean) return;
    setEditing({
      ...editing,
      requiredDocuments: [...editing.requiredDocuments, clean],
    });
    setDocDraft('');
  };

  const removeRequiredDoc = (idx: number) => {
    if (!editing) return;
    setEditing({
      ...editing,
      requiredDocuments: editing.requiredDocuments.filter((_, i) => i !== idx),
    });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setFormError('');

    const id = cleanText(editing.id, 48);
    const name = cleanText(editing.name, 180);
    const slug = slugify(editing.slug || name || id);
    const description = cleanText(editing.description, 4000);
    const safeImg = editing.image ? sanitizeUrl(editing.image, true) : '';

    if (!id || !/^[A-Za-z0-9_-]{2,48}$/.test(id)) {
      setFormError('Service ID must be 2–48 alphanumeric, hyphen, or underscore characters.');
      return;
    }
    if (!name) {
      setFormError('Service name is required.');
      return;
    }
    if (!slug) {
      setFormError('A valid URL slug is required.');
      return;
    }
    if (!description) {
      setFormError('Service description is required.');
      return;
    }
    if (editing.image && !safeImg) {
      setFormError('Image URL is invalid or uses an unsafe protocol.');
      return;
    }
    if (
      (editing.priceType === 'fixed' || editing.priceType === 'starting_from') &&
      (!editing.price || !/^\d+(\.\d{1,2})?$/.test(editing.price.trim()))
    ) {
      setFormError('Enter a valid numeric price for fixed or starting-from pricing.');
      return;
    }

    const idConflict = services.some(
      (s) => s.id.toLowerCase() === id.toLowerCase() && (isNew || s.id !== editing.id)
    );
    if (idConflict) {
      setFormError(`Service ID "${id}" already exists.`);
      return;
    }

    const slugConflict = services.some(
      (s) =>
        s.slug.toLowerCase() === slug.toLowerCase() &&
        (isNew || s.id.toLowerCase() !== id.toLowerCase())
    );
    if (slugConflict) {
      setFormError(`Slug "${slug}" is already used by another service.`);
      return;
    }

    const saved: ServiceItem = {
      ...editing,
      id,
      name,
      slug,
      description,
      price: editing.price.trim(),
      eligibility: cleanText(editing.eligibility, 1000) || 'As applicable',
      processingTime: cleanText(editing.processingTime, 240) || 'Contact center',
      image: safeImg,
      whatsappMessage: cleanText(editing.whatsappMessage, 1000),
      updatedAt: new Date().toISOString(),
    };

    if (isNew) {
      await updateServices([...services, saved]);
      onNotify(`Added service "${saved.name}".`);
    } else {
      await updateServices(services.map((s) => (s.id === saved.id ? saved : s)));
      onNotify(`Updated service "${saved.name}".`);
    }
    setEditing(null);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await updateServices(services.filter((s) => s.id !== deleteTarget.id));
    onNotify(`Deleted service "${deleteTarget.name}".`);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">Service Management</h2>
          <p className="text-sm text-slate-600">
            Create, edit, duplicate, categorize, upload images, and toggle service visibility.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-navy-800"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add New Service</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by ID, service name, or description..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-10 text-sm focus:border-navy-700 focus:bg-white focus:outline-hidden"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700"
        >
          <option value="all">All Categories</option>
          {orderedCategories.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | ServiceStatus)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Services Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">ID / Order</th>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-500">
                    No services match the current filter.
                  </td>
                </tr>
              ) : (
                filtered.map((svc) => (
                  <tr key={svc.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="font-mono text-xs font-bold text-slate-800">{svc.id}</div>
                      <div className="text-[11px] text-slate-400">#{svc.sortOrder}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {sanitizeUrl(svc.image, true) ? (
                          <img
                            src={sanitizeUrl(svc.image, true)}
                            alt=""
                            className="h-10 w-14 shrink-0 rounded-lg border border-slate-200 object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-14 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-[10px] font-semibold text-slate-400">
                            No Img
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-1.5 font-bold text-slate-900">
                            <span>{svc.name}</span>
                            {svc.featured && (
                              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-label="Featured" />
                            )}
                          </div>
                          <div className="text-xs text-slate-500">
                            {svc.requiredDocuments.length} doc(s) · /{svc.slug}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={svc.category}
                        onChange={(e) => handleCategoryInlineChange(svc, e.target.value)}
                        aria-label={`Category for ${svc.name}`}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
                      >
                        {!orderedCategories.some((c) => c.name === svc.category) && (
                          <option value={svc.category}>{svc.category}</option>
                        )}
                        {orderedCategories.map((c) => (
                          <option key={c.id} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-slate-700">
                      {formatServicePrice(svc, t)}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(svc)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                          svc.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {svc.status === 'active' ? (
                          <>
                            <Eye className="h-3 w-3" aria-hidden="true" />
                            <span>Active</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3 w-3" aria-hidden="true" />
                            <span>Hidden</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(svc)}
                          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-navy-900"
                          title="Edit"
                          aria-label={`Edit ${svc.name}`}
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicate(svc)}
                          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-navy-900"
                          title="Duplicate"
                          aria-label={`Duplicate ${svc.name}`}
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(svc)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                          title="Delete"
                          aria-label={`Delete ${svc.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Service Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSave}
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-display text-xl font-bold text-slate-900">
                {isNew ? 'Add New Service' : `Edit Service (${editing.id})`}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
                {formError}
              </div>
            )}

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-700">Service ID *</label>
                <input
                  type="text"
                  required
                  disabled={!isNew}
                  value={editing.id}
                  onChange={(e) => setEditing({ ...editing, id: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-xs disabled:bg-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">Category *</label>
                <select
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                >
                  {orderedCategories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="svc-name" className="block text-xs font-bold text-slate-700">Service Name *</label>
                <input
                  id="svc-name"
                  type="text"
                  required
                  value={editing.name}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      name: e.target.value,
                      slug: isNew ? slugify(e.target.value) : editing.slug,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">URL Slug *</label>
                <input
                  type="text"
                  required
                  value={editing.slug}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">Sort Order</label>
                <input
                  type="number"
                  min={0}
                  value={editing.sortOrder}
                  onChange={(e) =>
                    setEditing({ ...editing, sortOrder: Number(e.target.value) || 0 })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">Pricing Mode</label>
                <select
                  value={editing.priceType}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      priceType: e.target.value as ServicePriceType,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                >
                  <option value="contact">Contact for Price</option>
                  <option value="varies">Varies by Request</option>
                  <option value="fixed">Fixed Price (₹)</option>
                  <option value="starting_from">Starting From (₹)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Price Amount (₹)
                </label>
                <input
                  type="text"
                  value={editing.price}
                  disabled={editing.priceType === 'contact' || editing.priceType === 'varies'}
                  onChange={(e) => setEditing({ ...editing, price: e.target.value })}
                  placeholder="e.g. 150"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm disabled:bg-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">Processing Time</label>
                <input
                  type="text"
                  value={editing.processingTime}
                  onChange={(e) => setEditing({ ...editing, processingTime: e.target.value })}
                  placeholder="e.g. As per portal timelines"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">Visibility Status</label>
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as ServiceStatus })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                >
                  <option value="active">Active (Visible)</option>
                  <option value="inactive">Inactive (Hidden)</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="svc-desc" className="block text-xs font-bold text-slate-700">Description *</label>
                <textarea
                  id="svc-desc"
                  rows={3}
                  required
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700">
                  Eligibility / Guidelines
                </label>
                <input
                  type="text"
                  value={editing.eligibility}
                  onChange={(e) => setEditing({ ...editing, eligibility: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              {/* Required Documents Builder */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700">
                  Required Documents
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    type="text"
                    value={docDraft}
                    onChange={(e) => setDocDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addRequiredDoc();
                      }
                    }}
                    placeholder="Add a required document (e.g. Aadhaar Card)"
                    className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={addRequiredDoc}
                    className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-white hover:bg-slate-700"
                  >
                    Add
                  </button>
                </div>
                {editing.requiredDocuments.length > 0 && (
                  <ul className="mt-2 space-y-1.5">
                    {editing.requiredDocuments.map((doc, idx) => (
                      <li
                        key={`${doc}-${idx}`}
                        className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
                      >
                        <span>{doc}</span>
                        <button
                          type="button"
                          onClick={() => removeRequiredDoc(idx)}
                          className="text-red-600 hover:underline"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Image URL or Safe File Upload */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700">
                  Service Image (URL or Upload PNG/JPG/WebP up to 1.5 MB)
                </label>
                <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={editing.image}
                    onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                    placeholder="https://... or upload an image file"
                    className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                  />
                  <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100">
                    <ImagePlus className="h-4 w-4" aria-hidden="true" />
                    <span>Upload Image</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleImageFileChange}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700">
                  Custom WhatsApp Message (Optional)
                </label>
                <input
                  type="text"
                  value={editing.whatsappMessage}
                  onChange={(e) =>
                    setEditing({ ...editing, whatsappMessage: e.target.value })
                  }
                  placeholder="Leave blank to use default multilingual WhatsApp enquiry template"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={editing.featured}
                    onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                    className="h-4 w-4 rounded-sm border-slate-300"
                  />
                  <span>Feature this service on the Homepage Popular Services section</span>
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-navy-900 px-5 py-2 text-sm font-bold text-white hover:bg-navy-800"
              >
                Save Service
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Service?"
        description={`Are you sure you want to permanently remove "${deleteTarget?.name}" (${deleteTarget?.id})?`}
        confirmLabel="Delete Service"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
