import { useState } from 'react';
import { Loader2, Calendar } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useAddFollowUp } from '../hooks/use-leads';

export function LeadFollowUpForm({ leadId, currentDate, currentNote }) {
  const [date, setDate] = useState(
    currentDate ? new Date(currentDate).toISOString().split('T')[0] : ''
  );
  const [note, setNote] = useState(currentNote || '');
  const addFollowUp = useAddFollowUp();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!date) return;

    addFollowUp.mutate({ id: leadId, date, note });
  };

  const isOverdue = currentDate && new Date(currentDate) < new Date(new Date().setHours(0, 0, 0, 0));

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-base">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          Follow-up
          {isOverdue && (
            <span className="rounded-md bg-destructive/15 px-1.5 py-0.5 text-xs font-medium text-destructive">
              Overdue
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {currentDate && (
          <div className={`mb-4 rounded-xl border p-3 ${isOverdue ? 'border-destructive/30 bg-destructive/5' : 'border-border/60 bg-muted/30'}`}>
            <p className="text-sm font-medium">
              Current: {new Date(currentDate).toLocaleDateString('en-IN', {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </p>
            {currentNote && (
              <p className="mt-1 text-sm text-muted-foreground">{currentNote}</p>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="followUpDate">{currentDate ? 'Reschedule to' : 'Follow-up Date'}</Label>
            <Input
              id="followUpDate"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="followUpNote">Note (optional)</Label>
            <Textarea
              id="followUpNote"
              placeholder="e.g. Call back about Manali package pricing"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="min-h-[60px] resize-none"
            />
          </div>
          <Button
            type="submit"
            size="sm"
            className="w-full gap-1.5"
            disabled={!date || addFollowUp.isPending}
          >
            {addFollowUp.isPending ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Scheduling...
              </>
            ) : (
              <>
                <Calendar className="h-3.5 w-3.5" />
                {currentDate ? 'Reschedule' : 'Schedule Follow-up'}
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
