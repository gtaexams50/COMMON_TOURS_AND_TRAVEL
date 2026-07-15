import { useState } from 'react';
import {
  UserCog,
  Plus,
  Mail,
  User,
  Key,
  Power,
  PowerOff,
  Eye,
  EyeOff,
  Loader2,
  Shield,
} from 'lucide-react';
import { PageShell, PageHeader } from '@/components/common/page-header';
import {
  useEmployees,
  useCreateEmployee,
  useToggleEmployeeStatus,
  useUpdateEmployeePassword,
} from '@/features/employee/hooks/use-employees';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useForm } from 'react-hook-form';
import { cn } from '@/lib/utils';

function EmployeeCard({ employee, onToggleStatus, onChangePassword, isToggling, isUpdatingPassword }) {
  const [pwdOpen, setPwdOpen] = useState(false);
  const [newPwd, setNewPwd] = useState('');
  const [showPwd, setShowPwd] = useState(false);

  const handlePasswordSubmit = async () => {
    if (!newPwd || newPwd.length < 6) return;
    await onChangePassword(employee.id, newPwd);
    setNewPwd('');
    setPwdOpen(false);
  };

  const initials = employee.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <>
      <Card className="overflow-hidden border border-border/60 bg-card transition-all hover:shadow-md hover:border-border">
        <CardContent className="p-0">
          {/* Header strip */}
          <div
            className={cn(
              'h-1.5 w-full',
              employee.isActive
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                : 'bg-gradient-to-r from-gray-300 to-gray-400'
            )}
          />
          <div className="p-5 space-y-4">
            {/* Avatar + Info */}
            <div className="flex items-start gap-4">
              <div
                className={cn(
                  'flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white shadow-sm',
                  employee.isActive
                    ? 'bg-gradient-to-br from-indigo-500 to-purple-600'
                    : 'bg-gradient-to-br from-gray-400 to-gray-500'
                )}
              >
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold text-base leading-tight truncate">{employee.name}</h3>
                  <Badge
                    variant="outline"
                    className={cn(
                      'text-xs shrink-0',
                      employee.isActive
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : 'border-gray-400/40 bg-gray-100 text-gray-500 dark:bg-gray-800'
                    )}
                  >
                    {employee.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <div className="flex items-center gap-1.5 mt-1 text-sm text-muted-foreground">
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{employee.email}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Added {new Date(employee.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2 pt-1">
              <Button
                variant="outline"
                size="sm"
                className="w-full gap-1.5 text-xs"
                onClick={() => setPwdOpen(true)}
              >
                <Key className="h-3.5 w-3.5" />
                Change Password
              </Button>
              <Button
                variant="outline"
                size="sm"
                className={cn(
                  'w-full gap-1.5 text-xs',
                  employee.isActive
                    ? 'hover:border-red-500/50 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950'
                    : 'hover:border-emerald-500/50 hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-950'
                )}
                onClick={() => onToggleStatus(employee.id, !employee.isActive)}
                disabled={isToggling}
              >
                {isToggling ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : employee.isActive ? (
                  <PowerOff className="h-3.5 w-3.5" />
                ) : (
                  <Power className="h-3.5 w-3.5" />
                )}
                {employee.isActive ? 'Deactivate' : 'Activate'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Change Password Dialog */}
      <Dialog open={pwdOpen} onOpenChange={setPwdOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Key className="h-4 w-4 text-primary" />
              Change Password
            </DialogTitle>
            <DialogDescription>
              Set a new password for <span className="font-medium">{employee.name}</span>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <Label htmlFor="new-password">New Password</Label>
            <div className="relative">
              <Input
                id="new-password"
                type={showPwd ? 'text' : 'password'}
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                placeholder="Min. 6 characters"
                className="pr-10"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                onClick={() => setShowPwd((p) => !p)}
              >
                {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPwdOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handlePasswordSubmit}
              disabled={newPwd.length < 6 || isUpdatingPassword}
            >
              {isUpdatingPassword && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Update Password
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function AddEmployeeModal({ open, onOpenChange }) {
  const createEmployee = useCreateEmployee();
  const [showPwd, setShowPwd] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: { name: '', email: '', password: '' },
  });

  const onSubmit = async (data) => {
    await createEmployee.mutateAsync(data);
    reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserCog className="h-5 w-5 text-primary" />
            Add Employee
          </DialogTitle>
          <DialogDescription>
            Create a login account for a team member. They will only see operational features.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-1">
          {/* Name */}
          <div className="space-y-1.5">
            <Label htmlFor="emp-name" className="flex items-center gap-1.5">
              <User className="h-3.5 w-3.5" />
              Full Name
            </Label>
            <Input
              id="emp-name"
              placeholder="e.g. Rahul Sharma"
              {...register('name', { required: 'Name is required' })}
            />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <Label htmlFor="emp-email" className="flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5" />
              Email Address
            </Label>
            <Input
              id="emp-email"
              type="email"
              placeholder="employee@company.com"
              {...register('email', {
                required: 'Email is required',
                pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email' },
              })}
            />
            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <Label htmlFor="emp-password" className="flex items-center gap-1.5">
              <Key className="h-3.5 w-3.5" />
              Password
            </Label>
            <div className="relative">
              <Input
                id="emp-password"
                type={showPwd ? 'text' : 'password'}
                placeholder="Min. 6 characters"
                className="pr-10"
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 6, message: 'Min. 6 characters' },
                })}
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                onClick={() => setShowPwd((p) => !p)}
              >
                {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs text-destructive">{errors.password.message}</p>
            )}
          </div>

          {/* Info note */}
          <div className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2.5 text-xs text-blue-700 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-300 flex gap-2 items-start">
            <Shield className="h-3.5 w-3.5 mt-0.5 shrink-0" />
            <span>
              Employees can access Enquiries, Packages, and Vendors. They cannot manage Employees,
              Website UI settings, or Finance configurations.
            </span>
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset();
                onOpenChange(false);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createEmployee.isPending}>
              {createEmployee.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Employee
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function EmployeesPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const { data: employees = [], isLoading } = useEmployees();
  const toggleStatus = useToggleEmployeeStatus();
  const updatePassword = useUpdateEmployeePassword();

  const activeCount = employees.filter((e) => e.isActive).length;

  return (
    <div className="min-h-screen bg-background">
      <PageShell>
        <PageHeader
          title="Team Employees"
          description={`Manage your team members and their access. ${employees.length} employee${employees.length !== 1 ? 's' : ''} total, ${activeCount} active.`}
          actions={
            <Button onClick={() => setModalOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Employee
            </Button>
          }
        />

        {/* Stats bar */}
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3 max-w-md">
          <div className="rounded-xl border bg-card p-4 text-center">
            <p className="text-2xl font-bold text-foreground">{employees.length}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Total</p>
          </div>
          <div className="rounded-xl border bg-card p-4 text-center">
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{activeCount}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Active</p>
          </div>
          <div className="rounded-xl border bg-card p-4 text-center">
            <p className="text-2xl font-bold text-gray-500">{employees.length - activeCount}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Inactive</p>
          </div>
        </div>

        {/* Employee Cards */}
        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-48 rounded-xl" />
            ))}
          </div>
        ) : employees.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-muted">
              <UserCog className="h-9 w-9 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold">No employees yet</h3>
            <p className="mt-1 text-sm text-muted-foreground max-w-xs">
              Add your first team member to give them access to the dashboard.
            </p>
            <Button className="mt-5 gap-2" onClick={() => setModalOpen(true)}>
              <Plus className="h-4 w-4" />
              Add First Employee
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {employees.map((emp) => (
              <EmployeeCard
                key={emp.id}
                employee={emp}
                onToggleStatus={(id, isActive) => toggleStatus.mutate({ id, isActive })}
                onChangePassword={(id, password) => updatePassword.mutate({ id, password })}
                isToggling={toggleStatus.isPending}
                isUpdatingPassword={updatePassword.isPending}
              />
            ))}
          </div>
        )}
      </PageShell>

      <AddEmployeeModal open={modalOpen} onOpenChange={setModalOpen} />
    </div>
  );
}
