import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Calendar, Briefcase, Eye, IndianRupee } from 'lucide-react';
import { PageHeader, PageShell } from '@/components/common/page-header';
import { useTrips } from '@/features/trip/hooks/use-trips';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDistanceToNow } from '@/lib/date';

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.03 } },
};

const rowVariants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.2 } },
};

export function TripsPage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({ page: 1, search: '', status: '' });

  const { data, isLoading } = useTrips(filters);
  const trips = data?.trips || [];
  const pagination = data ? {
    page: data.page,
    totalPages: data.totalPages,
    total: data.total,
  } : null;

  const handleSearchChange = (e) => {
    setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }));
  };

  const handlePageChange = (page) => {
    setFilters((prev) => ({ ...prev, page }));
  };

  return (
    <PageShell>
      <PageHeader
        title="Trips"
        description="Every customized passenger journey is tracked here as the central operating ledger."
      />

      {/* Filters row */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search trip ID or title..."
            className="pl-9"
            value={filters.search || ''}
            onChange={handleSearchChange}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : trips.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <Briefcase className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium">No trips planned yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Create customer trips from individual customer detail pages.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {/* Desktop view */}
          <div className="hidden overflow-hidden rounded-xl border border-border lg:block">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/40 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-3">Trip</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Dates</th>
                  <th className="px-4 py-3">Budget Details</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="w-10 px-4 py-3" />
                </tr>
              </thead>
              <motion.tbody variants={containerVariants} initial="hidden" animate="show">
                {trips.map((trip) => (
                  <motion.tr
                    key={trip._id}
                    variants={rowVariants}
                    className="group cursor-pointer border-b border-border/50 transition-colors last:border-0 hover:bg-muted/30"
                    onClick={() => navigate(`/trips/${trip._id}`)}
                  >
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-sm">{trip.name}</p>
                        <p className="text-xs text-muted-foreground">{trip.tripId}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {trip.customerId ? (
                        <div>
                          <p className="text-sm font-medium">{trip.customerId.name}</p>
                          <p className="text-xs text-muted-foreground">{trip.customerId.phone}</p>
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4 shrink-0" />
                        {new Date(trip.travelDates.from).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <IndianRupee className="h-3.5 w-3.5" />
                        ₹{trip.totalPrice} (Paid: ₹{trip.totalPaid})
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline">{trip.status}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg opacity-0 group-hover:opacity-100">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </td>
                  </motion.tr>
                ))}
              </motion.tbody>
            </table>
          </div>

          {/* Mobile view */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="space-y-3 lg:hidden"
          >
            {trips.map((trip) => (
              <motion.div key={trip._id} variants={rowVariants}>
                <Card
                  className="cursor-pointer transition-all hover:shadow-md"
                  onClick={() => navigate(`/trips/${trip._id}`)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-medium text-sm">{trip.name}</p>
                        <p className="text-xs text-muted-foreground">{trip.tripId}</p>
                      </div>
                      <Badge variant="outline">{trip.status}</Badge>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                      <span>Customer: {trip.customerId?.name || '—'}</span>
                      <span>₹{trip.totalPrice} Price</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <p className="text-sm text-muted-foreground">
                Showing {trips.length} of {pagination.total} trips
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => onPageChange(pagination.page - 1)}
                >
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  {pagination.page} / {pagination.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => onPageChange(pagination.page + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </PageShell>
  );
}
