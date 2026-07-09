export const buildQuotationData = (tripData) => ({
  template: 'quotation',
  trip: tripData,
  generatedAt: new Date().toISOString(),
});
