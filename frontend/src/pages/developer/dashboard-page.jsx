import { PageHeader, PageShell } from '@/components/common/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function DeveloperDashboardPage() {
  return (
    <PageShell>
      <PageHeader
        title="Developer Dashboard"
        description="System configuration, admin accounts, backups, and integration settings."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[
          'Admin Accounts',
          'Website Settings',
          'Company Settings',
          'Communication Settings',
          'Payment Settings',
          'Database Backup',
        ].map((item) => (
          <Card key={item}>
            <CardHeader>
              <CardTitle className="text-base">{item}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Configure {item.toLowerCase()} from the sidebar. Developer portal is isolated from Admin CRM routes.
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </PageShell>
  );
}
