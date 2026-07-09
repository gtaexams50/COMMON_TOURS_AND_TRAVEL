export const buildConfirmationData = (tripData) => ({
  template: 'confirmation',
  trip: tripData,
  generatedAt: new Date().toISOString(),
});
