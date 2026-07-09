export const buildInvoiceData = (tripData, paymentEntries) => ({
  template: 'invoice',
  trip: tripData,
  paymentEntries,
  generatedAt: new Date().toISOString(),
});
