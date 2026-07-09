/**
 * Normalize a phone number for wa.me links (digits only).
 */
export function normalizeWhatsAppPhone(phone) {
  if (!phone) return '';
  return String(phone).replace(/\D/g, '');
}

/**
 * Build a WhatsApp click-to-chat URL.
 * Opens WhatsApp app on mobile and WhatsApp Web on desktop.
 */
export function buildWhatsAppUrl(phoneNumber, message = '') {
  const phone = normalizeWhatsAppPhone(phoneNumber);
  if (!phone) return null;

  const url = new URL(`https://wa.me/${phone}`);

  if (message && String(message).trim()) {
    url.searchParams.set('text', String(message).trim());
  }

  return url.toString();
}

/**
 * Open WhatsApp in a new tab/window (or external app on mobile via wa.me).
 */
export function openWhatsApp(phoneNumber, message = '') {
  const url = buildWhatsAppUrl(phoneNumber, message);
  if (!url) return false;

  window.open(url, '_blank', 'noopener,noreferrer');
  return true;
}
