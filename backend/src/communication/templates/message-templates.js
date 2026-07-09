/**
 * Message templates for wa.me pre-filled text and email copy.
 * Users send WhatsApp messages manually — no Cloud API integration.
 */
export const messageTemplates = {
  leadAcknowledgement: {
    id: 'lead_acknowledgement',
    channel: 'whatsapp',
    body: 'Hello {{customerName}},\nThank you for contacting {{companyName}}.\nOur travel expert will contact you shortly.',
  },
  quotation: {
    id: 'quotation',
    channel: 'whatsapp',
    body: 'Hello {{customerName}},\nPlease find your customized quotation attached.\nIf you have any questions, feel free to contact us.',
  },
  advanceReminder: {
    id: 'advance_reminder',
    channel: 'whatsapp',
    body: 'Hello {{customerName}},\nTo confirm your booking, kindly complete the payment using the attached QR code.\nThank you.',
  },
  bookingConfirmation: {
    id: 'booking_confirmation',
    channel: 'whatsapp',
    body: 'Congratulations!\nYour booking has been confirmed.\nBooking ID: {{bookingId}}\nPlease find the confirmation attached.',
  },
  finalItinerary: {
    id: 'final_itinerary',
    channel: 'whatsapp',
    body: 'Hello {{customerName}},\nYour journey starts soon.\nPlease find your final itinerary attached.\nDriver details and hotel contacts are included.',
  },
  referral: {
    id: 'referral',
    channel: 'whatsapp',
    body: 'Thank you for travelling with us.\nYour referral code is {{referralCode}}\nShare it with your friends to earn rewards.',
  },
};

export const renderTemplate = (templateId, variables = {}) => {
  const template = Object.values(messageTemplates).find((t) => t.id === templateId);
  if (!template) return null;

  let body = template.body;
  Object.entries(variables).forEach(([key, value]) => {
    body = body.replace(new RegExp(`{{${key}}}`, 'g'), value ?? '');
  });
  return body;
};
