import { ChevronLeft, ChevronRight, ImageOff, Maximize2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { SeoHead } from '../components/SeoHead';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { sanitizeUrl } from '../utils/security';

export function GalleryPage() {
  const { gallery, siteContent } = useData();
  const { t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});

  const categories = useMemo(
    () => ['all', ...Array.from(new Set(gallery.map((g) => g.category)))],
    [gallery]
  );

  const visibleItems = useMemo(
    () =>
      selectedCategory === 'all'
        ? gallery
        : gallery.filter((g) => g.category === selectedCategory),
    [gallery, selectedCategory]
  );

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % visibleItems.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + visibleItems.length) % visibleItems.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, visibleItems.length]);

  const activeItem = activeIndex !== null ? visibleItems[activeIndex] : null;

  return (
    <>
      <SeoHead
        title={`${t('nav.gallery')} | ${siteContent.businessName}`}
        description={`Explore our digital assistance desks, AEPS banking setup, and printing services at ${siteContent.businessName}.`}
      />

      <PageHeader
        title={t('nav.gallery')}
        subtitle="A look inside our digital documentation, banking, student support, and printing facilities in Badnapur."
        breadcrumbs={[
          { label: t('nav.home'), to: '/' },
          { label: t('nav.gallery') },
        ]}
      />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setActiveIndex(null);
                }}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? 'bg-navy-900 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {cat === 'all' ? 'All' : cat}
              </button>
            ))}
          </div>

          {visibleItems.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
              No gallery entries available yet.
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visibleItems.map((item, idx) => {
                const safeImg = sanitizeUrl(item.image, true);
                const failed = brokenIds[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="relative h-56 w-full overflow-hidden bg-slate-100">
                      {safeImg && !failed ? (
                        <img
                          src={safeImg}
                          alt={item.alt || item.title}
                          loading="lazy"
                          onError={() => setBrokenIds((prev) => ({ ...prev, [item.id]: true }))}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-slate-400">
                          <ImageOff className="h-10 w-10" aria-hidden="true" />
                        </div>
                      )}
                      <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-navy-900 shadow-xs">
                        {item.category}
                      </span>
                      <span className="absolute right-3 bottom-3 flex h-8 w-8 items-center justify-center rounded-full bg-navy-950/75 text-white opacity-0 transition group-hover:opacity-100">
                        <Maximize2 className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                    <div className="p-5">
                      <h2 className="font-display text-base font-bold text-slate-900">
                        {item.title}
                      </h2>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                        {item.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Accessible Lightbox Modal */}
      {activeItem && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              className="absolute top-3 right-3 z-10 rounded-full bg-slate-900/80 p-2 text-white transition hover:bg-slate-900"
              aria-label="Close lightbox"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative bg-slate-950">
              {sanitizeUrl(activeItem.image, true) && !brokenIds[activeItem.id] ? (
                <img
                  src={sanitizeUrl(activeItem.image, true)}
                  alt={activeItem.alt || activeItem.title}
                  className="max-h-[70vh] w-full object-contain"
                />
              ) : (
                <div className="flex h-72 items-center justify-center text-slate-400">
                  <ImageOff className="h-12 w-12" />
                </div>
              )}

              {visibleItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((activeIndex - 1 + visibleItems.length) % visibleItems.length)
                    }
                    className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full bg-slate-900/75 p-2 text-white hover:bg-slate-900"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((activeIndex + 1) % visibleItems.length)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full bg-slate-900/75 p-2 text-white hover:bg-slate-900"
                    aria-label="Next image"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="p-5">
              <span className="text-xs font-bold tracking-wide text-saffron-600 uppercase">
                {activeItem.category}
              </span>
              <h3 className="mt-1 font-display text-lg font-bold text-slate-900">
                {activeItem.title}
              </h3>
              <p className="mt-1 text-sm text-slate-600">{activeItem.description}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
