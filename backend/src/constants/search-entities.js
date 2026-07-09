export const SEARCH_ENTITIES = {
  LEAD: 'lead',
  CUSTOMER: 'customer',
  TRIP: 'trip',
  HOTEL: 'hotel',
  VENDOR: 'vendor',
  PAYMENT: 'payment',
  REFERRAL: 'referral',
  PACKAGE: 'package',
};

export const SEARCH_ENTITY_LIST = Object.values(SEARCH_ENTITIES);

export const SEARCH_ENTITY_LABELS = {
  [SEARCH_ENTITIES.LEAD]: 'Lead',
  [SEARCH_ENTITIES.CUSTOMER]: 'Customer',
  [SEARCH_ENTITIES.TRIP]: 'Trip',
  [SEARCH_ENTITIES.HOTEL]: 'Hotel',
  [SEARCH_ENTITIES.VENDOR]: 'Vendor',
  [SEARCH_ENTITIES.PAYMENT]: 'Payment',
  [SEARCH_ENTITIES.REFERRAL]: 'Referral',
  [SEARCH_ENTITIES.PACKAGE]: 'Package',
};
