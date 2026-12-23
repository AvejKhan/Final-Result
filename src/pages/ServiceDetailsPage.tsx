import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileCheck2,
  IndianRupee,
  Info,
  MapPin,
  MessageCircle,
  Phone,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CategoryIcon } from '../components/CategoryIcon';
import { PageHeader } from '../components/PageHeader';
import { SeoHead } from '../components/SeoHead';
import { formatServicePrice, ServiceCard } from '../components/ServiceCard';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { sanitizeUrl } from '../utils/security';
import { getServiceWhatsAppUrl, getTelHref } from '../utils/whatsapp';

export function ServiceDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const { services, categories, siteContent } = useData();
  const { lang, t } = useLanguage();
  const [imgError, setImgError] = useState(false);

  const service = services.find(
    (s) => s.slug.toLowerCase() === (slug || '').toLowerCase() || s.id.toLowerCase() === (slug || '').toLowerCase()
  );

  if (!service) {
    return (
      <>
        <SeoHead
          title={`Service Not Found | ${siteContent.businessName}`}
          description="The requested service could not be found."
        />
        <PageHeader
          title="Service Not Found"
          breadcrumbs={[
            { label: t('nav.home'), to: '/' },
            { label: t('nav.services'), to: '/services' },
            { label: 'Not Found' },
          ]}
        />
        <div className="mx-auto max-w-3xl px-4 py-16 text-center">
          <p className="text-slate-600">
            We could not find a service matching “{slug}”. It may have been renamed or removed.
          </p>
          <Link
            to="/services"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-3 text-sm font-semibold text-white hover:bg-navy-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t('common.backToServices')}</span>
          </Link>
        </div>
      </>
    );
  }

  const categoryObj = categories.find(
    (c) => c.name.toLowerCase() === service.category.toLowerCase()
  );
  const safeImage = sanitizeUrl(service.image, true);
  const isAvailable = service.status === 'active';
  const priceLabel = formatServicePrice(service, t);

  const related = services
    .filter(
      (s) =>
        s.id !== service.id &&
        s.status === 'active' &&
        s.category.toLowerCase() === service.category.toLowerCase()
    )
    .slice(0, 3);

  const fallbackRelated =
    related.length > 0
      ? related
      : services.filter((s) => s.id !== service.id && s.status === 'active').slice(0, 3);

  return (
    <>
      <SeoHead
        title={`${service.name} | ${siteContent.businessName}`}
        description={service.description}
      />

      <PageHeader
        title={service.name}
        subtitle={service.category}
        breadcrumbs={[
          { label: t('nav.home'), to: '/' },
          { label: t('nav.services'), to: '/services' },
          { label: service.name },
        ]}
      />

      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-800 hover:underline"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{t('common.backToServices')}</span>
            </Link>
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Main Details Column */}
            <div className="space-y-6 lg:col-span-8">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                {safeImage && !imgError ? (
                  <div className="h-60 w-full overflow-hidden border-b border-slate-100 sm:h-72">
                    <img
                      src={safeImage}
                      alt={service.name}
                      onError={() => setImgError(true)}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-44 w-full items-center justify-center border-b border-slate-100 bg-navy-900/5 text-navy-900">
                    <CategoryIcon name={categoryObj?.icon ?? 'Briefcase'} className="h-14 w-14 opacity-60" />
                  </div>
                )}

                <div className="p-6 sm:p-8">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-900/8 px-3 py-1 text-xs font-semibold text-navy-900">
                      <CategoryIcon name={categoryObj?.icon ?? 'Briefcase'} className="h-3.5 w-3.5 text-saffron-600" />
                      {service.category}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                        isAvailable
                          ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                          : 'bg-slate-100 text-slate-600 ring-1 ring-slate-200'
                      }`}
                    >
                      {isAvailable ? (
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {isAvailable ? t('common.available') : t('common.unavailable')}
                    </span>
                  </div>

                  <h2 className="mt-4 font-display text-2xl font-extrabold text-slate-900">
                    {service.name}
                  </h2>

                  <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-slate-700">
                    {service.description}
                  </p>

                  {/* Key Highlights Grid */}
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-slate-500 uppercase">
                        <IndianRupee className="h-4 w-4 text-saffron-600" aria-hidden="true" />
                        <span>Fees / Pricing</span>
                      </div>
                      <p className="mt-1.5 text-sm font-bold text-slate-900">{priceLabel}</p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-slate-500 uppercase">
                        <Clock className="h-4 w-4 text-navy-800" aria-hidden="true" />
                        <span>{t('common.processingTime')}</span>
                      </div>
                      <p className="mt-1.5 text-sm font-bold text-slate-900">
                        {service.processingTime || 'Contact center for details'}
                      </p>
                    </div>
                  </div>

                  {/* Eligibility */}
                  <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50/50 p-4">
                    <div className="flex items-center gap-2 text-xs font-bold tracking-wide text-navy-900 uppercase">
                      <Info className="h-4 w-4 text-navy-700" aria-hidden="true" />
                      <span>{t('common.eligibility')}</span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                      {service.eligibility || 'As applicable under official guidelines.'}
                    </p>
                  </div>

                  {/* Required Documents */}
                  <div className="mt-6">
                    <h3 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
                      <FileCheck2 className="h-5 w-5 text-saffron-600" aria-hidden="true" />
                      <span>{t('common.requiredDocuments')}</span>
                    </h3>
                    {service.requiredDocuments.length > 0 ? (
                      <ul className="mt-3 space-y-2.5">
                        {service.requiredDocuments.map((doc) => (
                          <li
                            key={doc}
                            className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm text-slate-700"
                          >
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                              aria-hidden="true"
                            />
                            <span>{doc}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-sm text-slate-600">
                        Contact our center on WhatsApp to confirm the required documents for your case.
                      </p>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-200 pt-6">
                    <a
                      href={getServiceWhatsAppUrl(service, lang, siteContent.whatsappNumber)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-500"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>{t('common.whatsappEnquiry')}</span>
                    </a>
                    <a
                      href={getTelHref(siteContent.primaryPhone)}
                      className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-navy-800"
                    >
                      <Phone className="h-4 w-4" aria-hidden="true" />
                      <span>{siteContent.primaryPhone}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <aside className="space-y-6 lg:col-span-4">
              <div className="rounded-2xl bg-navy-950 p-6 text-white shadow-md">
                <h3 className="font-display text-lg font-bold">{t('common.visitCenter')}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  Bring original documents when biometric or physical verification is required. You can pre-verify your document list on WhatsApp before visiting.
                </p>
                <div className="mt-4 space-y-2.5 text-xs text-slate-200">
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-saffron-500" aria-hidden="true" />
                    <span>{siteContent.address}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-saffron-500" aria-hidden="true" />
                    <span>{siteContent.hoursWeekdays}</span>
                  </div>
                </div>
                <a
                  href={siteContent.mapDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-navy-950 transition hover:bg-slate-100"
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('common.getDirections')}</span>
                </a>
              </div>

              {/* Quick Category Services List */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <h3 className="font-display text-sm font-bold tracking-wide text-slate-900 uppercase">
                  Browse Services
                </h3>
                <ul className="mt-3 max-h-80 space-y-1 overflow-y-auto pr-1 text-sm">
                  {services
                    .filter((s) => s.status === 'active')
                    .sort((a, b) => a.sortOrder - b.sortOrder)
                    .map((item) => (
                      <li key={item.id}>
                        <Link
                          to={`/services/${item.slug}`}
                          className={`block rounded-lg px-3 py-2 text-xs font-semibold transition ${
                            item.id === service.id
                              ? 'bg-navy-900 text-white'
                              : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                          }`}
                        >
                          {item.name}
                        </Link>
                      </li>
                    ))}
                </ul>
              </div>
            </aside>
          </div>

          {/* Related Services */}
          {fallbackRelated.length > 0 && (
            <div className="mt-14 border-t border-slate-200 pt-10">
              <h2 className="font-display text-2xl font-extrabold text-slate-900">
                {t('common.relatedServices')}
              </h2>
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {fallbackRelated.map((rel) => (
                  <ServiceCard key={rel.id} service={rel} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
