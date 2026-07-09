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
            <Store className="h-6 w-6 text-emerald-600" />
            Vendor Directories
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage Hotel partners, Cab Operators, and Activity providers to assign them during costing.
          </p>
        </div>
        <Button onClick={handleOpenAdd} className="gap-1.5 bg-emerald-600 hover:bg-emerald-700">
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
            return (
              <Card key={vendor.id} className="overflow-hidden hover:shadow-md transition-shadow duration-200 border-slate-100">
                <CardContent className="p-5 flex flex-col justify-between h-full space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <div className="flex items-center gap-1">
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-slate-400 hover:text-slate-900" onClick={() => handleOpenEdit(vendor)}>
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-rose-400 hover:text-rose-600" onClick={() => handleDelete(vendor.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <h3 className="font-semibold text-sm text-slate-800">{vendor.name}</h3>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Phone className="h-3.5 w-3.5 shrink-0" />
                        <span>{vendor.phone}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span>{vendor.location}</span>
                      </div>
                    </div>
                  </div>

                  {vendor.notes && (
                    <div className="border-t border-slate-50 pt-2.5">
                      <p className="text-[11px] text-muted-foreground italic line-clamp-2">{vendor.notes}</p>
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
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
