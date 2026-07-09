import { useState } from 'react';
import { Loader2, UserCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { useConvertLead } from '../hooks/use-leads';

export function LeadConvertDialog({ leadId, leadName, leadPhone, trigger }) {
  const [open, setOpen] = useState(false);
  const convertLead = useConvertLead();

  const handleConvert = () => {
    convertLead.mutate(leadId, {
      onSuccess: () => setOpen(false),
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="default" className="gap-2">
            <UserCheck className="h-4 w-4" />
            Convert to Customer
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/15">
              <UserCheck className="h-5 w-5 text-emerald-600" />
            </div>
            Convert Lead
          </DialogTitle>
          <DialogDescription className="pt-2">
            This will convert <strong>{leadName}</strong> ({leadPhone}) into a customer.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-xl border border-border/60 bg-muted/30 p-4 text-sm">
          <p className="font-medium">What happens:</p>
          <ul className="mt-2 space-y-1.5 text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
              A new Customer record is created (or linked if phone matches)
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
              Lead status changes to <strong>Won</strong>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
              The conversion is logged in the timeline
            </li>
          </ul>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleConvert}
            disabled={convertLead.isPending}
            className="gap-1.5 bg-emerald-600 hover:bg-emerald-700"
          >
            {convertLead.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Converting...
              </>
            ) : (
              <>
                <UserCheck className="h-4 w-4" />
                Convert
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
