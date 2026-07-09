import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PageShell } from '@/components/common/page-header';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { CreatePackageWizard } from '@/features/package/components/create-package-wizard';
import { usePackageDetail, useUpdatePackage } from '@/features/package/hooks/use-packages';

export function EditPackagePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: pkg, isLoading } = usePackageDetail(id);
  const updatePackage = useUpdatePackage();

  const handleSave = (data) => {
    updatePackage.mutate(
      { id, data },
      { onSuccess: () => navigate('/admin/packages') }
    );
  };

  if (isLoading) {
    return (
      <PageShell>
        <Skeleton className="h-8 w-48 mb-4" />
        <Skeleton className="h-4 w-72 mb-6" />
        <Skeleton className="h-96 rounded-xl" />
      </PageShell>
    );
  }

  if (!pkg) {
    return (
      <PageShell>
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-lg font-medium">Package not found</p>
          <Button className="mt-4" onClick={() => navigate('/admin/packages')}>
            Back to Packages
          </Button>
        </div>
      </PageShell>
    );
  }

  // Convert mongoose document to form-friendly shape
  const initialData = {
    name: pkg.name || '',
    shortDescription: pkg.shortDescription || '',
    overview: pkg.overview || '',
    category: pkg.category || 'Family Tours',
    duration: {
      nights: pkg.duration?.nights ?? 1,
      days: pkg.duration?.days ?? 2,
    },
    startingLocation: pkg.startingLocation || '',
    endingLocation: pkg.endingLocation || '',
    highlights: pkg.highlights?.length ? pkg.highlights : [''],
    coverImage: pkg.coverImage || '',
    bannerImage: pkg.bannerImage || '',
    gallery: pkg.gallery || [],
    route: pkg.route?.length
      ? pkg.route.map((s) => ({ destinationName: s.destinationName, nights: s.nights }))
      : [{ destinationName: '', nights: 1 }],
    itinerary: pkg.itinerary?.length
      ? pkg.itinerary.map((d) => ({
          dayNumber: d.dayNumber,
          title: d.title,
          description: d.description,
          meals: d.meals || [],
          destination: d.destination || '',
          hotel: d.hotel || '',
          image: d.image || '',
          mapLink: d.mapLink || '',
          activities: d.activities?.length
            ? d.activities.map((a) => ({
                type: a.type,
                title: a.title,
                time: a.time || '',
                description: a.description || '',
                image: a.image || '',
              }))
            : [],
        }))
      : [{ dayNumber: 1, title: '', description: '', meals: ['Breakfast'] }],
    inclusions: pkg.inclusions?.length ? pkg.inclusions : [''],
    exclusions: pkg.exclusions?.length ? pkg.exclusions : [''],
    policies: {
      booking: pkg.policies?.booking || '',
      cancellation: pkg.policies?.cancellation || '',
      refund: pkg.policies?.refund || '',
      terms: pkg.policies?.terms || '',
      notes: pkg.policies?.notes || '',
    },
    status: pkg.status || 'DRAFT',
    isTopPackage: pkg.isTopPackage || false,
    dealDiscount: pkg.dealDiscount || '',
    faqs: [],
    hotels: pkg.hotels || [],
    vehicles: pkg.vehicles || [],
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
        <h1 className="text-2xl font-semibold tracking-tight">Edit Package</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Editing: <strong>{pkg.name}</strong>
        </p>
      </div>

      <CreatePackageWizard
        initialData={initialData}
        onSave={handleSave}
        isSaving={updatePackage.isPending}
      />
    </PageShell>
  );
}
