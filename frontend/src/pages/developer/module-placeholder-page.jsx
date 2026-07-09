import { useLocation } from 'react-router-dom';
import { findDeveloperNavItem } from '@/config/developer-navigation';
import { PageHeader, PageShell } from '@/components/common/page-header';
import { EmptyState } from '@/components/common/empty-state';

export function DeveloperModulePlaceholderPage() {
  const location = useLocation();
  const navItem = findDeveloperNavItem(location.pathname);

  return (
    <PageShell>
      <PageHeader
        title={navItem?.label || 'Module'}
        description="Developer-only system configuration. Admins cannot access this portal."
      />
      <EmptyState
        title={`${navItem?.label || 'Module'} coming soon`}
        description="This setting will be configurable here once the module is implemented."
      />
    </PageShell>
  );
}
