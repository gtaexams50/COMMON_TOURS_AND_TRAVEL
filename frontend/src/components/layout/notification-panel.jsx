import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck } from 'lucide-react';
import { notificationApi } from '@/features/auth/api/auth.api';
import { NOTIFICATION_CATEGORY_LIST } from '@/config/notification-categories';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from '@/lib/date';

export function NotificationPanel() {
  const [activeCategory, setActiveCategory] = useState('ALL');
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ['notifications', activeCategory],
    queryFn: async () => {
      const params = activeCategory !== 'ALL' ? { type: activeCategory } : {};
      const response = await notificationApi.getAll(params);
      return response.data.data;
    },
  });

  const markAllMutation = useMutation({
    mutationFn: () => notificationApi.markAllAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const markReadMutation = useMutation({
    mutationFn: (id) => notificationApi.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const unreadCount = data?.unreadCount || 0;
  const notifications = data?.notifications || [];

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative rounded-full h-8 w-8 hover:bg-slate-200/50 dark:hover:bg-slate-800/50">
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-medium text-primary-foreground">
              {unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent side="right" align="end" sideOffset={8} className="w-[380px] p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div>
            <p className="text-sm font-semibold">Notifications</p>
            <p className="text-xs text-muted-foreground">{unreadCount} unread</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="h-8"
            onClick={() => markAllMutation.mutate()}
            disabled={unreadCount === 0 || markAllMutation.isPending}
          >
            <CheckCheck className="mr-1 h-4 w-4" />
            Mark all read
          </Button>
        </div>

        <div className="flex flex-wrap gap-1 border-b border-border p-2">
          <Badge
            variant={activeCategory === 'ALL' ? 'default' : 'outline'}
            className="cursor-pointer"
            onClick={() => setActiveCategory('ALL')}
          >
            All
          </Badge>
          {NOTIFICATION_CATEGORY_LIST.map((category) => (
            <Badge
              key={category.id}
              variant={activeCategory === category.id ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => setActiveCategory(category.id)}
            >
              {category.label}
            </Badge>
          ))}
        </div>

        <ScrollArea className="h-[320px]">
          <div className="space-y-1 p-2">
            {notifications.length === 0 ? (
              <p className="p-4 text-center text-sm text-muted-foreground">No notifications in this category.</p>
            ) : (
              notifications.map((notification) => (
                <button
                  key={notification.id}
                  type="button"
                  onClick={() => !notification.isRead && markReadMutation.mutate(notification.id)}
                  className={cn(
                    'w-full rounded-xl border border-transparent p-3 text-left transition-colors hover:bg-accent',
                    !notification.isRead && 'border-border bg-muted/40'
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium">{notification.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{notification.message}</p>
                    </div>
                    {!notification.isRead && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />}
                  </div>
                  <p className="mt-2 text-[11px] text-muted-foreground">
                    {notification.typeLabel} · {formatDistanceToNow(notification.createdAt)}
                  </p>
                </button>
              ))
            )}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
