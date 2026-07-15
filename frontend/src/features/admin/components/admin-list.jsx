import { formatDistanceToNow } from '@/lib/date';
import { useAdmins, useToggleAdminStatus } from '../hooks/use-admins';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function AdminList() {
  const { data: admins, isLoading } = useAdmins();
  const toggleStatus = useToggleAdminStatus();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Admin Accounts</CardTitle>
        <CardDescription>Manage who can access the travel platform.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : !admins?.length ? (
          <p className="text-sm text-muted-foreground">No admin accounts yet. Create one above.</p>
        ) : (
          <div className="space-y-3">
            {admins.map((admin) => (
              <div
                key={admin.id}
                className="flex flex-col gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{admin.name}</p>
                    <Badge variant={admin.isActive ? 'success' : 'outline'}>
                      {admin.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{admin.email}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Created {formatDistanceToNow(admin.createdAt)}
                    {admin.lastLoginAt && ` · Last login ${formatDistanceToNow(admin.lastLoginAt)}`}
                  </p>
                </div>

                <Button
                  variant={admin.isActive ? 'outline' : 'default'}
                  size="sm"
                  disabled={toggleStatus.isPending}
                  onClick={() => toggleStatus.mutate({ id: admin.id, isActive: !admin.isActive })}
                >
                  {admin.isActive ? 'Deactivate' : 'Activate'}
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
