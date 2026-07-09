import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAddTripPayment } from '../hooks/use-trips';
import { CreditCard, Plus, IndianRupee, Clock, ArrowRight, Loader2 } from 'lucide-react';
import { formatDistanceToNow } from '@/lib/date';

export function TripPaymentsTab({ trip }) {
  const addPayment = useAddTripPayment();
  const [open, setOpen] = useState(false);

  const { register, handleSubmit, reset, setValue, watch } = useForm({
    defaultValues: {
      amount: '',
      paymentMode: 'UPI',
      referenceNumber: '',
      notes: '',
    },
  });

  const paymentMode = watch('paymentMode');

  const onSubmit = (data) => {
    addPayment.mutate(
      {
        id: trip._id,
        payment: {
          amount: Number(data.amount),
          paymentMode: data.paymentMode,
          referenceNumber: data.referenceNumber,
          notes: data.notes,
        },
      },
      {
        onSuccess: () => {
          reset();
          setOpen(false);
        },
      }
    );
  };

  const totalPrice = trip.totalPrice || 0;
  const totalPaid = trip.totalPaid || 0;
  const balance = totalPrice - totalPaid;

  const paymentHistory = [...(trip.payments || [])].sort(
    (a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt)
  );

  return (
    <div className="space-y-6">
      {/* Balance Summary Header Card */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="bg-muted/10 border-border/60">
          <CardContent className="p-4">
            <span className="text-xs text-muted-foreground uppercase tracking-wider">Total Package Price</span>
            <div className="flex items-center gap-1 text-xl font-semibold mt-1">
              <IndianRupee className="h-4 w-4" />
              {totalPrice.toLocaleString('en-IN')}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-emerald-500/5 border-emerald-500/20">
          <CardContent className="p-4">
            <span className="text-xs text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Total Paid</span>
            <div className="flex items-center gap-1 text-xl font-semibold mt-1 text-emerald-600 dark:text-emerald-400">
              <IndianRupee className="h-4 w-4" />
              {totalPaid.toLocaleString('en-IN')}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-amber-500/5 border-amber-500/20">
          <CardContent className="p-4">
            <span className="text-xs text-amber-700 dark:text-amber-400 uppercase tracking-wider">Remaining Balance</span>
            <div className="flex items-center gap-1 text-xl font-semibold mt-1 text-amber-600 dark:text-amber-400">
              <IndianRupee className="h-4 w-4" />
              {balance.toLocaleString('en-IN')}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-4 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-muted-foreground" />
              Transaction Ledger
            </CardTitle>
            <CardDescription>Manually record customer payments. Outstanding balance updates automatically.</CardDescription>
          </div>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-1.5" disabled={balance <= 0}>
                <Plus className="h-4 w-4" />
                Record Payment
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Record Manual Payment</DialogTitle>
                <DialogDescription>
                  Enter manual payment details for transaction audits.
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount (₹) *</Label>
                  <Input
                    id="amount"
                    type="number"
                    min={1}
                    max={balance}
                    placeholder={`Max ₹${balance}`}
                    required
                    {...register('amount')}
                  />
                </div>

                <div className="grid gap-4 grid-cols-2">
                  <div className="space-y-2">
                    <Label>Payment Mode *</Label>
                    <Select value={paymentMode} onValueChange={(v) => setValue('paymentMode', v)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="UPI">UPI / GPay / PhonePe</SelectItem>
                        <SelectItem value="Bank Transfer">Bank NEFT/IMPS</SelectItem>
                        <SelectItem value="Cash">Cash Handover</SelectItem>
                        <SelectItem value="Card">Credit/Debit Card</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="ref">Reference Num</Label>
                    <Input id="ref" placeholder="Txn ID / Ref" {...register('referenceNumber')} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="payNotes">Internal Notes (optional)</Label>
                  <Textarea
                    id="payNotes"
                    placeholder="Received initial token advance..."
                    {...register('notes')}
                    className="min-h-[60px] resize-none"
                  />
                </div>

                <DialogFooter className="gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={addPayment.isPending}>
                    {addPayment.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Saving...
                      </>
                    ) : (
                      'Record Payment'
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {paymentHistory.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center border border-dashed rounded-xl">
              No payments recorded yet. Click "Record Payment" to post a transaction.
            </p>
          ) : (
            <div className="space-y-3">
              {paymentHistory.map((pmt, idx) => (
                <div
                  key={pmt._id || idx}
                  className="flex items-center justify-between p-3 border border-border/50 rounded-xl bg-muted/20"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-emerald-600 dark:text-emerald-400">
                        + ₹{pmt.amount.toLocaleString('en-IN')}
                      </span>
                      <span className="text-xs text-muted-foreground">({pmt.paymentMode})</span>
                    </div>
                    {pmt.referenceNumber && (
                      <p className="text-xs text-muted-foreground mt-0.5">Ref: {pmt.referenceNumber}</p>
                    )}
                    {pmt.notes && <p className="text-xs text-muted-foreground mt-0.5">{pmt.notes}</p>}
                  </div>

                  <div className="text-right">
                    <div className="flex items-center gap-1 justify-end text-xs text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" />
                      {formatDistanceToNow(pmt.date || pmt.createdAt)}
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-0.5">Recorded by {pmt.createdBy?.name || 'Staff'}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// DialogFooter stub fallback in case shadcn DialogFooter isn't directly exported in UI
function DialogFooter({ children, className }) {
  return (
    <div className={`flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 ${className}`}>
      {children}
    </div>
  );
}
