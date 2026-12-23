import { Filter, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { SeoHead } from '../components/SeoHead';
import { ServiceCard } from '../components/ServiceCard';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';

type SortOption = 'order' | 'name' | 'featured';
type StatusFilter = 'all' | 'active';

export function ServicesPage() {
  const { services, categories, siteContent, loading } = useData();
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') || 'all';
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('order');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const orderedCategories = useMemo(
    () => [...categories].sort((a, b) => a.order - b.order),
    [categories]
  );

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    if (cat === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return services
      .filter((svc) => {
        if (statusFilter === 'active' && svc.status !== 'active') return false;
        if (
          selectedCategory !== 'all' &&
          svc.category.toLowerCase() !== selectedCategory.toLowerCase()
        ) {
          return false;
        }
        if (!q) return true;
        return (
          svc.name.toLowerCase().includes(q) ||
          svc.description.toLowerCase().includes(q) ||
          svc.category.toLowerCase().includes(q) ||
          svc.requiredDocuments.some((d) => d.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        if (sortBy === 'featured') {
          if (a.featured !== b.featured) return a.featured ? -1 : 1;
          return a.sortOrder - b.sortOrder;
        }
        return a.sortOrder - b.sortOrder;
      });
  }, [services, selectedCategory, searchQuery, sortBy, statusFilter]);

  return (
    <>
      <SeoHead
        title={`${t('servicesPage.title')} | ${siteContent.businessName}`}
        description={t('servicesPage.subtitle')}
      />

      <PageHeader
        title={t('servicesPage.title')}
        subtitle={t('servicesPage.subtitle')}
        breadcrumbs={[
          { label: t('nav.home'), to: '/' },
          { label: t('nav.services') },
        ]}
      />

      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Search + Sort + Status Controls */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('common.searchPlaceholder')}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-10 pl-10 text-sm text-slate-900 transition focus:border-navy-700 focus:bg-white focus:outline-hidden"
                  aria-label={t('common.searchPlaceholder')}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <Filter className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>{t('servicesPage.sortLabel')}:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-navy-700 focus:outline-hidden"
                  >
                    <option value="order">{t('servicesPage.sortOrder')}</option>
                    <option value="featured">{t('servicesPage.sortFeatured')}</option>
                    <option value="name">{t('servicesPage.sortName')}</option>
                  </select>
                </label>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-navy-700 focus:outline-hidden"
                  aria-label="Filter by availability"
                >
                  <option value="all">{t('servicesPage.statusAll')}</option>
                  <option value="active">{t('servicesPage.statusActive')}</option>
                </select>
              </div>
            </div>

            {/* Category Pills */}
            <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4" role="tablist" aria-label="Service categories">
              <button
                type="button"
                onClick={() => handleCategoryChange('all')}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  selectedCategory === 'all'
                    ? 'bg-navy-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {t('common.allCategories')} ({services.length})
              </button>

              {orderedCategories.map((cat) => {
                const count = services.filter(
                  (s) => s.category.toLowerCase() === cat.name.toLowerCase()
                ).length;
                const active = selectedCategory.toLowerCase() === cat.name.toLowerCase();
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategoryChange(cat.name)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-navy-900 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {cat.name} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Count */}
          <div className="mt-6 flex items-center justify-between text-xs font-medium text-slate-500">
            <span>
              {t('servicesPage.showingCount', {
                count: filteredServices.length,
                total: services.length,
              })}
            </span>
            {(selectedCategory !== 'all' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  handleCategoryChange('all');
                  setSearchQuery('');
                  setStatusFilter('all');
                }}
                className="font-semibold text-navy-800 hover:underline"
              >
                Reset filters
              </button>
            )}
          </div>

          {/* Grid / Loading / Empty State */}
          {loading ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div className="h-32 rounded-xl bg-slate-200" />
                  <div className="mt-4 h-5 w-2/3 rounded-sm bg-slate-200" />
                  <div className="mt-2 h-4 w-full rounded-sm bg-slate-100" />
                  <div className="mt-2 h-4 w-4/5 rounded-sm bg-slate-100" />
                </div>
              ))}
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {t('common.noResultsTitle')}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                {t('common.noResultsDesc')}
              </p>
              <button
                type="button"
                onClick={() => {
                  handleCategoryChange('all');
                  setSearchQuery('');
                  setStatusFilter('all');
                }}
                className="mt-5 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800"
              >
                Show All Services
              </button>
            </div>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredServices.map((svc) => (
                <ServiceCard key={svc.id} service={svc} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
