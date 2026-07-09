export const LEAD_STATUSES = {
  NEW: 'NEW',
  CONTACTED: 'CONTACTED',
  FOLLOW_UP: 'FOLLOW_UP',
  QUALIFIED: 'QUALIFIED',
  QUOTED: 'QUOTED',
  WON: 'WON',
  LOST: 'LOST',
};

export const LEAD_STATUS_LIST = Object.values(LEAD_STATUSES);

export const LEAD_STATUS_CONFIG = {
  [LEAD_STATUSES.NEW]: {
    label: 'New',
    color: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
    dotColor: 'bg-emerald-500',
  },
  [LEAD_STATUSES.CONTACTED]: {
    label: 'Contacted',
    color: 'bg-blue-500/15 text-blue-700 dark:text-blue-400',
    dotColor: 'bg-blue-500',
  },
  [LEAD_STATUSES.FOLLOW_UP]: {
    label: 'Follow Up',
    color: 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
    dotColor: 'bg-amber-500',
  },
  [LEAD_STATUSES.QUALIFIED]: {
    label: 'Qualified',
    color: 'bg-purple-500/15 text-purple-700 dark:text-purple-400',
    dotColor: 'bg-purple-500',
  },
  [LEAD_STATUSES.QUOTED]: {
    label: 'Quoted',
    color: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-400',
    dotColor: 'bg-indigo-500',
  },
  [LEAD_STATUSES.WON]: {
    label: 'Won',
    color: 'bg-green-500/15 text-green-700 dark:text-green-400',
    dotColor: 'bg-green-500',
  },
  [LEAD_STATUSES.LOST]: {
    label: 'Lost',
    color: 'bg-rose-500/15 text-rose-700 dark:text-rose-400',
    dotColor: 'bg-rose-500',
  },
};

export const LEAD_SOURCES = {
  WEBSITE: 'WEBSITE',
  WHATSAPP: 'WHATSAPP',
  PHONE: 'PHONE',
  REFERRAL: 'REFERRAL',
  WALK_IN: 'WALK_IN',
  SOCIAL_MEDIA: 'SOCIAL_MEDIA',
  OTHER: 'OTHER',
};

export const LEAD_SOURCE_LIST = Object.values(LEAD_SOURCES);

export const LEAD_SOURCE_LABELS = {
  [LEAD_SOURCES.WEBSITE]: 'Website',
  [LEAD_SOURCES.WHATSAPP]: 'WhatsApp',
  [LEAD_SOURCES.PHONE]: 'Phone',
  [LEAD_SOURCES.REFERRAL]: 'Referral',
  [LEAD_SOURCES.WALK_IN]: 'Walk-in',
  [LEAD_SOURCES.SOCIAL_MEDIA]: 'Social Media',
  [LEAD_SOURCES.OTHER]: 'Other',
};

export const LEAD_PRIORITIES = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  URGENT: 'URGENT',
};

export const LEAD_PRIORITY_LIST = Object.values(LEAD_PRIORITIES);

export const LEAD_PRIORITY_CONFIG = {
  [LEAD_PRIORITIES.LOW]: {
    label: 'Low',
    color: 'bg-slate-500/15 text-slate-600 dark:text-slate-400',
  },
  [LEAD_PRIORITIES.MEDIUM]: {
    label: 'Medium',
    color: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
  },
  [LEAD_PRIORITIES.HIGH]: {
    label: 'High',
    color: 'bg-orange-500/15 text-orange-600 dark:text-orange-400',
  },
  [LEAD_PRIORITIES.URGENT]: {
    label: 'Urgent',
    color: 'bg-red-500/15 text-red-600 dark:text-red-400',
  },
};

export const TIMELINE_ACTIONS = {
  LEAD_CREATED: { label: 'Lead Created', icon: 'Plus' },
  LEAD_UPDATED: { label: 'Updated', icon: 'Pencil' },
  STATUS_CHANGED: { label: 'Status Changed', icon: 'ArrowRight' },
  FOLLOW_UP_SET: { label: 'Follow-up Scheduled', icon: 'Calendar' },
  NOTE_ADDED: { label: 'Note Added', icon: 'StickyNote' },
  LEAD_CONVERTED: { label: 'Converted', icon: 'CheckCircle' },
};
