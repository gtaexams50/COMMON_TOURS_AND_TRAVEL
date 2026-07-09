import { motion } from 'framer-motion';
import {
  Calendar,
  CreditCard,
  PlusCircle,
  Clock,
  ArrowRight,
  ClipboardList,
  CheckCircle2,
  Car,
  Hotel,
} from 'lucide-react';
import { formatDistanceToNow } from '@/lib/date';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const iconMap = {
  TRIP_CREATED: PlusCircle,
  STATUS_CHANGED: ArrowRight,
  HOTELS_UPDATED: Hotel,
  CAB_UPDATED: Car,
  PAYMENT_RECEIVED: CreditCard,
  NOTE_ADDED: ClipboardList,
  TRIP_UPDATED: Calendar,
};

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.04 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, x: -12 },
  show: { opacity: 1, x: 0, transition: { duration: 0.2 } },
};

export function TripTimelineTab({ timeline = [] }) {
  const sortedTimeline = [...timeline].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  if (!sortedTimeline.length) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex items-center justify-center py-12 text-center">
          <div>
            <Clock className="mx-auto mb-2 h-8 w-8 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">No timeline events yet</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-base">
          <Clock className="h-4 w-4 text-muted-foreground" />
          Trip Activity Logs
        </CardTitle>
      </CardHeader>
      <CardContent>
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="relative space-y-0"
        >
          {/* Vertical line */}
          <div className="absolute bottom-0 left-[15px] top-0 w-px bg-border" />

          {sortedTimeline.map((entry, idx) => {
            const Icon = iconMap[entry.action] || ArrowRight;
            const isFirst = idx === 0;

            return (
              <motion.div
                key={entry._id || idx}
                variants={itemVariants}
                className="relative flex gap-4 pb-6 last:pb-0"
              >
                {/* Dot */}
                <div
                  className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 ${
                    isFirst
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border bg-background text-muted-foreground'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1 pt-0.5">
                  <div className="flex items-center gap-2">
                    <p className={`text-sm font-medium ${isFirst ? '' : 'text-muted-foreground'}`}>
                      {entry.action.replace('_', ' ')}
                    </p>
                  </div>
                  {entry.description && (
                    <p className="mt-0.5 text-sm text-muted-foreground">{entry.description}</p>
                  )}
                  <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{formatDistanceToNow(entry.createdAt)}</span>
                    {entry.performedBy?.name && (
                      <>
                        <span>·</span>
                        <span>{entry.performedBy.name}</span>
                      </>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </CardContent>
    </Card>
  );
}
