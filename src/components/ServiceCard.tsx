import { ArrowRight, CheckCircle2, Clock, FileText, MessageCircle, XCircle } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import type { ServiceItem } from '../types';
import { sanitizeUrl } from '../utils/security';
import { getServiceWhatsAppUrl } from '../utils/whatsapp';
import { CategoryIcon } from './CategoryIcon';

export function formatServicePrice(
  service: Pick<ServiceItem, 'price' | 'priceType'>,
  t: (key: string, params?: Record<string, string | number>) => string
): string {
  if (service.priceType === 'fixed' && service.price) {
    return t('common.fixedPrice', { price: service.price });
  }
  if (service.priceType === 'starting_from' && service.price) {
    return t('common.startingFrom', { price: service.price });
  }
  if (service.priceType === 'varies') {
    return t('common.variesPrice');
  }
  return t('common.contactForPrice');
}

export function ServiceCard({ service }: { service: ServiceItem }) {
  const { categories, siteContent } = useData();
  const { lang, t } = useLanguage();
  const [imgFailed, setImgFailed] = useState(false);

  const categoryObj = categories.find(
    (c) => c.name.toLowerCase() === service.category.toLowerCase()
  );
  const safeImage = sanitizeUrl(service.image, true);
  const isAvailable = service.status === 'active';
  const priceLabel = formatServicePrice(service, t);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-navy-700/30 hover:shadow-md">
      {/* Banner or clean category graphic */}
      <div className="relative h-40 w-full overflow-hidden border-b border-slate-100 bg-slate-100">
        {safeImage && !imgFailed ? (
          <img
            src={safeImage}
            alt={service.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-navy-900/5 text-navy-900">
            <CategoryIcon name={categoryObj?.icon ?? 'Briefcase'} className="h-12 w-12 opacity-60" />
          </div>
        )}

        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-navy-900 shadow-xs backdrop-blur-xs">
            <CategoryIcon name={categoryObj?.icon ?? 'Briefcase'} className="h-3 w-3 text-saffron-600" />
            {service.category}
          </span>
        </div>

        <div className="absolute top-3 right-3">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-xs ${
              isAvailable
                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                : 'bg-slate-100 text-slate-600 ring-1 ring-slate-200'
            }`}
          >
            {isAvailable ? (
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
            ) : (
              <XCircle className="h-3 w-3" aria-hidden="true" />
            )}
            {isAvailable ? t('common.available') : t('common.unavailable')}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-bold leading-snug text-slate-900">
          <Link to={`/services/${service.slug}`} className="transition hover:text-navy-800">
            {service.name}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
          {service.description}
        </p>

        {/* Key Metadata */}
        <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-slate-500">
              <FileText className="h-3.5 w-3.5 text-navy-700" aria-hidden="true" />
              {t('common.documentsCount', { count: service.requiredDocuments.length })}
            </span>
            <span className="font-semibold text-navy-900">{priceLabel}</span>
          </div>
          {service.processingTime && (
            <div className="flex items-center gap-1.5 text-slate-500">
              <Clock className="h-3.5 w-3.5 shrink-0 text-saffron-600" aria-hidden="true" />
              <span className="truncate">{service.processingTime}</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-5 flex items-center gap-2.5 pt-1">
          <Link
            to={`/services/${service.slug}`}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-800 transition hover:border-navy-900/30 hover:bg-navy-900 hover:text-white"
          >
            <span>{t('common.viewDetails')}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <a
            href={getServiceWhatsAppUrl(service, lang, siteContent.whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-500"
            aria-label={`${t('common.whatsappEnquiry')} - ${service.name}`}
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </article>
  );
}
