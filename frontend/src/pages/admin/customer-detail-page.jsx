import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  Calendar,
  IndianRupee,
  Briefcase,
  UserPlus,
  Plus,
  StickyNote,
  User,
  ExternalLink,
} from 'lucide-react';
import { PageShell } from '@/components/common/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useCustomerDetail, useUpdateCustomer, useAddCustomerNote } from '@/features/customer/hooks/use-customers';
import { useCreateTrip } from '@/features/trip/hooks/use-trips';
import { InternalNotes } from '@/components/common/internal-notes';
import { formatDistanceToNow } from '@/lib/date';
import { pageVariants, pageTransition } from '@/lib/motion';

export function CustomerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: customer, isLoading } = useCustomerDetail(id);
  const updateCustomer = useUpdateCustomer();
  const addNote = useAddCustomerNote();
  const createTrip = useCreateTrip();

  const [tripDialogOpen, setTripDialogOpen] = useState(false);

  const { register: registerTrip, handleSubmit: handleTripSubmit } = useForm({
    defaultValues: {
      name: '',
      travelDateFrom: '',
      travelDateTo: '',
      numberOfAdults: 1,
      numberOfChildren: 0,
      totalPrice: 0,
    },
  });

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
              <Skeleton className="h-48 rounded-xl" />
            </div>
          </div>
        </div>
      </PageShell>
    );
  }

  if (!customer) {
    return (
      <PageShell>
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-lg font-medium">Customer not found</p>
          <Button asChild className="mt-4">
            <Link to="/customers">Back to Customers</Link>
          </Button>
        </div>
      </PageShell>
    );
  }

  const handleCreateTrip = (data) => {
    const payload = {
      customerId: customer._id,
      name: data.name,
      travelDates: {
        from: new Date(data.travelDateFrom).toISOString(),
        to: new Date(data.travelDateTo).toISOString(),
      },
      numberOfAdults: Number(data.numberOfAdults),
      numberOfChildren: Number(data.numberOfChildren),
      totalPrice: Number(data.totalPrice),
    };

    createTrip.mutate(payload, {
      onSuccess: (res) => {
        setTripDialogOpen(false);
        navigate(`/trips/${res.data.data.trip._id}`);
      },
    });
  };

  const handleAddNote = async (text) => {
    await addNote.mutateAsync({ id: customer._id, text });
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
        <div>
          <Button
            variant="ghost"
            size="sm"
            className="mb-4 gap-1.5 text-muted-foreground"
            onClick={() => navigate('/customers')}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Customers
          </Button>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{customer.name}</h1>
                <Badge variant={customer.status === 'ACTIVE' ? 'success' : 'outline'}>
                  {customer.status}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Customer profile · Active since {new Date(customer.createdAt).toLocaleDateString()}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Dialog open={tripDialogOpen} onOpenChange={setTripDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-1.5">
                    <Plus className="h-4 w-4" />
                    Plan New Trip
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Plan New Trip</DialogTitle>
                    <DialogDescription>
                      Initialize a customized route stops planning journey for {customer.name}.
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleTripSubmit(handleCreateTrip)} className="space-y-4 mt-2">
                    <div className="space-y-2">
                      <Label htmlFor="tripName">Trip Title *</Label>
                      <Input id="tripName" placeholder="e.g. Honeymoon in Manali" required {...registerTrip('name')} />
                    </div>

                    <div className="grid gap-4 grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="dateFrom">Departure Date *</Label>
                        <Input id="dateFrom" type="date" required {...registerTrip('travelDateFrom')} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="dateTo">Return Date *</Label>
                        <Input id="dateTo" type="date" required {...registerTrip('travelDateTo')} />
                      </div>
                    </div>

                    <div className="grid gap-4 grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="adults">Adults</Label>
                        <Input id="adults" type="number" min={1} {...registerTrip('numberOfAdults')} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="children">Children</Label>
                        <Input id="children" type="number" min={0} {...registerTrip('numberOfChildren')} />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="price">Quoted Selling Price (₹)</Label>
                      <Input id="price" type="number" min={0} {...registerTrip('totalPrice')} />
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <Button type="button" variant="outline" onClick={() => setTripDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={createTrip.isPending}>
                        Plan Trip
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>

        {/* Customer Content Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main profile section */}
          <div className="space-y-6 lg:col-span-2">
            {/* Contact Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Contact details</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <DetailRow icon={Phone} label="Phone Number" value={customer.phone} />
                <DetailRow icon={Mail} label="Email Address" value={customer.email || '—'} />
                <DetailRow icon={MapPin} label="Home Address" value={customer.address || '—'} />
              </CardContent>
            </Card>

            {/* Trips List */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-base flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-muted-foreground" />
                  Trips Ledger ({customer.trips?.length || 0})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {!customer.trips?.length ? (
                  <p className="text-sm text-muted-foreground py-6 text-center">
                    No trips planned yet for this customer.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {customer.trips.map((trip) => (
                      <div
                        key={trip._id}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between border border-border/60 rounded-xl p-4 gap-3 hover:shadow-sm transition-shadow"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm">{trip.name}</span>
                            <span className="text-xs text-muted-foreground">({trip.tripId})</span>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5" />
                              {new Date(trip.travelDates.from).toLocaleDateString()}
                            </span>
                            <span className="flex items-center gap-1">
                              <IndianRupee className="h-3.5 w-3.5" />
                              ₹{trip.totalPrice} (Paid: ₹{trip.totalPaid})
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <Badge variant="outline">{trip.status}</Badge>
                          <Button asChild variant="ghost" size="sm" className="h-8 gap-1">
                            <Link to={`/trips/${trip._id}`}>
                              Manage
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Link>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Internal Notes */}
          <div>
            <InternalNotes
              notes={customer.notes}
              onAddNote={handleAddNote}
              isLoading={addNote.isPending}
            />
          </div>
        </div>
      </motion.div>
    </PageShell>
  );
}

function DetailRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium">{value}</p>
      </div>
    </div>
  );
}
