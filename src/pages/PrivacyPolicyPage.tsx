import { PageHeader } from '../components/PageHeader';
import { SeoHead } from '../components/SeoHead';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';

export function PrivacyPolicyPage() {
  const { siteContent } = useData();
  const { t } = useLanguage();

  return (
    <>
      <SeoHead
        title={`${t('common.privacyPolicy')} | ${siteContent.businessName}`}
        description={`Privacy policy and citizen document handling practices for ${siteContent.businessName}.`}
      />

      <PageHeader
        title={t('common.privacyPolicy')}
        subtitle={`How ${siteContent.businessName} handles visitor preferences and citizen documentation privacy.`}
        breadcrumbs={[
          { label: t('nav.home'), to: '/' },
          { label: t('common.privacyPolicy') },
        ]}
      />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-4xl space-y-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              1. Information Collected on This Website
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              This public website does not require user registration or store Aadhaar numbers, PAN numbers, bank credentials, or uploaded personal identity documents on public servers. Language preferences and local admin catalog drafts are stored only inside your own browser&apos;s <code>localStorage</code> / <code>sessionStorage</code>.
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              2. WhatsApp &amp; Phone Enquiries
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              When you initiate an enquiry via WhatsApp ({siteContent.primaryPhone}) or the Contact page form, your message is opened directly in WhatsApp so you control what details or supporting document images you choose to share with our center.
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              3. In-Person Document Handling
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Physical and digital copies brought to our Badnapur center for application assistance are used strictly for completing your requested portal submission, printing, scanning, or banking request in your presence and with your consent.
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              4. Third-Party Services &amp; Links
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Our website includes links to WhatsApp and Google Maps for communication and directions. When you open those external services, their respective privacy policies apply.
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              5. Contact for Privacy Questions
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              For any questions about this Privacy Policy, visit us at {siteContent.address} or call {siteContent.primaryPhone} during business hours ({siteContent.hoursWeekdays}).
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
