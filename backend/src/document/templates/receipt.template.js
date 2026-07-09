export const buildReceiptData = (paymentEntry) => ({
  template: 'receipt',
  paymentEntry,
  generatedAt: new Date().toISOString(),
});
