/**
 * Normalize a phone number for wa.me links (digits only, international format).
 * Example: +91 98765 43210 → 919876543210
 */
export function normalizeWhatsAppPhone(phone) {
  if (!phone) return '';
  return String(phone).replace(/\D/g, '');
}

/**
 * Build a WhatsApp click-to-chat URL.
 * Mobile opens the WhatsApp app; desktop opens WhatsApp Web.
 *
 * @param {string} phoneNumber - International phone number (with or without +)
 * @param {string} [message] - Optional pre-filled message (URL-encoded automatically)
 * @returns {string|null}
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
