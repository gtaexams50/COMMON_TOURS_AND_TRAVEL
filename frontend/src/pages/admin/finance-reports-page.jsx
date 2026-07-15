import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart3, TrendingUp, Users, DollarSign, Search, Calendar, ArrowUpRight, ArrowDownRight,
  IndianRupee, Percent, MapPin, Phone, Mail, Filter, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { PageShell } from '@/components/common/page-header';
import { useFinanceReports } from '@/features/lead/hooks/use-leads';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const VIEW_MODES = {
  REVENUE: 'revenue',
  PROFIT: 'profit',
  CUSTOMERS: 'customers',
};

const PRESETS = [
  { label: 'This Month', getRange: () => {
    const now = new Date();
    return { from: new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0], to: now.toISOString().split('T')[0] };
  }},
  { label: 'Last 30 Days', getRange: () => {
    const now = new Date();
    const past = new Date(now);
    past.setDate(past.getDate() - 30);
    return { from: past.toISOString().split('T')[0], to: now.toISOString().split('T')[0] };
  }},
  { label: 'This Quarter', getRange: () => {
    const now = new Date();
    const qStart = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
    return { from: qStart.toISOString().split('T')[0], to: now.toISOString().split('T')[0] };
  }},
  { label: 'All Time', getRange: () => ({ from: '', to: '' }) },
];

export function FinanceReportsPage() {
  const navigate = useNavigate();
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [viewMode, setViewMode] = useState(VIEW_MODES.REVENUE);
  const [tableSearch, setTableSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const ITEMS_PER_PAGE = 15;

  useEffect(() => {
    setCurrentPage(1);
  }, [fromDate, toDate, viewMode, tableSearch]);

  const params = useMemo(() => {
    const p = {};
    if (fromDate) p.fromDate = fromDate;
    if (toDate) p.toDate = toDate;
    return p;
  }, [fromDate, toDate]);

  const { data, isLoading } = useFinanceReports(params);

  const records = useMemo(() => {
    if (!data?.records) return [];
    if (!tableSearch) return data.records;
    const q = tableSearch.toLowerCase();
    return data.records.filter((r) =>
      r.name?.toLowerCase().includes(q) ||
      r.destination?.toLowerCase().includes(q) ||
      r.phone?.includes(q) ||
      r.email?.toLowerCase().includes(q)
    );
  }, [data, tableSearch]);

  const totalPages = Math.max(1, Math.ceil(records.length / ITEMS_PER_PAGE));

  const displayedRecords = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return records.slice(start, start + ITEMS_PER_PAGE);
  }, [records, currentPage]);

  const handlePreset = (preset) => {
    const range = preset.getRange();
    setFromDate(range.from);
    setToDate(range.to);
  };

  const fmt = (num) => `₹${(num || 0).toLocaleString('en-IN')}`;
  const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

  return (
    <PageShell>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-blue-600" />
            Finance Reports
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track revenue, profit, and customer metrics across closed bookings.
          </p>
        </div>
      </div>

      {/* Date Range Toolbar */}
      <div className="bg-slate-50 border rounded-2xl p-5 flex flex-wrap items-end gap-4 mb-8">
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground uppercase font-semibold">From Date</Label>
          <Input
            type="date"
            className="bg-white w-[160px]"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground uppercase font-semibold">To Date</Label>
          <Input
            type="date"
            className="bg-white w-[160px]"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <Button
              key={preset.label}
              variant="outline"
              size="sm"
              onClick={() => handlePreset(preset)}
              className="rounded-full text-xs h-8"
            >
              {preset.label}
            </Button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <KPICard
          label="Total Revenue"
          value={isLoading ? null : fmt(data?.totalRevenue)}
          icon={IndianRupee}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
          loading={isLoading}
        />
        <KPICard
          label="Total Expenses"
          value={isLoading ? null : fmt(data?.totalExpenses)}
          icon={ArrowDownRight}
          iconBg="bg-rose-50"
          iconColor="text-rose-600"
          loading={isLoading}
        />
        <KPICard
          label="Net Profit"
          value={isLoading ? null : fmt(data?.totalProfit)}
          icon={TrendingUp}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
          subtitle={data?.totalRevenue > 0 ? `${Math.round(((data?.totalProfit || 0) / data.totalRevenue) * 100)}% margin` : ''}
          loading={isLoading}
        />
        <KPICard
          label="Total Customers"
          value={isLoading ? null : String(data?.totalCustomers || 0)}
          icon={Users}
          iconBg="bg-purple-50"
          iconColor="text-purple-600"
          loading={isLoading}
        />
      </div>

      {/* View Mode Tabs + Table Search */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
          {[
            { key: VIEW_MODES.REVENUE, label: 'Revenue', icon: DollarSign },
            { key: VIEW_MODES.PROFIT, label: 'Profit', icon: TrendingUp },
            { key: VIEW_MODES.CUSTOMERS, label: 'Customers', icon: Users },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setViewMode(tab.key)}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
                viewMode === tab.key
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <tab.icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-[260px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Search records..."
            className="pl-9 bg-white"
            value={tableSearch}
            onChange={(e) => setTableSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Data Table */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-xl" />
          ))}
        </div>
      ) : records.length === 0 ? (
        <Card className="border-dashed py-16 text-center">
          <CardContent className="flex flex-col items-center justify-center space-y-3">
            <BarChart3 className="h-12 w-12 text-slate-300" />
            <p className="font-semibold text-slate-800 text-sm">No records found</p>
            <p className="text-xs text-muted-foreground">Try adjusting your date range or search query.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-x-auto border rounded-2xl">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-slate-50/80">
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Date</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Customer</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Destination</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>

                {viewMode === VIEW_MODES.REVENUE && (
                  <>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Package Price</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Amount Paid</th>
                  </>
                )}

                {viewMode === VIEW_MODES.PROFIT && (
                  <>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Revenue</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Expenses</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Profit</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Margin</th>
                  </>
                )}

                {viewMode === VIEW_MODES.CUSTOMERS && (
                  <>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Phone</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Travel Dates</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayedRecords.map((record) => (
                <tr
                  key={record._id}
                  onClick={() => navigate(`/leads/${record._id}`)}
                  className="hover:bg-slate-50/60 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{fmtDate(record.createdAt)}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{record.name}</td>
                  <td className="px-4 py-3 text-slate-600">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-slate-400" />
                      {record.destination}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                      record.status === 'Confirmed' || record.status === 'Confirmed Customer'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                        : record.status === 'Ongoing'
                        ? 'bg-purple-50 text-purple-700 border-purple-100'
                        : record.status === 'Closed'
                        ? 'bg-teal-50 text-teal-700 border-teal-200'
                        : 'bg-slate-50 text-slate-700 border-slate-100'
                    }`}>
                      {record.status}
                    </span>
                  </td>

                  {viewMode === VIEW_MODES.REVENUE && (
                    <>
                      <td className="px-4 py-3 text-right font-medium text-slate-500">{fmt(record.packagePrice)}</td>
                      <td className="px-4 py-3 text-right font-semibold text-slate-800">{fmt(record.revenue)}</td>
                    </>
                  )}

                  {viewMode === VIEW_MODES.PROFIT && (
                    <>
                      <td className="px-4 py-3 text-right text-slate-600">{fmt(record.revenue)}</td>
                      <td className="px-4 py-3 text-right text-rose-600">{fmt(record.totalExpenses)}</td>
                      <td className={`px-4 py-3 text-right font-semibold ${record.profit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {fmt(record.profit)}
                      </td>
                      <td className={`px-4 py-3 text-right text-xs font-medium ${record.profitMargin >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {record.profitMargin}%
                      </td>
                    </>
                  )}

                  {viewMode === VIEW_MODES.CUSTOMERS && (
                    <>
                      <td className="px-4 py-3 text-slate-600">
                        <span className="flex items-center gap-1">
                          <Phone className="h-3 w-3 text-slate-400" />
                          {record.phone}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                        {record.travelDates?.from ? (
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3 text-slate-400" />
                            {fmtDate(record.travelDates.from)} — {fmtDate(record.travelDates.to)}
                          </span>
                        ) : '—'}
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>

            {/* Totals Row */}
            {viewMode !== VIEW_MODES.CUSTOMERS && records.length > 0 && (
              <tfoot>
                <tr className="bg-slate-50 border-t-2 border-slate-200 font-semibold">
                  <td colSpan={4} className="px-4 py-3 text-slate-700 uppercase text-xs tracking-wider">Totals</td>

                  {viewMode === VIEW_MODES.REVENUE && (
                    <td className="px-4 py-3 text-right text-slate-800">{fmt(data?.totalRevenue)}</td>
                  )}

                  {viewMode === VIEW_MODES.PROFIT && (
                    <>
                      <td className="px-4 py-3 text-right text-slate-700">{fmt(data?.totalRevenue)}</td>
                      <td className="px-4 py-3 text-right text-rose-600">{fmt(data?.totalExpenses)}</td>
                      <td className={`px-4 py-3 text-right ${(data?.totalProfit || 0) >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {fmt(data?.totalProfit)}
                      </td>
                      <td className={`px-4 py-3 text-right text-xs ${(data?.totalProfit || 0) >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {data?.totalRevenue > 0 ? `${Math.round(((data?.totalProfit || 0) / data.totalRevenue) * 100)}%` : '—'}
                      </td>
                    </>
                  )}
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      )}

      {/* Pagination Controls */}
      {!isLoading && records.length > 0 && (
        <div className="flex items-center justify-between mt-4 px-1">
          <div className="text-xs text-muted-foreground">
            Showing <span className="font-semibold text-slate-700">{Math.min(records.length, (currentPage - 1) * ITEMS_PER_PAGE + 1)}</span> to{' '}
            <span className="font-semibold text-slate-700">{Math.min(records.length, currentPage * ITEMS_PER_PAGE)}</span> of{' '}
            <span className="font-semibold text-slate-700">{records.length}</span> entries
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="h-8 text-xs flex items-center gap-1 px-3"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="h-8 text-xs flex items-center gap-1 px-3"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}
    </PageShell>
  );
}

/* ——————— Subcomponent ——————— */

function KPICard({ label, value, icon: Icon, iconBg, iconColor, subtitle, loading }) {
  return (
    <Card className="border-slate-100 shadow-sm hover:shadow-md transition-shadow">
      <CardContent className="p-5 flex items-start gap-4">
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconBg} shrink-0`}>
          <Icon className={`h-5 w-5 ${iconColor}`} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">{label}</p>
          {loading ? (
            <Skeleton className="h-7 w-24 mt-1" />
          ) : (
            <>
              <p className="text-2xl font-bold tracking-tight text-slate-800 mt-0.5">{value}</p>
              {subtitle && <p className="text-[10px] text-blue-600 font-medium mt-0.5">{subtitle}</p>}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
