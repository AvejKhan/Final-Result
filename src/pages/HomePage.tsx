import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileCheck,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CategoryIcon } from '../components/CategoryIcon';
import { SeoHead } from '../components/SeoHead';
import { ServiceCard } from '../components/ServiceCard';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { getGeneralWhatsAppUrl, getTelHref } from '../utils/whatsapp';

export function HomePage() {
  const { services, categories, siteContent, faqs, testimonials } = useData();
  const { lang, t } = useLanguage();
  const [openFaqId, setOpenFaqId] = useState<string | null>(faqs[0]?.id ?? null);

  const activeServices = services.filter((s) => s.status === 'active');
  const popularServices = activeServices
    .filter((s) => s.featured)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .slice(0, 6);

  const orderedCategories = [...categories].sort((a, b) => a.order - b.order);
  const previewReviews = testimonials.slice(0, 3);
  const previewFaqs = [...faqs].sort((a, b) => a.order - b.order).slice(0, 4);

  const countByCategory = (catName: string) =>
    activeServices.filter((s) => s.category.toLowerCase() === catName.toLowerCase()).length;

  return (
    <>
      <SeoHead
        title={`${siteContent.businessName} | Digital & Citizen Services, Badnapur`}
        description={`${siteContent.heroSubtitle} Address: ${siteContent.address}`}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-navy-950 text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 85% 20%, rgba(249,115,22,0.35), transparent 45%), radial-gradient(circle at 15% 80%, rgba(59,130,246,0.3), transparent 45%)',
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-amber-300">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {siteContent.heroBadge}
              </span>

              <h1 className="mt-5 font-display text-3xl leading-tight font-extrabold tracking-tight text-white sm:text-5xl">
                {siteContent.heroTitle}
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                {siteContent.heroSubtitle}
              </p>

              {/* Primary CTAs */}
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 rounded-xl bg-saffron-600 px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-saffron-500"
                >
                  <span>{t('common.exploreServices')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <a
                  href={getGeneralWhatsAppUrl(lang, siteContent.whatsappNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-emerald-500"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{t('common.whatsappEnquiry')}</span>
                </a>

                <a
                  href={getTelHref(siteContent.primaryPhone)}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-white/20"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>{t('common.callNow')}</span>
                </a>
              </div>

              {/* Verified Business Facts Strip (No unverified fake stats) */}
              <div className="mt-10 grid grid-cols-2 gap-4 border-t border-white/10 pt-8 sm:grid-cols-3">
                <div>
                  <p className="font-display text-2xl font-extrabold text-white">
                    {activeServices.length}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-slate-300">
                    Active Services Listed
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-white">
                    {orderedCategories.length}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-slate-300">
                    Service Categories
                  </p>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <p className="font-display text-2xl font-extrabold text-amber-300">
                    Est. {siteContent.establishedYear}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-slate-300">
                    Serving Badnapur, Jalna
                  </p>
                </div>
              </div>
            </div>

            {/* Right Info Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-white/8 p-6 backdrop-blur-xs sm:p-7">
                <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                  <img
                    src={`${import.meta.env.BASE_URL}logo.png`}
                    alt="Khan MultiServices Center"
                    className="h-12 w-12 rounded-xl border border-white/20 object-cover"
                  />
                  <div>
                    <h2 className="font-display text-lg font-bold text-white">
                      {siteContent.businessName}
                    </h2>
                    <p className="text-xs font-medium text-amber-300">{siteContent.tagline}</p>
                  </div>
                </div>

                <dl className="mt-5 space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-saffron-500" aria-hidden="true" />
                    <div>
                      <dt className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
                        Location
                      </dt>
                      <dd className="mt-0.5 text-slate-100">{siteContent.address}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-saffron-500" aria-hidden="true" />
                    <div>
                      <dt className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
                        Helpline &amp; WhatsApp
                      </dt>
                      <dd className="mt-0.5 space-y-0.5 text-slate-100">
                        <a href={getTelHref(siteContent.primaryPhone)} className="block font-semibold hover:text-amber-300">
                          {siteContent.primaryPhone}
                        </a>
                        <a href={getTelHref(siteContent.secondaryPhone)} className="block text-slate-300 hover:text-amber-300">
                          {siteContent.secondaryPhone}
                        </a>
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-saffron-500" aria-hidden="true" />
                    <div>
                      <dt className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
                        Opening Hours
                      </dt>
                      <dd className="mt-0.5 text-slate-100">
                        {siteContent.hoursWeekdays}
                        <span className="block text-xs text-slate-300">{siteContent.hoursSunday}</span>
                      </dd>
                    </div>
                  </div>
                </dl>

                <div className="mt-6 flex gap-3">
                  <a
                    href={siteContent.mapDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
                  >
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('common.getDirections')}</span>
                  </a>
                  <Link
                    to="/contact"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-navy-950 transition hover:bg-slate-100"
                  >
                    <span>{t('nav.contact')}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Services */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-block rounded-full bg-saffron-50 px-3 py-1 text-xs font-bold tracking-wide text-saffron-600 uppercase">
                {t('home.popularBadge')}
              </span>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {t('home.popularTitle')}
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
                {t('home.popularSubtitle')}
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 transition hover:bg-slate-50 sm:self-auto"
            >
              <span>{t('common.viewAllServices')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {popularServices.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        </div>
      </section>

      {/* Service Categories Directory */}
      <section className="border-y border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-block rounded-full bg-navy-900/8 px-3 py-1 text-xs font-bold tracking-wide text-navy-900 uppercase">
              {t('home.categoriesBadge')}
            </span>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {t('home.categoriesTitle')}
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              {t('home.categoriesSubtitle')}
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {orderedCategories.map((cat) => {
              const count = countByCategory(cat.name);
              return (
                <Link
                  key={cat.id}
                  to={`/services?category=${encodeURIComponent(cat.name)}`}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-5 transition hover:border-navy-700/40 hover:bg-white hover:shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-white transition group-hover:bg-saffron-600">
                        <CategoryIcon name={cat.icon} className="h-5 w-5" />
                      </div>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                        {count} {count === 1 ? 'service' : 'services'}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-base font-bold text-slate-900 group-hover:text-navy-900">
                      {cat.name}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {cat.description}
                    </p>
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-navy-800">
                    <span>{t('common.exploreServices')}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" aria-hidden="true" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose Us & How It Works */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2">
            {/* Why Choose Us */}
            <div>
              <span className="inline-block rounded-full bg-saffron-50 px-3 py-1 text-xs font-bold tracking-wide text-saffron-600 uppercase">
                {t('home.whyBadge')}
              </span>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {t('home.whyTitle')}
              </h2>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {[
                  { icon: Building2, title: t('home.why1Title'), desc: t('home.why1Desc') },
                  { icon: FileCheck, title: t('home.why2Title'), desc: t('home.why2Desc') },
                  { icon: CheckCircle2, title: t('home.why3Title'), desc: t('home.why3Desc') },
                  { icon: MapPin, title: t('home.why4Title'), desc: t('home.why4Desc') },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900/8 text-navy-900">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <h3 className="mt-3 font-display text-base font-bold text-slate-900">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        {item.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* How It Works */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
              <span className="inline-block rounded-full bg-navy-900/8 px-3 py-1 text-xs font-bold tracking-wide text-navy-900 uppercase">
                {t('home.howBadge')}
              </span>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-slate-900">
                {t('home.howTitle')}
              </h2>

              <ol className="mt-6 space-y-5">
                {[
                  { title: t('home.how1Title'), desc: t('home.how1Desc') },
                  { title: t('home.how2Title'), desc: t('home.how2Desc') },
                  { title: t('home.how3Title'), desc: t('home.how3Desc') },
                ].map((step) => (
                  <li
                    key={step.title}
                    className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                  >
                    <h3 className="font-display text-sm font-bold text-navy-950">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{step.desc}</p>
                  </li>
                ))}
              </ol>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={getGeneralWhatsAppUrl(lang, siteContent.whatsappNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-500"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{t('common.chatWhatsApp')}</span>
                </a>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <span>{t('nav.about')}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Reviews Preview */}
      <section className="border-y border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-block rounded-full bg-amber-50 px-3 py-1 text-xs font-bold tracking-wide text-amber-700 uppercase">
                {t('home.reviewsBadge')}
              </span>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {t('home.reviewsTitle')}
              </h2>
            </div>
            <Link
              to="/testimonials"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:underline"
            >
              <span>{t('nav.testimonials')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {previewReviews.map((review) => (
              <blockquote
                key={review.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-6"
              >
                <div>
                  <div className="flex items-center gap-1 text-amber-500" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">
                    “{review.quote}”
                  </p>
                </div>
                <footer className="mt-5 flex items-center gap-3 border-t border-slate-200 pt-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white">
                    {review.initials}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">{review.name}</div>
                    <div className="text-xs text-slate-500">{review.role}</div>
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs Preview + Location CTA */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-block rounded-full bg-navy-900/8 px-3 py-1 text-xs font-bold tracking-wide text-navy-900 uppercase">
                {t('home.faqBadge')}
              </span>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {t('home.faqTitle')}
              </h2>

              <div className="mt-6 space-y-3">
                {previewFaqs.map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  return (
                    <div
                      key={faq.id}
                      className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-slate-900 transition hover:bg-slate-50"
                        aria-expanded={isOpen}
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <div className="border-t border-slate-100 px-5 py-3.5 text-sm leading-relaxed text-slate-600">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-5">
                <Link
                  to="/faqs"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:underline"
                >
                  <span>{t('home.viewAllFaqs')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Bottom Contact Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-navy-950 p-7 text-white shadow-lg sm:p-8">
                <h2 className="font-display text-2xl font-extrabold">{t('home.ctaTitle')}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {t('home.ctaDesc')}
                </p>

                <div className="mt-6 space-y-3 rounded-xl border border-white/10 bg-white/5 p-4 text-sm">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-saffron-500" aria-hidden="true" />
                    <span>{siteContent.address}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-saffron-500" aria-hidden="true" />
                    <span>
                      {siteContent.hoursWeekdays} · {siteContent.hoursSunday}
                    </span>
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <a
                    href={getGeneralWhatsAppUrl(lang, siteContent.whatsappNumber)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-500"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>{t('common.chatWhatsApp')}</span>
                  </a>
                  <a
                    href={getTelHref(siteContent.primaryPhone)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-saffron-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-saffron-500"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    <span>{siteContent.primaryPhone}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
