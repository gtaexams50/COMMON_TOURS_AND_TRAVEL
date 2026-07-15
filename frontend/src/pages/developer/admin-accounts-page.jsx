import { PageHeader, PageShell } from '@/components/common/page-header';
import { CreateAdminForm } from '@/features/admin/components/create-admin-form';
import { AdminList } from '@/features/admin/components/admin-list';

export function AdminAccountsPage() {
  return (
    <PageShell>
      <PageHeader
        title="Admin Accounts"
        description="Create and manage Admin users for the travel platform. Developers cannot access Admin routes."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <CreateAdminForm />
        <AdminList />
      </div>
    </PageShell>
  );
}
