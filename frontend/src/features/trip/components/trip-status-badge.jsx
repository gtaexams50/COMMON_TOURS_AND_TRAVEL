import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export const TRIP_STATUS_COLORS = {
  PLANNING: 'border-slate-400/40 bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  VENDOR_DISCUSSION: 'border-violet-400/40 bg-violet-100 text-violet-700 dark:bg-violet-900 dark:text-violet-300',
  QUOTE_READY: 'border-blue-400/40 bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
  WAITING_PAYMENT: 'border-amber-400/40 bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300',
  CONFIRMED: 'border-indigo-400/40 bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300',
  TRAVEL_STARTED: 'border-cyan-400/40 bg-cyan-100 text-cyan-700 dark:bg-cyan-900 dark:text-cyan-300',
  TRAVEL_COMPLETED: 'border-teal-400/40 bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-300',
  CLOSED: 'border-emerald-500/40 bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200',
  CANCELLED: 'border-red-400/40 bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
  ARCHIVED: 'border-gray-400/40 bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400',
};

export const TRIP_STATUS_LABELS = {
  PLANNING: 'Planning',
  VENDOR_DISCUSSION: 'Vendor Discussion',
  QUOTE_READY: 'Quote Ready',
  WAITING_PAYMENT: 'Waiting Payment',
  CONFIRMED: 'Confirmed',
  TRAVEL_STARTED: 'Travel Started',
  TRAVEL_COMPLETED: 'Travel Completed',
  CLOSED: '✓ Closed',
  CANCELLED: 'Cancelled',
  ARCHIVED: 'Archived',
};

export function TripStatusBadge({ status, className }) {
  return (
    <Badge
      variant="outline"
      className={cn(TRIP_STATUS_COLORS[status] || '', className)}
    >
      {TRIP_STATUS_LABELS[status] || status}
    </Badge>
  );
}
