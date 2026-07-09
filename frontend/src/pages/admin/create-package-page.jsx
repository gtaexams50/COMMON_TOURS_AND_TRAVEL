import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PageShell } from '@/components/common/page-header';
import { Button } from '@/components/ui/button';
import { CreatePackageWizard } from '@/features/package/components/create-package-wizard';
import { useCreatePackage } from '@/features/package/hooks/use-packages';

export function CreatePackagePage() {
  const navigate = useNavigate();
  const createPackage = useCreatePackage();

  const handleSave = (data) => {
    createPackage.mutate(data, {
      onSuccess: () => navigate('/admin/packages'),
    });
  };

  return (
    <PageShell>
      <Button
        variant="ghost"
        size="sm"
        className="mb-4 gap-1.5 text-muted-foreground"
        onClick={() => navigate('/admin/packages')}
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Packages
      </Button>

      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Create New Package</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Use the wizard to build a complete tour package template step by step.
        </p>
      </div>

      <CreatePackageWizard
        onSave={handleSave}
        isSaving={createPackage.isPending}
      />
    </PageShell>
  );
}
