import { motion } from 'framer-motion';
import {
  Inbox,
  Users,
  Clock3,
  AlertTriangle,
  PartyPopper,
} from 'lucide-react';
import { PageHeader, PageShell } from '@/components/common/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useLeadQueue } from '@/features/lead/hooks/use-leads';
import { LeadQueueCard } from '@/features/lead/components/lead-queue-card';
import { CreateLeadDialog } from '@/features/lead/components/create-lead-dialog';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

export function LeadQueuePage() {
  const { data, isLoading } = useLeadQueue();

  const newLeads = data?.newLeads || [];
  const followUpsDue = data?.followUpsDue || [];
  const totalActionable = newLeads.length + followUpsDue.length;

  const today = new Date();
  const overdue = followUpsDue.filter(
    (l) => new Date(l.followUpDate) < new Date(today.setHours(0, 0, 0, 0))
  );

  return (
    <PageShell>
      <PageHeader
        title="Enquiry Queue"
        description="Today's actionable enquiries — new enquiries and follow-ups due."
        actions={<CreateLeadDialog />}
      />

      {/* Stats row */}
      {isLoading ? (
        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[72px] rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          <Card className="border-border/60">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400">
                <Users className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">New Enquiries</p>
                <p className="text-xl font-semibold">{newLeads.length}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/60">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                <Clock3 className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Follow-ups Due</p>
                <p className="text-xl font-semibold">{followUpsDue.length}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/60">
            <CardContent className="flex items-center gap-3 p-4">
              <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${overdue.length > 0 ? 'bg-red-500/15 text-red-600 dark:text-red-400' : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'}`}>
                {overdue.length > 0 ? <AlertTriangle className="h-4 w-4" /> : <Inbox className="h-4 w-4" />}
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Overdue</p>
                <p className="text-xl font-semibold">{overdue.length}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : totalActionable === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-20 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10">
              <PartyPopper className="h-8 w-8 text-emerald-600" />
            </div>
            <h3 className="text-lg font-medium">All caught up!</h3>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              No new enquiries or follow-ups due today. Create a new enquiry or check back later.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {/* New Leads section */}
          {newLeads.length > 0 && (
            <section>
              <div className="mb-3 flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-500/15 text-blue-600 dark:text-blue-400">
                  <Users className="h-3.5 w-3.5" />
                </div>
                <h2 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
                  New Enquiries ({newLeads.length})
                </h2>
              </div>
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="show"
                className="space-y-3"
              >
                {newLeads.map((lead) => (
                  <LeadQueueCard key={lead._id} lead={lead} />
                ))}
              </motion.div>
            </section>
          )}

          {/* Follow-ups Due section */}
          {followUpsDue.length > 0 && (
            <section>
              <div className="mb-3 flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
                  <Clock3 className="h-3.5 w-3.5" />
                </div>
                <h2 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
                  Follow-ups Due ({followUpsDue.length})
                </h2>
              </div>
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="show"
                className="space-y-3"
              >
                {followUpsDue.map((lead) => (
                  <LeadQueueCard key={lead._id} lead={lead} />
                ))}
              </motion.div>
            </section>
          )}
        </div>
      )}
    </PageShell>
  );
}
