import { ImagePlus, Plus, Save, Trash2 } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useData } from '../../context/DataContext';
import type { FAQItem, GalleryItem, SiteContent, TestimonialItem } from '../../types';
import { sanitizeUrl, validateAndReadImageFile } from '../../utils/security';

export function AdminContentTab({ onNotify }: { onNotify: (msg: string) => void }) {
  const {
    siteContent,
    faqs,
    testimonials,
    gallery,
    updateSiteContent,
    updateFaqs,
    updateTestimonials,
    updateGallery,
  } = useData();

  const [contentForm, setContentForm] = useState<SiteContent>({ ...siteContent });
  const [subTab, setSubTab] = useState<'general' | 'faqs' | 'testimonials' | 'gallery'>('general');

  // FAQ form
  const [faqQ, setFaqQ] = useState('');
  const [faqA, setFaqA] = useState('');
  const [faqCat, setFaqCat] = useState('General');
  const [deleteFaq, setDeleteFaq] = useState<FAQItem | null>(null);

  // Testimonial form
  const [revName, setRevName] = useState('');
  const [revRole, setRevRole] = useState('');
  const [revQuote, setRevQuote] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revService, setRevService] = useState('');
  const [deleteRev, setDeleteRev] = useState<TestimonialItem | null>(null);

  // Gallery form
  const [galTitle, setGalTitle] = useState('');
  const [galCategory, setGalCategory] = useState('Digital Center');
  const [galDesc, setGalDesc] = useState('');
  const [galImg, setGalImg] = useState('');
  const [galError, setGalError] = useState('');
  const [deleteGal, setDeleteGal] = useState<GalleryItem | null>(null);

  const handleSaveGeneral = async (e: FormEvent) => {
    e.preventDefault();
    await updateSiteContent(contentForm);
    onNotify('Homepage, contact info, and business hours saved.');
  };

  const handleAddFaq = async (e: FormEvent) => {
    e.preventDefault();
    if (!faqQ.trim() || !faqA.trim()) return;
    const next: FAQItem = {
      id: `faq-${Date.now()}`,
      question: faqQ.trim(),
      answer: faqA.trim(),
      category: faqCat.trim() || 'General',
      order: faqs.length + 1,
    };
    await updateFaqs([...faqs, next]);
    setFaqQ('');
    setFaqA('');
    onNotify('FAQ added.');
  };

  const handleAddTestimonial = async (e: FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revQuote.trim()) return;
    const initials = revName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('');
    const next: TestimonialItem = {
      id: `rev-${Date.now()}`,
      name: revName.trim(),
      role: revRole.trim() || 'Local Resident',
      rating: revRating,
      quote: revQuote.trim(),
      service: revService.trim() || 'Citizen Service',
      initials: initials || 'CS',
    };
    await updateTestimonials([next, ...testimonials]);
    setRevName('');
    setRevRole('');
    setRevQuote('');
    setRevService('');
    onNotify('Testimonial added.');
  };

  const handleGalleryImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setGalError('');
    try {
      const dataUrl = await validateAndReadImageFile(file);
      setGalImg(dataUrl);
    } catch (err) {
      setGalError(err instanceof Error ? err.message : 'Image upload failed.');
    }
  };

  const handleAddGallery = async (e: FormEvent) => {
    e.preventDefault();
    setGalError('');
    const safeImg = sanitizeUrl(galImg, true);
    if (!galTitle.trim() || !safeImg) {
      setGalError('Please enter a title and a valid image URL or upload an image.');
      return;
    }
    const next: GalleryItem = {
      id: `gal-${Date.now()}`,
      title: galTitle.trim(),
      category: galCategory.trim() || 'Digital Center',
      description: galDesc.trim(),
      image: safeImg,
      alt: galTitle.trim(),
    };
    await updateGallery([next, ...gallery]);
    setGalTitle('');
    setGalDesc('');
    setGalImg('');
    onNotify('Gallery entry added.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900">Website Content CMS</h2>
        <p className="text-sm text-slate-600">
          Update homepage copy, contact information, opening hours, FAQs, testimonials, and gallery entries.
        </p>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'general', label: 'Homepage, Contact & Hours' },
          { id: 'faqs', label: `FAQs (${faqs.length})` },
          { id: 'testimonials', label: `Testimonials (${testimonials.length})` },
          { id: 'gallery', label: `Gallery (${gallery.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id as typeof subTab)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              subTab === tab.id
                ? 'bg-navy-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* General Content */}
      {subTab === 'general' && (
        <form
          onSubmit={handleSaveGeneral}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-700">Business Name</label>
              <input
                type="text"
                value={contentForm.businessName}
                onChange={(e) =>
                  setContentForm({ ...contentForm, businessName: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">Hero Badge</label>
              <input
                type="text"
                value={contentForm.heroBadge}
                onChange={(e) => setContentForm({ ...contentForm, heroBadge: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700">Hero Title</label>
              <input
                type="text"
                value={contentForm.heroTitle}
                onChange={(e) => setContentForm({ ...contentForm, heroTitle: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700">Hero Subtitle</label>
              <textarea
                rows={3}
                value={contentForm.heroSubtitle}
                onChange={(e) =>
                  setContentForm({ ...contentForm, heroSubtitle: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700">Address</label>
              <input
                type="text"
                value={contentForm.address}
                onChange={(e) => setContentForm({ ...contentForm, address: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">Primary Phone</label>
              <input
                type="text"
                value={contentForm.primaryPhone}
                onChange={(e) =>
                  setContentForm({ ...contentForm, primaryPhone: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">Alternative Phone</label>
              <input
                type="text"
                value={contentForm.secondaryPhone}
                onChange={(e) =>
                  setContentForm({ ...contentForm, secondaryPhone: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">Weekday Hours</label>
              <input
                type="text"
                value={contentForm.hoursWeekdays}
                onChange={(e) =>
                  setContentForm({ ...contentForm, hoursWeekdays: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700">Sunday Hours</label>
              <input
                type="text"
                value={contentForm.hoursSunday}
                onChange={(e) =>
                  setContentForm({ ...contentForm, hoursSunday: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-navy-800"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>Save Website Content</span>
            </button>
          </div>
        </form>
      )}

      {/* FAQs Manager */}
      {subTab === 'faqs' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddFaq}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <h3 className="font-display text-base font-bold text-slate-900">Add New FAQ</h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                type="text"
                required
                value={faqQ}
                onChange={(e) => setFaqQ(e.target.value)}
                placeholder="Question"
                className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm sm:col-span-2"
              />
              <input
                type="text"
                value={faqCat}
                onChange={(e) => setFaqCat(e.target.value)}
                placeholder="Topic (e.g. Banking)"
                className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <textarea
              rows={2}
              required
              value={faqA}
              onChange={(e) => setFaqA(e.target.value)}
              placeholder="Clear, accurate answer..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add FAQ</span>
            </button>
          </form>

          <div className="space-y-3">
            {faqs.map((faq) => (
              <div
                key={faq.id}
                className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div>
                  <span className="text-[11px] font-bold text-saffron-600 uppercase">
                    {faq.category}
                  </span>
                  <h4 className="font-bold text-slate-900">{faq.question}</h4>
                  <p className="mt-1 text-sm text-slate-600">{faq.answer}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteFaq(faq)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                  aria-label={`Delete FAQ ${faq.question}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Testimonials Manager */}
      {subTab === 'testimonials' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddTestimonial}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <h3 className="font-display text-base font-bold text-slate-900">Add Testimonial</h3>
            <div className="grid gap-3 sm:grid-cols-4">
              <input
                type="text"
                required
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
                placeholder="Customer Name *"
                className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
              <input
                type="text"
                value={revRole}
                onChange={(e) => setRevRole(e.target.value)}
                placeholder="Role / Village"
                className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
              <input
                type="text"
                value={revService}
                onChange={(e) => setRevService(e.target.value)}
                placeholder="Service used"
                className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
              <select
                value={revRating}
                onChange={(e) => setRevRating(Number(e.target.value))}
                className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} Stars
                  </option>
                ))}
              </select>
            </div>
            <textarea
              rows={2}
              required
              value={revQuote}
              onChange={(e) => setRevQuote(e.target.value)}
              placeholder="Customer review text..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Testimonial</span>
            </button>
          </form>

          <div className="grid gap-4 md:grid-cols-2">
            {testimonials.map((rev) => (
              <div
                key={rev.id}
                className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div>
                  <div className="font-bold text-slate-900">
                    {rev.name} · <span className="text-xs font-medium text-slate-500">{rev.role}</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">“{rev.quote}”</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteRev(rev)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                  aria-label={`Delete testimonial from ${rev.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Gallery Manager */}
      {subTab === 'gallery' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddGallery}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <h3 className="font-display text-base font-bold text-slate-900">Add Gallery Entry</h3>
            {galError && (
              <p className="text-xs font-semibold text-red-600">{galError}</p>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={galTitle}
                onChange={(e) => setGalTitle(e.target.value)}
                placeholder="Title *"
                className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
              <input
                type="text"
                value={galCategory}
                onChange={(e) => setGalCategory(e.target.value)}
                placeholder="Category"
                className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <input
              type="text"
              value={galDesc}
              onChange={(e) => setGalDesc(e.target.value)}
              placeholder="Short description"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={galImg}
                onChange={(e) => setGalImg(e.target.value)}
                placeholder="Image URL or upload file..."
                className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
              />
              <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100">
                <ImagePlus className="h-4 w-4" aria-hidden="true" />
                <span>Upload Image</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleGalleryImageUpload}
                  className="sr-only"
                />
              </label>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Gallery Item</span>
            </button>
          </form>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.map((item) => (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
              >
                {sanitizeUrl(item.image, true) && (
                  <img
                    src={sanitizeUrl(item.image, true)}
                    alt={item.alt}
                    className="h-36 w-full object-cover"
                  />
                )}
                <div className="flex items-start justify-between gap-2 p-4">
                  <div>
                    <div className="text-[11px] font-bold text-saffron-600 uppercase">
                      {item.category}
                    </div>
                    <h4 className="text-sm font-bold text-slate-900">{item.title}</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleteGal(item)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                    aria-label={`Delete gallery item ${item.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteFaq)}
        title="Delete FAQ?"
        description={`Remove "${deleteFaq?.question}"?`}
        confirmLabel="Delete FAQ"
        onConfirm={async () => {
          if (deleteFaq) {
            await updateFaqs(faqs.filter((f) => f.id !== deleteFaq.id));
            onNotify('FAQ deleted.');
          }
          setDeleteFaq(null);
        }}
        onCancel={() => setDeleteFaq(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteRev)}
        title="Delete Testimonial?"
        description={`Remove testimonial by "${deleteRev?.name}"?`}
        confirmLabel="Delete Testimonial"
        onConfirm={async () => {
          if (deleteRev) {
            await updateTestimonials(testimonials.filter((r) => r.id !== deleteRev.id));
            onNotify('Testimonial deleted.');
          }
          setDeleteRev(null);
        }}
        onCancel={() => setDeleteRev(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteGal)}
        title="Delete Gallery Item?"
        description={`Remove "${deleteGal?.title}" from gallery?`}
        confirmLabel="Delete Item"
        onConfirm={async () => {
          if (deleteGal) {
            await updateGallery(gallery.filter((g) => g.id !== deleteGal.id));
            onNotify('Gallery item deleted.');
          }
          setDeleteGal(null);
        }}
        onCancel={() => setDeleteGal(null)}
      />
    </div>
  );
}
