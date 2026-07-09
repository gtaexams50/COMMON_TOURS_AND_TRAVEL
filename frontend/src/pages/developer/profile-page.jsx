import { PageHeader, PageShell } from '@/components/common/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { ROLE_LABELS } from '@/constants/roles';
import { Badge } from '@/components/ui/badge';

export function DeveloperProfilePage() {
  const { user } = useAuth();

  return (
    <PageShell>
      <PageHeader title="Profile" description="Your developer account details." />
      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>{user?.name}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Email</span>
            <span>{user?.email}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">Role</span>
            <Badge variant="developer">{ROLE_LABELS[user?.role]}</Badge>
          </div>
        </CardContent>
      </Card>
    </PageShell>
  );
}
