import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { findAdminNavItem } from '@/config/admin-navigation';
import { findDeveloperNavItem } from '@/config/developer-navigation';

export function Breadcrumbs({ portal = 'admin' }) {
  const location = useLocation();
  const item =
    portal === 'developer'
      ? findDeveloperNavItem(location.pathname)
      : findAdminNavItem(location.pathname);

  const homeHref = portal === 'developer' ? '/developer/dashboard' : '/dashboard';
  const homeLabel = portal === 'developer' ? 'Developer' : 'Dashboard';

  return (
    <nav className="flex items-center gap-2 text-sm text-muted-foreground">
      <Link to={homeHref} className="flex items-center gap-1 transition-colors hover:text-foreground">
        <Home className="h-4 w-4" />
        <span className="hidden sm:inline">{homeLabel}</span>
      </Link>
      {item && item.href !== homeHref && (
        <>
          <ChevronRight className="h-4 w-4" />
          <span className="font-medium text-foreground">{item.label}</span>
        </>
      )}
    </nav>
  );
}
