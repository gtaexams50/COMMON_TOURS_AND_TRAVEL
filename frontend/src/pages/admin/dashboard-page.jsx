import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  CalendarDays,
  CreditCard,
  Clock,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  RefreshCw,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHeader, PageShell } from '@/components/common/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLeadStats } from '@/features/lead/hooks/use-leads';
import { cn } from '@/lib/utils';

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
};

// Get ISO date string YYYY-MM-DD for default "from" (start of this month)
function startOfMonth() {
  const d = new Date();
  d.setDate(1);
  return d.toISOString().slice(0, 10);
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  // Only pass dates when both are filled
  const statsParams = useMemo(() => {
    const p = {};
    if (from) p.from = from;
    if (to) p.to = to;
    return p;
  }, [from, to]);

  const { data: stats, isLoading, refetch } = useLeadStats(statsParams);

  const kpis = [
    {
      id: 'total-trips',
      label: 'Total Trips',
      value: stats?.totalTrips ?? 0,
      icon: BarChart3,
      tone: 'from-indigo-500 to-indigo-600',
      iconBg: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900 dark:text-indigo-300',
      description: 'Confirmed, Ongoing & Closed trips',
      href: `/leads?status=Confirmed,Ongoing,Closed`,
      clickable: true,
    },
    {
      id: 'pending-trips',
      label: 'Pending Trips',
      value: stats?.pendingTrips ?? 0,
      icon: Clock,
      tone: 'from-amber-500 to-orange-500',
      iconBg: 'bg-amber-100 text-amber-600 dark:bg-amber-900 dark:text-amber-300',
      description: 'Confirmed & Ongoing trips',
      href: `/leads?status=Confirmed,Ongoing`,
      clickable: true,
    },
    {
      id: 'payment-pending',
      label: 'Payment Pending',
      value: stats?.paymentPendingCount ?? 0,
      icon: CreditCard,
      tone: 'from-rose-500 to-pink-600',
      iconBg: 'bg-rose-100 text-rose-600 dark:bg-rose-900 dark:text-rose-300',
      description: 'Package Price > totalAmountPaid',
      clickable: true,
      onClick: () => navigate('/leads?paymentPending=true'),
      urgent: true,
    },
  ];

  return (
    <PageShell>
      <PageHeader
        title="Dashboard"
        description="Trip operations overview for your travel business."
        actions={
          <Button variant="outline" size="sm" className="gap-2" onClick={() => refetch()}>
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
        }
      />

      {/* Date Range Filter */}
      <Card className="mb-8 border-border/60">
        <CardContent className="py-4">
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <CalendarDays className="h-4 w-4" />
              Filter by Date Range
            </div>
            <div className="flex flex-wrap items-end gap-3 ml-auto">
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">From</Label>
                <Input
                  type="date"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  className="w-44 h-8 text-sm"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">To</Label>
                <Input
                  type="date"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  className="w-44 h-8 text-sm"
                />
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-xs text-muted-foreground"
                onClick={() => { setFrom(''); setTo(''); }}
              >
                All time
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPI Cards */}
      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-36 rounded-2xl" />
          ))}
        </div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid gap-5 sm:grid-cols-3"
        >
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            const CardWrapper = kpi.onClick
              ? ({ children }) => (
                  <button className="w-full text-left" onClick={kpi.onClick}>
                    {children}
                  </button>
                )
              : ({ children }) => <div>{children}</div>;

            return (
              <motion.div key={kpi.id} variants={itemVariants}>
                <CardWrapper>
                  <Card
                    className={cn(
                      'group overflow-hidden border-border/60 transition-all hover:shadow-lg hover:border-border cursor-pointer',
                      kpi.urgent && kpi.value > 0 && 'border-rose-200 dark:border-rose-800'
                    )}
                  >
                    {/* Gradient top strip */}
                    <div className={`h-1 w-full bg-gradient-to-r ${kpi.tone}`} />

                    <CardContent className="p-5">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                            {kpi.label}
                          </p>
                          <div className={cn(
                            'text-4xl font-bold tracking-tight',
                            kpi.urgent && kpi.value > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-foreground'
                          )}>
                            {isLoading ? '—' : kpi.value}
                          </div>
                          <p className="text-xs text-muted-foreground">{kpi.description}</p>
                        </div>
                        <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', kpi.iconBg)}>
                          <Icon className="h-5 w-5" />
                        </div>
                      </div>

                      {/* View link */}
                      {kpi.href && (
                        <div className="mt-4 pt-3 border-t border-border/50">
                          <Link
                            to={kpi.href}
                            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
                          >
                            View all
                            <ArrowRight className="h-3 w-3" />
                          </Link>
                        </div>
                      )}
                      {kpi.onClick && !kpi.href && (
                        <div className="mt-4 pt-3 border-t border-border/50">
                          <span className="flex items-center gap-1 text-xs text-muted-foreground group-hover:text-primary transition-colors">
                            Click to see trips
                            <ArrowRight className="h-3 w-3" />
                          </span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </CardWrapper>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      {/* Summary strip below */}
      {!isLoading && stats && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-6 rounded-2xl border border-border/60 bg-muted/30 px-5 py-4 flex flex-wrap gap-6 items-center"
        >
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <TrendingUp className="h-4 w-4" />
            <span>
              {from || to ? (
                <>Period: <strong>{from || '—'}</strong> → <strong>{to || 'today'}</strong></>
              ) : (
                'Showing all-time stats'
              )}
            </span>
          </div>
          {stats.totalTrips > 0 && (
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <span>
                <strong>{stats.totalTrips - stats.pendingTrips}</strong> trips completed or closed
              </span>
            </div>
          )}
          <Button asChild size="sm" variant="outline" className="ml-auto gap-2">
            <Link to="/leads?status=Confirmed,Ongoing,Closed">
              Manage Confirmed Trips
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </motion.div>
      )}
    </PageShell>
  );
}
