import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Search, Calendar, Users, Compass, DollarSign, Clock, Sparkles, Filter, ShieldAlert, Trash2 } from 'lucide-react';
import { PageShell } from '@/components/common/page-header';
import { useLeads, useCreateLead, useDeleteLead } from '@/features/lead/hooks/use-leads';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useForm } from 'react-hook-form';

export function LeadsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const statusParam = searchParams.get('status') || '';
  const paymentPendingParam = searchParams.get('paymentPending') || '';

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(statusParam || 'All');
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [leadToDelete, setLeadToDelete] = useState(null);

  // Sync state if URL statusParam changes
  useEffect(() => {
    if (statusParam) {
      setStatus(statusParam);
    } else {
      setStatus('All');
    }
  }, [statusParam]);

  const { data: leadsData, isLoading: leadsLoading } = useLeads({
    search: search || undefined,
    status: status !== 'All' ? status : undefined,
    paymentPending: paymentPendingParam === 'true' ? 'true' : undefined,
  });

  const deleteMutation = useDeleteLead();

  const handleOpenDelete = (lead) => {
    setLeadToDelete(lead);
    setDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!leadToDelete) return;
    deleteMutation.mutate(leadToDelete._id || leadToDelete.id, {
      onSuccess: () => {
        setDeleteOpen(false);
        setLeadToDelete(null);
      },
    });
  };



  const leads = leadsData?.leads || [];

  const createLead = useCreateLead();

  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      destination: '',
      numberOfAdults: 2,
      numberOfChildren: 0,
      numberOfDays: 3,
      budget: '',
      notes: '',
      referralNo: '',
    },
  });

  const handleOpenCreate = () => {
    reset();
    setCreateOpen(true);
  };

  const onSubmitLead = (data) => {
    const payload = {
      ...data,
      numberOfAdults: Number(data.numberOfAdults),
      numberOfChildren: Number(data.numberOfChildren),
      numberOfDays: Number(data.numberOfDays),
      budget: data.budget ? Number(data.budget) : undefined,
    };
    createLead.mutate(payload, {
      onSuccess: () => {
        setCreateOpen(false);
      },
    });
  };

  const getStatusColor = (lStatus) => {
    switch (lStatus) {
      case 'Pending':
        return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'Contacted':
        return 'bg-indigo-50 text-indigo-700 border-indigo-100';
      case 'Confirmed':
      case 'Confirmed Customer':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'Ongoing':
        return 'bg-purple-50 text-purple-700 border-purple-100';
      case 'Closed':
        return 'bg-teal-50 text-teal-700 border-teal-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-100';
    }
  };

  return (
    <PageShell>
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Sparkles className="h-5 text-blue-600 w-5" />
            Enquiries & Customers
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Browse active trip enquiries, configure dynamic itineraries, and log confirmed bookings.
          </p>
        </div>
        <Button onClick={handleOpenCreate} className="gap-1.5 bg-blue-600 hover:bg-blue-700 rounded-full px-5">
          <Plus className="h-4 w-4" /> Add Enquiry
        </Button>
      </div>



      {/* Filter Options */}
      <div className="bg-slate-50 border rounded-2xl p-5 flex flex-wrap items-end gap-4 mb-8">
        <div className="space-y-1.5 flex-1 min-w-[220px]">
          <Label className="text-xs text-muted-foreground uppercase font-semibold">Traveler Search</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Name, Destination, Phone..."
              className="pl-9 bg-white"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-1.5 min-w-[170px]">
          <Label className="text-xs text-muted-foreground uppercase font-semibold">Status</Label>
          <Select value={status} onValueChange={(val) => { setStatus(val); setSearchParams(val !== 'All' ? { status: val } : {}); }}>
            <SelectTrigger className="bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Statuses</SelectItem>
              <SelectItem value="Pending">Pending</SelectItem>
              <SelectItem value="Contacted">Contacted</SelectItem>
              <SelectItem value="Confirmed">Confirmed</SelectItem>
              <SelectItem value="Ongoing">Ongoing</SelectItem>
              <SelectItem value="Closed">Closed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button
          variant="outline"
          onClick={() => {
            setSearch('');
            setStatus('All');
            setSearchParams({});
          }}
          className="gap-1 rounded-xl"
        >
          Reset Filters
        </Button>
      </div>


      {/* Grid of Leads (Airbnb-Inspired Cards) */}
      {leadsLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-56 rounded-2xl w-full" />
          ))}
        </div>
      ) : leads.length === 0 ? (
        <Card className="border-dashed py-16 text-center">
          <CardContent className="flex flex-col items-center justify-center space-y-3">
            <Compass className="h-12 w-12 text-slate-300" />
            <p className="font-semibold text-slate-800 text-sm">No enquiry records found</p>
            <p className="text-xs text-muted-foreground">Adjust filters or create a manual entry enquiry to begin costing.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {leads.map((lead) => (
            <Card
              key={lead._id || lead.id}
              onClick={() => navigate(`/leads/${lead._id || lead.id}`)}
              className="overflow-hidden hover:shadow-lg hover:border-slate-300 transition-all duration-300 cursor-pointer rounded-2xl border-slate-100"
            >
              <CardContent className="p-5 flex flex-col justify-between h-full space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold transition-colors ${getStatusColor(lead.status)}`}>
                      {lead.status}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-blue-600 font-semibold bg-blue-50 px-2 py-0.5 rounded">
                        {lead.numberOfDays} Days
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full shrink-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenDelete(lead);
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-bold text-base text-slate-800 tracking-tight flex items-center justify-between gap-2">
                      <span>{lead.name}</span>
                      {lead.referralNo && (
                        <span className="text-[10px] text-indigo-700 bg-indigo-50 border border-indigo-100 px-1.5 py-0.5 rounded font-semibold shrink-0">
                          Ref: {lead.referralNo}
                        </span>
                      )}
                    </h3>
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-xs text-muted-foreground">{lead.phone}</p>
                      {lead.couponNo && (
                        <span className="text-[9px] text-amber-700 bg-amber-50 border border-amber-250 px-1.5 py-0.5 rounded font-bold shrink-0">
                          🎫 {lead.couponNo}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                    <Compass className="h-4 w-4 text-slate-400 shrink-0" />
                    <span>{lead.destination}</span>
                  </div>
                </div>

                <div className="border-t border-slate-50 pt-3 flex items-center justify-between text-[11px] text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-0.5">
                      <Users className="h-3.5 w-3.5" />
                      {lead.numberOfAdults}A / {lead.numberOfChildren}C
                    </span>
                  </div>
                  {lead.budget ? (
                    <span className="font-bold text-slate-800">Budget: ₹{lead.budget.toLocaleString()}</span>
                  ) : (
                    <span>No Budget Limit</span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create Lead Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-lg rounded-2xl p-6">
          <DialogHeader>
            <DialogTitle>Add Manual Enquiry</DialogTitle>
            <DialogDescription>Create a new vacation inquiry profile for planning dynamic itineraries.</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmitLead)} className="space-y-4 py-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="leadName">Customer Name *</Label>
                <Input id="leadName" placeholder="Full Name" required {...register('name')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="leadPhone">Mobile Number *</Label>
                <Input id="leadPhone" placeholder="Mobile" required {...register('phone')} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="leadEmail">Email (Optional)</Label>
                <Input id="leadEmail" type="email" placeholder="Email" {...register('email')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="leadDest">Destination *</Label>
                <Input id="leadDest" placeholder="e.g. Shimla, Kerala" required {...register('destination')} />
              </div>
            </div>

            <div className="grid gap-4 grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="leadAdults">Adults *</Label>
                <Input id="leadAdults" type="number" min={1} required {...register('numberOfAdults')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="leadChildren">Children</Label>
                <Input id="leadChildren" type="number" min={0} {...register('numberOfChildren')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="leadDays">Total Days *</Label>
                <Input id="leadDays" type="number" min={1} required {...register('numberOfDays')} />
              </div>
            </div>

            <div className="grid gap-4 grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="leadBudget">Budget (Optional)</Label>
                <Input id="leadBudget" type="number" placeholder="₹ Budget" {...register('budget')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="leadReferral">Referral Code</Label>
                <Input id="leadReferral" placeholder="Code" {...register('referralNo')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="leadCoupon">Coupon Code</Label>
                <Input id="leadCoupon" placeholder="VEDA-CONF-XXXX" {...register('appliedCoupon')} />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="leadNotes">Notes / Special Preferences</Label>
              <Input id="leadNotes" placeholder="Preferences notes..." {...register('notes')} />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">Create Enquiry</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="text-slate-850">Delete Enquiry?</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground pt-1.5">
              Are you sure you want to permanently delete the enquiry for{' '}
              <strong>{leadToDelete?.name}</strong>? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 gap-2">
            <Button variant="outline" size="sm" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleConfirmDelete}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}


