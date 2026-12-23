import { ArrowRight, CheckCircle2, Clock, MapPin, MessageCircle, ShieldAlert, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { SeoHead } from '../components/SeoHead';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { getGeneralWhatsAppUrl } from '../utils/whatsapp';

export function AboutPage() {
  const { siteContent, services, categories } = useData();
  const { lang, t } = useLanguage();
  const activeCount = services.filter((s) => s.status === 'active').length;

  return (
    <>
      <SeoHead
        title={`${t('nav.about')} | ${siteContent.businessName}`}
        description={siteContent.aboutLead}
      />

      <PageHeader
        title={t('nav.about')}
        subtitle={siteContent.aboutLead}
        breadcrumbs={[
          { label: t('nav.home'), to: '/' },
          { label: t('nav.about') },
        ]}
      />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-block rounded-full bg-saffron-50 px-3 py-1 text-xs font-bold tracking-wide text-saffron-600 uppercase">
                Since {siteContent.establishedYear}
              </span>
              <h2 className="mt-3 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {siteContent.aboutHeading}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-700">
                {siteContent.aboutLead}
              </p>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                {siteContent.aboutBody}
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <h3 className="font-display text-base font-bold text-navy-900">Our Mission</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    Provide honest, careful, and accessible assistance for essential citizen documentation, banking, and digital forms in Badnapur.
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <h3 className="font-display text-base font-bold text-navy-900">Our Values</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    Document accuracy, privacy respect, transparent upfront charges, and patient guidance for elders, farmers, and students.
                  </p>
                </div>
              </div>
            </div>

            {/* Founder & Verified Highlights Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-navy-950 p-7 text-white shadow-lg sm:p-8">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-saffron-600 font-display text-xl font-extrabold text-white">
                    AK
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold">{siteContent.founderName}</h3>
                    <p className="text-xs font-semibold tracking-wide text-amber-300 uppercase">
                      {siteContent.founderRole}
                    </p>
                  </div>
                </div>

                <blockquote className="mt-5 border-l-2 border-saffron-500 pl-4 text-sm leading-relaxed text-slate-200 italic">
                  “{siteContent.founderQuote}”
                </blockquote>

                <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/10 pt-5 text-center">
                  <div>
                    <div className="font-display text-xl font-extrabold">{siteContent.establishedYear}</div>
                    <div className="text-[11px] text-slate-400">Established</div>
                  </div>
                  <div>
                    <div className="font-display text-xl font-extrabold">{activeCount}</div>
                    <div className="text-[11px] text-slate-400">Services</div>
                  </div>
                  <div>
                    <div className="font-display text-xl font-extrabold">{categories.length}</div>
                    <div className="text-[11px] text-slate-400">Categories</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Commitments & Transparency */}
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: UserCheck,
                title: 'Pre-Submission Review',
                body: 'Names, dates of birth, and supporting proofs are reviewed carefully before submitting online forms.',
              },
              {
                icon: MapPin,
                title: 'Convenient Main Road Location',
                body: siteContent.address,
              },
              {
                icon: Clock,
                title: 'Reliable Schedule',
                body: `${siteContent.hoursWeekdays} (${siteContent.hoursSunday})`,
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                  <Icon className="h-6 w-6 text-saffron-600" aria-hidden="true" />
                  <h3 className="mt-3 font-display text-base font-bold text-slate-900">{card.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{card.body}</p>
                </div>
              );
            })}
          </div>

          {/* Clear Independence Notice */}
          <div className="mt-10 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
            <div>
              <h3 className="font-bold">Transparency &amp; Independence Notice</h3>
              <p className="mt-1 leading-relaxed text-amber-900">{siteContent.disclaimer}</p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              to="/services"
              className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-6 py-3 text-sm font-bold text-white hover:bg-navy-800"
            >
              <span>{t('common.exploreServices')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href={getGeneralWhatsAppUrl(lang, siteContent.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-500"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>{t('common.chatWhatsApp')}</span>
            </a>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              <span>{t('nav.contact')}</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
