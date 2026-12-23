import type { Language, ServiceItem } from '../types';

export const DEFAULT_WHATSAPP_NUMBER = '919960011736';

export function buildServiceWhatsAppMessage(service: Pick<ServiceItem, 'name' | 'whatsappMessage'>, lang: Language = 'en'): string {
  if (service.whatsappMessage && service.whatsappMessage.trim().length > 0) {
    return service.whatsappMessage.trim();
  }

  if (lang === 'mr') {
    return `नमस्कार खान मल्टीसर्व्हिसेस,\nमला "${service.name}" या सेवेबद्दल माहिती हवी आहे.\nकृपया आवश्यक कागदपत्रे, शुल्क आणि प्रक्रियेची माहिती द्या.`;
  }

  if (lang === 'hi') {
    return `नमस्ते खान मल्टीसर्विसेज,\nमुझे "${service.name}" सेवा के बारे में जानकारी चाहिए।\nकृपया आवश्यक दस्तावेज, शुल्क और प्रक्रिया साझा करें।`;
  }

  return `Hello Khan MultiServices,\nI want information about ${service.name}.\nPlease share the required documents, fees and process.`;
}

export function getWhatsAppUrl(message: string, phoneDigits = DEFAULT_WHATSAPP_NUMBER): string {
  const cleanDigits = phoneDigits.replace(/\D/g, '') || DEFAULT_WHATSAPP_NUMBER;
  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(message)}`;
}

export function getServiceWhatsAppUrl(
  service: Pick<ServiceItem, 'name' | 'whatsappMessage'>,
  lang: Language = 'en',
  phoneDigits = DEFAULT_WHATSAPP_NUMBER
): string {
  return getWhatsAppUrl(buildServiceWhatsAppMessage(service, lang), phoneDigits);
}

export function getGeneralWhatsAppUrl(lang: Language = 'en', phoneDigits = DEFAULT_WHATSAPP_NUMBER): string {
  const msg =
    lang === 'mr'
      ? 'नमस्कार खान मल्टीसर्व्हिसेस! मला तुमच्या सेवांबद्दल माहिती हवी आहे. कृपया मार्गदर्शन करा.'
      : lang === 'hi'
        ? 'नमस्ते खान मल्टीसर्विसेज! मुझे आपकी सेवाओं के बारे में जानकारी चाहिए। कृपया मार्गदर्शन करें।'
        : 'Hello Khan MultiServices,\nI have an enquiry regarding your digital & citizen services. Please guide me.';
  return getWhatsAppUrl(msg, phoneDigits);
}

export function getTelHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, '');
  return `tel:${cleaned}`;
}
