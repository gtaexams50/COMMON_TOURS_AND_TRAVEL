/**
 * Document template registry.
 * PDF generation will be implemented in the Document Generator module.
 */
export const documentTemplates = {
  quotation: {
    id: 'quotation',
    name: 'Quotation',
    description: 'Customized trip quotation for customer review',
  },
  confirmation: {
    id: 'confirmation',
    name: 'Booking Confirmation',
    description: 'Booking confirmation after advance payment',
  },
  receipt: {
    id: 'receipt',
    name: 'Payment Receipt',
    description: 'Receipt for verified payment entry',
  },
  invoice: {
    id: 'invoice',
    name: 'Final Invoice',
    description: 'Final invoice after full payment',
  },
  itinerary: {
    id: 'itinerary',
    name: 'Final Itinerary',
    description: 'Day-wise itinerary with hotel and driver details',
  },
};

export const getDocumentTemplate = (templateId) => documentTemplates[templateId] || null;

export const listDocumentTemplates = () => Object.values(documentTemplates);
