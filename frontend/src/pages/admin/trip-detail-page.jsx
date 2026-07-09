import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, User, Phone, MapPin, Calendar, IndianRupee, Briefcase, Eye } from 'lucide-react';
import { PageShell } from '@/components/common/page-header';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useTripDetail, useAddTripNote } from '@/features/trip/hooks/use-trips';
import { TripOverview } from '@/features/trip/components/trip-overview';
import { TripRoute } from '@/features/trip/components/trip-route';
import { TripHotelsTab } from '@/features/trip/components/trip-hotels-tab';
import { TripCabTab } from '@/features/trip/components/trip-cab-tab';
import { TripPaymentsTab } from '@/features/trip/components/trip-payments-tab';
import { TripTimelineTab } from '@/features/trip/components/trip-timeline-tab';
import { InternalNotes } from '@/components/common/internal-notes';
import { pageVariants, pageTransition } from '@/lib/motion';

export function TripDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: trip, isLoading } = useTripDetail(id);
  const addNote = useAddTripNote();

  if (isLoading) {
    return (
      <PageShell>
        <div className="space-y-6">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-72" />
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <Skeleton className="h-48 rounded-xl" />
              <Skeleton className="h-64 rounded-xl" />
            </div>
            <div className="space-y-4">
              <Skeleton className="h-64 rounded-xl" />
            </div>
          </div>
        </div>
      </PageShell>
    );
  }

  if (!trip) {
    return (
      <PageShell>
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-lg font-medium">Trip not found</p>
          <Button asChild className="mt-4">
            <Link to="/trips">Back to Trips</Link>
          </Button>
        </div>
      </PageShell>
    );
  }

  const handleAddNote = async (text) => {
    await addNote.mutateAsync({ id: trip._id, text });
  };

  return (
    <PageShell>
      <motion.div
        variants={pageVariants}
        initial="initial"
        animate="animate"
        transition={pageTransition}
        className="space-y-6"
      >
        {/* Back and title */}
        <div>
          <Button
            variant="ghost"
            size="sm"
            className="mb-4 gap-1.5 text-muted-foreground"
            onClick={() => navigate('/trips')}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Trips
          </Button>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{trip.name}</h1>
                <Badge variant="outline">{trip.status}</Badge>
              </div>
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Briefcase className="h-4 w-4" />
                Trip ID: <strong>{trip.tripId}</strong> · Customer: <Link to={`/customers/${trip.customerId?._id}`} className="underline hover:text-primary">{trip.customerId?.name}</Link>
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button asChild variant="outline" size="sm" className="gap-1.5">
                <Link to={`/customers/${trip.customerId?._id}`}>
                  <User className="h-3.5 w-3.5" />
                  View Customer
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Tab contents grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="w-full justify-start overflow-x-auto flex-wrap h-auto p-1 gap-1">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="route">Route Stops</TabsTrigger>
                <TabsTrigger value="hotels">Hotels</TabsTrigger>
                <TabsTrigger value="cab">Cab Vendor</TabsTrigger>
                <TabsTrigger value="payments">Payments Ledger</TabsTrigger>
                <TabsTrigger value="timeline">Timeline</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="mt-4">
                <TripOverview trip={trip} />
              </TabsContent>

              <TabsContent value="route" className="mt-4">
                <TripRoute trip={trip} />
              </TabsContent>

              <TabsContent value="hotels" className="mt-4">
                <TripHotelsTab trip={trip} />
              </TabsContent>

              <TabsContent value="cab" className="mt-4">
                <TripCabTab trip={trip} />
              </TabsContent>

              <TabsContent value="payments" className="mt-4">
                <TripPaymentsTab trip={trip} />
              </TabsContent>

              <TabsContent value="timeline" className="mt-4">
                <TripTimelineTab timeline={trip.timeline} />
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Column: Internal Notes */}
          <div>
            <InternalNotes
              notes={trip.notes}
              onAddNote={handleAddNote}
              isLoading={addNote.isPending}
            />
          </div>
        </div>
      </motion.div>
    </PageShell>
  );
}
