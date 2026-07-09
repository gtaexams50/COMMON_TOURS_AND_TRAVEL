import { motion } from 'framer-motion';
import {
  Users,
  Clock3,
  TrendingUp,
  UserCheck,
  FileText,
  CheckCircle,
  XCircle,
  BarChart3,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { LEAD_STATUSES } from '../constants';

const statCards = [
  { key: 'totalLeads', label: 'Total Enquiries', icon: BarChart3, tone: 'text-slate-600 dark:text-slate-400' },
  { key: 'todayLeads', label: "Today's Enquiries", icon: Users, tone: 'text-blue-600 dark:text-blue-400' },
  { key: 'followUpsDueToday', label: 'Follow-ups Due', icon: Clock3, tone: 'text-amber-600 dark:text-amber-400' },
  { key: LEAD_STATUSES.NEW, label: 'New', icon: TrendingUp, tone: 'text-emerald-600 dark:text-emerald-400', fromStatus: true },
  { key: LEAD_STATUSES.CONTACTED, label: 'Contacted', icon: UserCheck, tone: 'text-blue-600 dark:text-blue-400', fromStatus: true },
  { key: LEAD_STATUSES.QUALIFIED, label: 'Qualified', icon: FileText, tone: 'text-purple-600 dark:text-purple-400', fromStatus: true },
  { key: LEAD_STATUSES.WON, label: 'Won', icon: CheckCircle, tone: 'text-green-600 dark:text-green-400', fromStatus: true },
  { key: LEAD_STATUSES.LOST, label: 'Lost', icon: XCircle, tone: 'text-rose-600 dark:text-rose-400', fromStatus: true },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.25 } },
};

export function LeadStatsCards({ stats, isLoading }) {
  if (isLoading) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-[88px] rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
    >
      {statCards.map((card) => {
        const Icon = card.icon;
        const value = card.fromStatus
          ? stats?.byStatus?.[card.key] || 0
          : stats?.[card.key] || 0;

        return (
          <motion.div key={card.key} variants={itemVariants}>
            <Card className="overflow-hidden border-border/60 transition-shadow hover:shadow-md">
              <CardContent className="flex items-center gap-4 p-4">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted ${card.tone}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm text-muted-foreground">{card.label}</p>
                  <p className="text-xl font-semibold tracking-tight">{value}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
