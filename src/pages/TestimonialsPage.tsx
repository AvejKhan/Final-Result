import { MessageCircle, Star } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { SeoHead } from '../components/SeoHead';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { getGeneralWhatsAppUrl } from '../utils/whatsapp';

export function TestimonialsPage() {
  const { testimonials, siteContent } = useData();
  const { lang, t } = useLanguage();

  const avgRating =
    testimonials.length > 0
      ? (testimonials.reduce((acc, item) => acc + item.rating, 0) / testimonials.length).toFixed(1)
      : '5.0';

  return (
    <>
      <SeoHead
        title={`${t('nav.testimonials')} | ${siteContent.businessName}`}
        description={`Read feedback from local residents, students, farmers, and small businesses who use ${siteContent.businessName}.`}
      />

      <PageHeader
        title={t('nav.testimonials')}
        subtitle="Feedback from citizens, students, farmers, and business owners in and around Badnapur."
        breadcrumbs={[
          { label: t('nav.home'), to: '/' },
          { label: t('nav.testimonials') },
        ]}
      />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Summary Bar */}
          <div className="flex flex-col justify-between gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:p-8">
            <div className="flex items-center gap-5">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-navy-950 font-display text-2xl font-extrabold text-amber-300">
                {avgRating}
              </div>
              <div>
                <div className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" aria-hidden="true" />
                  ))}
                </div>
                <h2 className="mt-1 font-display text-lg font-bold text-slate-900">
                  Community Feedback ({testimonials.length} Listed Reviews)
                </h2>
                <p className="text-xs text-slate-500">
                  Average across listed customer testimonials managed via our CMS.
                </p>
              </div>
            </div>

            <a
              href={getGeneralWhatsAppUrl(lang, siteContent.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-500"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Share Your Feedback</span>
            </a>
          </div>

          {/* Grid */}
          {testimonials.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
              No testimonials published yet.
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((review) => (
                <article
                  key={review.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1 text-amber-500" aria-label={`${review.rating} out of 5 stars`}>
                        {Array.from({ length: review.rating }).map((_, idx) => (
                          <Star key={idx} className="h-4 w-4 fill-current" aria-hidden="true" />
                        ))}
                      </div>
                      {review.service && (
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                          {review.service}
                        </span>
                      )}
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-slate-700">
                      “{review.quote}”
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white">
                      {review.initials}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{review.name}</h3>
                      <p className="text-xs text-slate-500">{review.role}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
