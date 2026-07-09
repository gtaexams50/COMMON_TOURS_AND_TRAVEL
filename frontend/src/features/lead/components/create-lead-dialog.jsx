import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Plus } from 'lucide-react';
import { createLeadSchema } from '../schemas/lead.schema';
import { useCreateLead } from '../hooks/use-leads';
import { LEAD_SOURCE_LIST, LEAD_SOURCE_LABELS, LEAD_PRIORITY_LIST, LEAD_PRIORITY_CONFIG } from '../constants';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export function CreateLeadDialog({ trigger }) {
  const [open, setOpen] = useState(false);
  const createLead = useCreateLead();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(createLeadSchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      source: 'PHONE',
      destination: '',
      travelDateFrom: '',
      travelDateTo: '',
      numberOfAdults: 1,
      numberOfChildren: 0,
      budget: '',
      priority: 'MEDIUM',
    },
  });

  const onSubmit = (data) => {
    const payload = {
      name: data.name,
      phone: data.phone,
      source: data.source,
      priority: data.priority,
    };

    if (data.email) payload.email = data.email;
    if (data.destination) payload.destination = data.destination;
    if (data.budget) payload.budget = data.budget;
    if (data.numberOfAdults) payload.numberOfAdults = data.numberOfAdults;
    if (data.numberOfChildren !== undefined) payload.numberOfChildren = data.numberOfChildren;
    if (data.travelDateFrom || data.travelDateTo) {
      payload.travelDates = {};
      if (data.travelDateFrom) payload.travelDates.from = new Date(data.travelDateFrom).toISOString();
      if (data.travelDateTo) payload.travelDates.to = new Date(data.travelDateTo).toISOString();
    }

    createLead.mutate(payload, {
      onSuccess: () => {
        reset();
        setOpen(false);
      },
    });
  };

  const source = watch('source');
  const priority = watch('priority');

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            New Lead
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl">Create Lead</DialogTitle>
          <DialogDescription>
            Add a new lead to your pipeline. Required fields are marked.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-5">
          {/* Contact */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-muted-foreground">Contact Information</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="name">Name *</Label>
                <Input id="name" placeholder="Full name" {...register('name')} />
                {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone *</Label>
                <Input id="phone" type="tel" placeholder="+91 98765 43210" {...register('phone')} />
                {errors.phone && <p className="text-sm text-destructive">{errors.phone.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="email@example.com" {...register('email')} />
                {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
              </div>
            </div>
          </div>

          {/* Source & Priority */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-muted-foreground">Classification</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Source</Label>
                <Select value={source} onValueChange={(v) => setValue('source', v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select source" />
                  </SelectTrigger>
                  <SelectContent>
                    {LEAD_SOURCE_LIST.map((s) => (
                      <SelectItem key={s} value={s}>
                        {LEAD_SOURCE_LABELS[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Priority</Label>
                <Select value={priority} onValueChange={(v) => setValue('priority', v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    {LEAD_PRIORITY_LIST.map((p) => (
                      <SelectItem key={p} value={p}>
                        {LEAD_PRIORITY_CONFIG[p].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Travel details */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-muted-foreground">Travel Details</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="destination">Destination</Label>
                <Input id="destination" placeholder="e.g. Manali, Goa, Kerala" {...register('destination')} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="travelDateFrom">Travel From</Label>
                <Input id="travelDateFrom" type="date" {...register('travelDateFrom')} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="travelDateTo">Travel To</Label>
                <Input id="travelDateTo" type="date" {...register('travelDateTo')} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="numberOfAdults">Adults</Label>
                <Input id="numberOfAdults" type="number" min={1} max={50} {...register('numberOfAdults')} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="numberOfChildren">Children</Label>
                <Input id="numberOfChildren" type="number" min={0} max={50} {...register('numberOfChildren')} />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="budget">Budget</Label>
                <Input id="budget" placeholder="e.g. ₹50K-80K per person" {...register('budget')} />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createLead.isPending}>
              {createLead.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                'Create Lead'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
