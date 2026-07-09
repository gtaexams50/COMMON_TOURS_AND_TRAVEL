import { cn } from '@/lib/utils';
import { LEAD_STATUS_CONFIG } from '../constants';

export function LeadStatusBadge({ status, className }) {
  const config = LEAD_STATUS_CONFIG[status];
  if (!config) return null;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-0.5 text-xs font-medium',
        config.color,
        className
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', config.dotColor)} />
      {config.label}
    </span>
  );
}
