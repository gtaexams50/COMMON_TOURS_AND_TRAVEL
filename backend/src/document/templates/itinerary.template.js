export const buildItineraryData = (tripData) => ({
  template: 'itinerary',
  trip: tripData,
  generatedAt: new Date().toISOString(),
});
