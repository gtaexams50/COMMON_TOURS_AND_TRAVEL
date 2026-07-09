import { cn } from '@/lib/utils';
import { LEAD_PRIORITY_CONFIG } from '../constants';

export function LeadPriorityBadge({ priority, className }) {
  const config = LEAD_PRIORITY_CONFIG[priority];
  if (!config) return null;

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-lg px-2 py-0.5 text-xs font-medium',
        config.color,
        className
      )}
    >
      {config.label}
    </span>
  );
}
