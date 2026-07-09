export const NOTIFICATION_CATEGORIES = {
  NEW_LEAD: {
    id: 'NEW_LEAD',
    label: 'New Lead',
    color: 'text-red-500',
  },
  FOLLOW_UP: {
    id: 'FOLLOW_UP',
    label: 'Follow-up',
    color: 'text-amber-500',
  },
  TRIP_TOMORROW: {
    id: 'TRIP_TOMORROW',
    label: 'Trip Tomorrow',
    color: 'text-blue-500',
  },
  VENDOR_PAYMENT_DUE: {
    id: 'VENDOR_PAYMENT_DUE',
    label: 'Vendor Payment Due',
    color: 'text-orange-500',
  },
  CUSTOMER_PAYMENT_DUE: {
    id: 'CUSTOMER_PAYMENT_DUE',
    label: 'Customer Payment Due',
    color: 'text-purple-500',
  },
  DOCUMENT_SENT: {
    id: 'DOCUMENT_SENT',
    label: 'Document Sent',
    color: 'text-emerald-500',
  },
  REFERRAL_USED: {
    id: 'REFERRAL_USED',
    label: 'Referral Used',
    color: 'text-pink-500',
  },
};

export const NOTIFICATION_CATEGORY_LIST = Object.values(NOTIFICATION_CATEGORIES);
