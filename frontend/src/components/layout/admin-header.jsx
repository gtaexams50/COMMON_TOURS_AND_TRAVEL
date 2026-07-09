import { Menu } from 'lucide-react';
import { Breadcrumbs } from './breadcrumbs';
import { GlobalSearch } from './global-search';
import { NotificationPanel } from './notification-panel';
import { ThemeToggle } from './theme-toggle';
import { UserMenu } from './user-menu';
import { Button } from '@/components/ui/button';

export function AdminHeader({ onMenuClick }) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <Button variant="ghost" size="icon" className="rounded-xl lg:hidden" onClick={onMenuClick}>
        <Menu className="h-5 w-5" />
      </Button>

      <div className="hidden min-w-0 flex-1 lg:block">
        <Breadcrumbs portal="admin" />
      </div>

      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <GlobalSearch />
        <NotificationPanel />
        <ThemeToggle />
        <UserMenu profilePath="/profile" />
      </div>
    </header>
  );
}
