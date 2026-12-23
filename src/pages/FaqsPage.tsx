import { ChevronDown, MessageCircle, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { SeoHead } from '../components/SeoHead';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { getGeneralWhatsAppUrl } from '../utils/whatsapp';

export function FaqsPage() {
  const { faqs, siteContent } = useData();
  const { lang, t } = useLanguage();
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...faqs].sort((a, b) => a.order - b.order);
    if (!q) return sorted;
    return sorted.filter(
      (f) =>
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
    );
  }, [faqs, query]);

  return (
    <>
      <SeoHead
        title={`${t('nav.faqs')} | ${siteContent.businessName}`}
        description={`Answers to common questions about documents, AEPS banking, opening hours, and citizen services at ${siteContent.businessName}.`}
      />

      <PageHeader
        title={t('nav.faqs')}
        subtitle="Common questions about required documents, AEPS cash withdrawals, WhatsApp pre-checks, and center timings."
        breadcrumbs={[
          { label: t('nav.home'), to: '/' },
          { label: t('nav.faqs') },
        ]}
      />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions..."
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pr-4 pl-11 text-sm text-slate-900 shadow-xs focus:border-navy-700 focus:outline-hidden"
              aria-label="Search frequently asked questions"
            />
          </div>

          <div className="mt-6 space-y-3">
            {filteredFaqs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
                No matching questions found. Ask us directly on WhatsApp!
              </div>
            ) : (
              filteredFaqs.map((faq) => {
                const isOpen = openId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenId(isOpen ? null : faq.id)}
                      className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left transition hover:bg-slate-50"
                      aria-expanded={isOpen}
                    >
                      <div>
                        <span className="block text-[11px] font-bold tracking-wide text-saffron-600 uppercase">
                          {faq.category}
                        </span>
                        <span className="mt-0.5 block font-display text-base font-bold text-slate-900">
                          {faq.question}
                        </span>
                      </div>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-slate-400 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-slate-100 px-6 py-4 text-sm leading-relaxed text-slate-600">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl bg-navy-950 p-6 text-white sm:flex-row sm:p-8">
            <div>
              <h2 className="font-display text-lg font-bold">Still have a question?</h2>
              <p className="mt-1 text-sm text-slate-300">
                Message us on WhatsApp and our staff will guide you on the exact documents needed.
              </p>
            </div>
            <a
              href={getGeneralWhatsAppUrl(lang, siteContent.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-500"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>{t('common.chatWhatsApp')}</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
