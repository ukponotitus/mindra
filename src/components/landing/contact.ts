// Mindra's WhatsApp Business contact for direct questions, onboarding and demos on the landing page.

export const WHATSAPP_DISPLAY = "+234 810 724 9563";
const WHATSAPP_DIGITS = "2348107249563";

export function whatsappUrl(message = "Hi Mindra, I'd like to learn more about Mindra.") {
  return `https://wa.me/${WHATSAPP_DIGITS}?text=${encodeURIComponent(message)}`;
}
