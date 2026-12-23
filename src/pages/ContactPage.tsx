import { CheckCircle2, Clock, ExternalLink, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { PageHeader } from '../components/PageHeader';
import { SeoHead } from '../components/SeoHead';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { sanitizeUrl } from '../utils/security';
import { getGeneralWhatsAppUrl, getTelHref, getWhatsAppUrl } from '../utils/whatsapp';

export function ContactPage() {
  const { services, siteContent } = useData();
  const { lang, t } = useLanguage();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedService, setSelectedService] = useState('');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [preparedWaUrl, setPreparedWaUrl] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanName = name.trim();
    const cleanPhone = phone.replace(/\D/g, '');
    const cleanMsg = message.trim();

    if (!cleanName || cleanName.length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (cleanPhone.length < 10) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!selectedService) {
      setFormError('Please choose a service or enquiry topic.');
      return;
    }
    if (!cleanMsg) {
      setFormError('Please enter your enquiry details.');
      return;
    }

    const composed = [
      `Hello ${siteContent.businessName},`,
      `Name: ${cleanName}`,
      `Mobile: ${cleanPhone}`,
      `Service: ${selectedService}`,
      `Enquiry: ${cleanMsg}`,
    ].join('\n');

    const waUrl = getWhatsAppUrl(composed, siteContent.whatsappNumber);
    setPreparedWaUrl(waUrl);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const safeMapEmbed = sanitizeUrl(siteContent.mapEmbedUrl, false);

  return (
    <>
      <SeoHead
        title={`${t('contact.title')} | ${siteContent.businessName}`}
        description={`Contact ${siteContent.businessName} at ${siteContent.address}. Call ${siteContent.primaryPhone} or ${siteContent.secondaryPhone}.`}
      />

      <PageHeader
        title={t('contact.title')}
        subtitle={t('contact.subtitle')}
        breadcrumbs={[
          { label: t('nav.home'), to: '/' },
          { label: t('nav.contact') },
        ]}
      />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* 3 Verified Info Cards */}
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900/8 text-navy-900">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-lg font-bold text-slate-900">
                {t('contact.addressLabel')}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {siteContent.address}
              </p>
              <a
                href={siteContent.mapDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-navy-800 hover:underline"
              >
                <span>{t('common.getDirections')}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-saffron-50 text-saffron-600">
                <Phone className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-lg font-bold text-slate-900">
                {t('contact.phoneLabel')}
              </h2>
              <div className="mt-2 space-y-1 text-sm">
                <a
                  href={getTelHref(siteContent.primaryPhone)}
                  className="block font-bold text-navy-900 hover:text-saffron-600"
                >
                  Primary / WhatsApp: {siteContent.primaryPhone}
                </a>
                <a
                  href={getTelHref(siteContent.secondaryPhone)}
                  className="block font-medium text-slate-600 hover:text-navy-900"
                >
                  Alternative: {siteContent.secondaryPhone}
                </a>
              </div>
              <a
                href={getGeneralWhatsAppUrl(lang, siteContent.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:underline"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('common.chatWhatsApp')}</span>
              </a>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-display text-lg font-bold text-slate-900">
                {t('contact.hoursLabel')}
              </h2>
              <p className="mt-2 text-sm font-semibold text-slate-800">
                {siteContent.hoursWeekdays}
              </p>
              <p className="mt-1 text-sm text-slate-600">{siteContent.hoursSunday}</p>
            </div>
          </div>

          {/* WhatsApp Enquiry Form & Map */}
          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-6">
              <h2 className="font-display text-xl font-extrabold text-slate-900">
                {t('contact.formTitle')}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">{t('contact.formDesc')}</p>

              {formError && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
                >
                  {formError}
                </div>
              )}

              {preparedWaUrl && (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">WhatsApp message prepared!</p>
                    <p className="mt-0.5 text-xs">
                      If WhatsApp did not open automatically,{' '}
                      <a
                        href={preparedWaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold underline"
                      >
                        click here to open WhatsApp chat
                      </a>
                      .
                    </p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-bold text-slate-700">
                    Full Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-navy-700 focus:bg-white focus:outline-hidden"
                  />
                </div>

                <div>
                  <label htmlFor="contact-phone" className="block text-xs font-bold text-slate-700">
                    Mobile Number *
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-navy-700 focus:bg-white focus:outline-hidden"
                  />
                </div>

                <div>
                  <label htmlFor="contact-service" className="block text-xs font-bold text-slate-700">
                    Service Needed *
                  </label>
                  <select
                    id="contact-service"
                    required
                    value={selectedService}
                    onChange={(e) => setSelectedService(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-navy-700 focus:bg-white focus:outline-hidden"
                  >
                    <option value="">Select a service...</option>
                    {services
                      .filter((s) => s.status === 'active')
                      .sort((a, b) => a.sortOrder - b.sortOrder)
                      .map((svc) => (
                        <option key={svc.id} value={svc.name}>
                          {svc.name}
                        </option>
                      ))}
                    <option value="General Enquiry">General Enquiry</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-bold text-slate-700">
                    Your Query / Details *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us what document or service assistance you need..."
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-navy-700 focus:bg-white focus:outline-hidden"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-500"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Send Enquiry on WhatsApp</span>
                </button>
              </form>
            </div>

            {/* Map Embed */}
            <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:col-span-6">
              <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Badnapur Center Map
                  </h2>
                  <p className="text-xs text-slate-500">
                    Near Nasib Tea House, Main Road, Badnapur (431202)
                  </p>
                </div>
                <a
                  href={siteContent.mapDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-800"
                >
                  <span>Directions</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
              <div className="min-h-80 flex-1 bg-slate-100">
                {safeMapEmbed ? (
                  <iframe
                    src={safeMapEmbed}
                    title="Khan MultiServices & CSC Center Location Map"
                    className="h-full min-h-80 w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                ) : (
                  <div className="flex h-full items-center justify-center p-8 text-sm text-slate-500">
                    Map preview unavailable. Use the Directions button above to open Google Maps.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
