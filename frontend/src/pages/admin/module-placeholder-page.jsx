import { useLocation } from 'react-router-dom';
import { findAdminNavItem } from '@/config/admin-navigation';
import { PageHeader, PageShell } from '@/components/common/page-header';
import { EmptyState } from '@/components/common/empty-state';

export function AdminModulePlaceholderPage() {
  const location = useLocation();
  const navItem = findAdminNavItem(location.pathname);

  return (
    <PageShell>
      <PageHeader
        title={navItem?.label || 'Module'}
        description="This module is part of the travel platform foundation and will be implemented in upcoming phases."
      />
      <EmptyState
        title={`${navItem?.label || 'Module'} coming soon`}
        description="Trip remains the central entity. Payments, documents, and communication will attach to trips — not directly to customers."
      />
    </PageShell>
  );
}
