import { useState } from 'react';
import { Plus, Store, Phone, MapPin, Trash2, Edit2, Loader2, Sparkles, Building2, Car, Compass } from 'lucide-react';
import { PageShell } from '@/components/common/page-header';
import { useVendors, useCreateVendor, useDeleteVendor, useUpdateVendor } from '@/features/vendor/hooks/use-vendors';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useForm } from 'react-hook-form';
import { cn } from '@/lib/utils';

export function VendorsPage() {
  const [search, setSearch] = useState('');
  const [type, setType] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState(null);

  const { data, isLoading } = useVendors({
    search: search || undefined,
    type: type !== 'All' ? type : undefined,
  });

  const vendors = data?.vendors || [];

  const createVendor = useCreateVendor();
  const updateVendor = useUpdateVendor();
  const deleteVendor = useDeleteVendor();

  const { register, handleSubmit, reset, setValue } = useForm({
    defaultValues: {
      name: '',
      phone: '',
      location: '',
      type: 'HOTEL',
      notes: '',
    },
  });

  const handleOpenAdd = () => {
    setEditingVendor(null);
    reset({
      name: '',
      phone: '',
      location: '',
      type: 'HOTEL',
      notes: '',
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (vendor) => {
    setEditingVendor(vendor);
    reset({
      name: vendor.name,
      phone: vendor.phone,
      location: vendor.location,
      type: vendor.type,
      notes: vendor.notes || '',
    });
    setModalOpen(true);
  };

  const onSubmit = (data) => {
    if (editingVendor) {
      updateVendor.mutate(
        { id: editingVendor.id, data },
        {
          onSuccess: () => {
            setModalOpen(false);
          },
        }
      );
    } else {
      createVendor.mutate(data, {
        onSuccess: () => {
          setModalOpen(false);
        },
      });
    }
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this vendor?')) {
      deleteVendor.mutate(id);
    }
  };

  const getIcon = (vType) => {
    if (vType === 'HOTEL') return Building2;
    if (vType === 'CAB_OPERATOR') return Car;
    return Compass;
  };

  return (
    <PageShell>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Store className="h-6 w-6 text-blue-600" />
            Vendor Directories
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage Hotel partners, Cab Operators, and Activity providers to assign them during costing.
          </p>
        </div>
        <Button onClick={handleOpenAdd} className="gap-1.5 bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4" /> Add New Vendor
        </Button>
      </div>

      {/* Filter Row */}
      <div className="bg-slate-50 border rounded-xl p-4 flex flex-col sm:flex-row items-end gap-4 mb-6">
        <div className="space-y-1 flex-1 min-w-[200px]">
          <Label className="text-xs text-muted-foreground">Search by Vendor Name</Label>
          <Input
            placeholder="Type name or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="space-y-1 min-w-[160px]">
          <Label className="text-xs text-muted-foreground">Filter by Category</Label>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger className="bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Categories</SelectItem>
              <SelectItem value="HOTEL">Hotels</SelectItem>
              <SelectItem value="CAB_OPERATOR">Cab Operators</SelectItem>
              <SelectItem value="ACTIVITY_PROVIDER">Activity Providers</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Grid List */}
      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-40 rounded-xl" />
          ))}
        </div>
      ) : vendors.length === 0 ? (
        <Card className="border-dashed py-12 text-center">
          <CardContent className="flex flex-col items-center justify-center space-y-3">
            <Store className="h-10 w-10 text-muted-foreground" />
            <p className="font-semibold text-sm">No vendors registered yet</p>
            <p className="text-xs text-muted-foreground">Click Add New Vendor to start building your operator network.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {vendors.map((vendor) => {
            const Icon = getIcon(vendor.type);
            const theme = vendor.type === 'HOTEL' 
              ? { badge: 'Hotel Partner', badgeClass: 'bg-indigo-50/70 text-indigo-700 border-indigo-100/50', iconClass: 'bg-indigo-50 text-indigo-600 border border-indigo-100/50', borderHover: 'hover:border-indigo-200 hover:shadow-indigo-50/30' }
              : vendor.type === 'CAB_OPERATOR'
              ? { badge: 'Cab Operator', badgeClass: 'bg-emerald-50/70 text-emerald-700 border-emerald-100/50', iconClass: 'bg-emerald-50 text-emerald-600 border border-emerald-100/50', borderHover: 'hover:border-emerald-200 hover:shadow-emerald-50/30' }
              : { badge: 'Activity Provider', badgeClass: 'bg-purple-50/70 text-purple-700 border-purple-100/50', iconClass: 'bg-purple-50 text-purple-600 border border-purple-100/50', borderHover: 'hover:border-purple-200 hover:shadow-purple-50/30' };

            return (
              <Card key={vendor.id} className={cn("overflow-hidden group hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 border border-slate-100/80 bg-white", theme.borderHover)}>
                <CardContent className="p-5 flex flex-col justify-between h-full space-y-4">
                  <div className="space-y-3.5">
                    {/* Top row with Category Badge & Action buttons */}
                    <div className="flex items-center justify-between">
                      <span className={cn("px-2.5 py-0.5 rounded-full text-[10px] font-bold border tracking-wide uppercase", theme.badgeClass)}>
                        {theme.badge}
                      </span>
                      <div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity duration-200">
                        <Button size="icon" variant="ghost" className="h-7 w-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-50 border border-transparent hover:border-slate-100" onClick={() => handleOpenEdit(vendor)}>
                          <Edit2 className="h-3 w-3" />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-7 w-7 rounded-lg text-rose-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100" onClick={() => handleDelete(vendor.id)}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>

                    {/* Vendor Name and Info */}
                    <div className="flex gap-3">
                      <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all duration-300 group-hover:scale-105", theme.iconClass)}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="space-y-1 min-w-0">
                        <h3 className="font-bold text-sm text-slate-800 tracking-tight truncate group-hover:text-slate-900 transition-colors">{vendor.name}</h3>
                        <div className="flex flex-col gap-1">
                          <a href={`tel:${vendor.phone}`} className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-emerald-600 transition-colors w-fit font-medium">
                            <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <span>{vendor.phone}</span>
                          </a>
                          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <span className="truncate">{vendor.location}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Notes Footer Section */}
                  {vendor.notes && (
                    <div className="border-t border-slate-100/60 pt-3 mt-1 bg-slate-50/30 -mx-5 -mb-5 px-5 pb-4">
                      <p className="text-[11px] text-slate-500 font-medium leading-relaxed italic line-clamp-2">
                        "{vendor.notes}"
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add / Edit Dialog */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingVendor ? 'Edit Vendor Details' : 'Add New Vendor Partner'}</DialogTitle>
            <DialogDescription>Setup operator categories, telephone contacts, and locations.</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="vName">Vendor Name *</Label>
              <Input id="vName" placeholder="Name" required {...register('name')} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="vPhone">Phone number *</Label>
              <Input id="vPhone" placeholder="Mobile" required {...register('phone')} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="vLoc">Location *</Label>
              <Input id="vLoc" placeholder="e.g. Manali, Goa" required {...register('location')} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="vType">Category Type *</Label>
              <Select
                defaultValue="HOTEL"
                onValueChange={(val) => setValue('type', val)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="HOTEL">Hotel Partner</SelectItem>
                  <SelectItem value="CAB_OPERATOR">Cab Operator</SelectItem>
                  <SelectItem value="ACTIVITY_PROVIDER">Activity Provider</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="vNotes">Internal Notes (Optional)</Label>
              <Input id="vNotes" placeholder="e.g. 10% base pricing allowance discount codes..." {...register('notes')} />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
