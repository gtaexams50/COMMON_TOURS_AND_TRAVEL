import { NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Plane } from 'lucide-react';
import { adminNavigation } from '@/config/admin-navigation';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { env } from '@/config/env';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { NotificationPanel } from './notification-panel';
import { ThemeToggle } from './theme-toggle';
import { UserMenu } from './user-menu';

export function AdminSidebar({ onNavigate }) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex h-full flex-col border-r border-sidebar-border bg-sidebar">
      <div className="flex flex-col gap-3 border-b border-sidebar-border px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Plane className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{env.appName}</p>
            <p className="text-xs text-muted-foreground">{user?.role === 'EMPLOYEE' ? 'Employee Portal' : 'Admin Portal'}</p>
          </div>
        </div>
        <div className="flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50 rounded-full p-1.5 px-3 border border-slate-100/50 dark:border-slate-800/50">
          <div className="flex items-center gap-1.5">
            <NotificationPanel />
            <ThemeToggle />
          </div>
          <UserMenu profilePath="/profile" />
        </div>
      </div>

      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-6">
          {adminNavigation.map((section) => {
            const visibleItems = section.items.filter(
              (item) => !item.roles || item.roles.includes(user?.role)
            );
            if (visibleItems.length === 0) return null;
            return (
              <div key={section.group}>
                {section.group !== 'Overview' && (
                  <p className="mb-2 px-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    {section.group}
                  </p>
                )}
                <div className="space-y-1">
                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    const isLogout = item.label === 'Logout';

                    if (isLogout) return null;

                    return (
                      <NavLink
                        key={item.href}
                        to={item.href}
                        onClick={onNavigate}
                        className={({ isActive }) =>
                          cn(
                            'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
                            isActive
                              ? 'bg-primary text-primary-foreground shadow-sm'
                              : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                          )
                        }
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>
      </ScrollArea>

      <div className="border-t border-sidebar-border p-3">
        <Button variant="ghost" className="w-full justify-start rounded-xl text-muted-foreground hover:text-foreground" onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </div>
    </div>
  );
}
