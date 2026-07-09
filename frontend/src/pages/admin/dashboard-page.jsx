import { motion } from 'framer-motion';
import {
  CalendarDays,
  ClipboardList,
  Clock3,
  CreditCard,
  FileText,
  MapPinned,
  Receipt,
  Users,
  Wallet,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader, PageShell } from '@/components/common/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { useLeadStats } from '@/features/lead/hooks/use-leads';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.25 } },
};

const secondaryKpis = [{ label: 'Revenue (MTD)', value: '₹0', icon: Receipt, tone: 'text-muted-foreground' }];

export function AdminDashboardPage() {
  const { data: stats, isLoading } = useLeadStats();

  const primaryKpis = [
    { label: "Today's Enquiries", value: isLoading ? '—' : String(stats?.todayLeads || 0), icon: Users, tone: 'text-blue-600 dark:text-blue-400', href: '/leads' },
    { label: 'Follow-ups Due', value: isLoading ? '—' : String(stats?.followUpsDueToday || 0), icon: Clock3, tone: 'text-amber-600 dark:text-amber-400', href: '/lead-queue' },
    { label: 'Trips Starting Today', value: '0', icon: MapPinned, tone: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'Trips This Week', value: '0', icon: CalendarDays, tone: 'text-indigo-600 dark:text-indigo-400' },
    { label: 'Pending Quotes', value: isLoading ? '—' : String(stats?.byStatus?.QUOTED || 0), icon: FileText, tone: 'text-violet-600 dark:text-violet-400', href: '/leads?status=QUOTED' },
    { label: 'Pending Customer Payments', value: '0', icon: CreditCard, tone: 'text-orange-600 dark:text-orange-400' },
    { label: 'Pending Vendor Payments', value: '0', icon: Wallet, tone: 'text-rose-600 dark:text-rose-400' },
    { label: 'Total Enquiries', value: isLoading ? '—' : String(stats?.totalLeads || 0), icon: ClipboardList, tone: 'text-cyan-600 dark:text-cyan-400', href: '/leads' },
  ];

  return (
    <PageShell>
      <PageHeader
        title="Dashboard"
        description="Operational overview for your travel business."
      />

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-[100px] rounded-xl" />
          ))}
        </div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {primaryKpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <motion.div key={kpi.label} variants={itemVariants}>
                <Card className="group overflow-hidden transition-all hover:shadow-md">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">{kpi.label}</CardTitle>
                    <div className={`flex h-9 w-9 items-center justify-center rounded-xl bg-muted ${kpi.tone}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-end justify-between">
                      <div className="text-2xl font-semibold tracking-tight">{kpi.value}</div>
                      {kpi.href && (
                        <Button asChild variant="ghost" size="sm" className="h-7 gap-1 px-2 text-xs opacity-0 transition-opacity group-hover:opacity-100">
                          <Link to={kpi.href}>
                            View
                            <ArrowRight className="h-3 w-3" />
                          </Link>
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Operational Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted-foreground">
              Charts will populate once trips and payments modules are connected.
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {secondaryKpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <Card key={kpi.label}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{kpi.label}</CardTitle>
                  <Icon className={`h-4 w-4 ${kpi.tone}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-semibold">{kpi.value}</div>
                </CardContent>
              </Card>
            );
          })}

          {/* Quick actions */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button asChild variant="outline" className="w-full justify-start gap-2">
                <Link to="/lead-queue">
                  <Clock3 className="h-4 w-4" />
                  Lead Queue
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start gap-2">
                <Link to="/leads">
                  <Users className="h-4 w-4" />
                  All Enquiries
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageShell>
  );
}
