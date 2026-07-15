import { Menu } from 'lucide-react';
import { Breadcrumbs } from './breadcrumbs';
import { GlobalSearch } from './global-search';
import { NotificationPanel } from './notification-panel';
import { ThemeToggle } from './theme-toggle';
import { UserMenu } from './user-menu';
import { Button } from '@/components/ui/button';

export function AdminHeader({ onMenuClick }) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/80 lg:hidden">
      <Button variant="ghost" size="icon" className="rounded-xl" onClick={onMenuClick}>
        <Menu className="h-5 w-5" />
      </Button>

      <div className="min-w-0 flex-1">
        <Breadcrumbs portal="admin" />
      </div>
    </header>
  );
}
