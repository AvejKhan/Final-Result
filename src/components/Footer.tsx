import { Clock, MapPin, MessageCircle, Phone, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { getGeneralWhatsAppUrl, getTelHref } from '../utils/whatsapp';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  const { services, siteContent } = useData();
  const { lang, t } = useLanguage();

  const popularServices = services
    .filter((s) => s.status === 'active')
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .slice(0, 6);

  return (
    <footer className="border-t border-slate-800 bg-navy-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div>
            <Link to="/" className="inline-flex items-center gap-3">
              <img
                src={`${import.meta.env.BASE_URL}logo.png`}
                alt="Khan MultiServices Logo"
                className="h-10 w-10 rounded-lg border border-white/15 object-cover"
              />
              <div>
                <span className="block font-display text-base font-extrabold text-white">
                  KHAN <span className="text-saffron-500">MULTISERVICES</span>
                </span>
                <span className="block text-[11px] font-medium text-slate-400">
                  &amp; CSC Center · Est. {siteContent.establishedYear}
                </span>
              </div>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              {siteContent.aboutLead}
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <a
                href={getGeneralWhatsAppUrl(lang, siteContent.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>{t('common.chatWhatsApp')}</span>
              </a>
              <a
                href={getTelHref(siteContent.primaryPhone)}
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>{t('common.callNow')}</span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display text-sm font-bold tracking-wider text-white uppercase">
              {t('common.quickLinks')}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/" className="transition hover:text-white">{t('nav.home')}</Link></li>
              <li><Link to="/services" className="transition hover:text-white">{t('nav.services')}</Link></li>
              <li><Link to="/about" className="transition hover:text-white">{t('nav.about')}</Link></li>
              <li><Link to="/gallery" className="transition hover:text-white">{t('nav.gallery')}</Link></li>
              <li><Link to="/testimonials" className="transition hover:text-white">{t('nav.testimonials')}</Link></li>
              <li><Link to="/faqs" className="transition hover:text-white">{t('nav.faqs')}</Link></li>
              <li><Link to="/contact" className="transition hover:text-white">{t('nav.contact')}</Link></li>
            </ul>
          </div>

          {/* Popular Services */}
          <div>
            <h3 className="font-display text-sm font-bold tracking-wider text-white uppercase">
              {t('common.topServices')}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {popularServices.map((svc) => (
                <li key={svc.id}>
                  <Link
                    to={`/services/${svc.slug}`}
                    className="transition hover:text-white"
                  >
                    {svc.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Location */}
          <div>
            <h3 className="font-display text-sm font-bold tracking-wider text-white uppercase">
              {t('nav.contact')}
            </h3>
            <ul className="mt-4 space-y-3.5 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-saffron-500" aria-hidden="true" />
                <span>{siteContent.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-saffron-500" aria-hidden="true" />
                <div className="space-y-0.5">
                  <a href={getTelHref(siteContent.primaryPhone)} className="block hover:text-white">
                    {siteContent.primaryPhone}
                  </a>
                  <a href={getTelHref(siteContent.secondaryPhone)} className="block hover:text-white">
                    {siteContent.secondaryPhone}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-saffron-500" aria-hidden="true" />
                <div>
                  <span className="block">{siteContent.hoursWeekdays}</span>
                  <span className="block text-slate-400">{siteContent.hoursSunday}</span>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Disclaimer Bar */}
        <div className="mt-10 flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/5 p-4 text-xs leading-relaxed text-slate-300">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
          <p>{siteContent.disclaimer}</p>
        </div>

        {/* Bottom Copyright & Legal */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>
            &copy; {CURRENT_YEAR} {siteContent.businessName}. {t('footer.rights')}
          </p>
          <div className="flex items-center gap-5">
            <Link to="/privacy-policy" className="transition hover:text-white">
              {t('common.privacyPolicy')}
            </Link>
            <Link to="/terms" className="transition hover:text-white">
              {t('common.termsConditions')}
            </Link>
            <Link to="/admin" className="transition hover:text-white">
              {t('nav.admin')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
