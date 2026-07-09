import { formatDistanceToNow } from '@/lib/date';
import { cn } from '@/lib/utils';

export function ActivityTimeline({ items = [], className }) {
  if (!items.length) {
    return (
      <div className={cn('rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground', className)}>
        No activity recorded yet.
      </div>
    );
  }

  return (
    <div className={cn('space-y-4', className)}>
      {items.map((item, index) => (
        <div key={item.id || index} className="relative flex gap-4 pl-6">
          <span className="absolute left-0 top-1.5 h-2.5 w-2.5 rounded-full bg-primary" />
          {index !== items.length - 1 && <span className="absolute left-[4px] top-4 h-full w-px bg-border" />}
          <div className="space-y-1">
            <p className="text-sm font-medium">{item.title}</p>
            {item.description && <p className="text-sm text-muted-foreground">{item.description}</p>}
            {item.createdAt && (
              <p className="text-xs text-muted-foreground">{formatDistanceToNow(item.createdAt)}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
