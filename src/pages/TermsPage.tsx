import { PageHeader } from '../components/PageHeader';
import { SeoHead } from '../components/SeoHead';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';

export function TermsPage() {
  const { siteContent } = useData();
  const { t } = useLanguage();

  return (
    <>
      <SeoHead
        title={`${t('common.termsConditions')} | ${siteContent.businessName}`}
        description={`Terms and conditions for using ${siteContent.businessName} digital and citizen assistance services.`}
      />

      <PageHeader
        title={t('common.termsConditions')}
        subtitle={`Important terms regarding service assistance, official portal approvals, and applicant responsibilities.`}
        breadcrumbs={[
          { label: t('nav.home'), to: '/' },
          { label: t('common.termsConditions') },
        ]}
      />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-4xl space-y-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              1. Independent Service Assistance Center
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {siteContent.disclaimer}
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              2. Accuracy of Applicant Information
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Applicants are responsible for providing authentic, valid, and up-to-date supporting documents. Before final submission on any portal, applicants should verify all entered details (names, dates of birth, addresses, account numbers) with our operator.
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              3. Fees &amp; Processing Timelines
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Any official government or portal fee is separate from center assistance/printing charges unless explicitly stated otherwise. Processing times shown on this website are general estimates only and depend entirely on third-party portals, banks, or government departments.
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              4. Service Availability
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Availability of specific online services, AEPS networks, or government portals may vary due to maintenance or department rules. Please confirm current availability via WhatsApp or phone ({siteContent.primaryPhone}) before traveling.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
