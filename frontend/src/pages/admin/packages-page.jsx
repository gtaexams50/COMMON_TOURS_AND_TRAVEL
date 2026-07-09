import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Plus, MapPin, Copy, Calendar, Eye, Pencil, Trash2, Archive, Globe } from 'lucide-react';
import { PageHeader, PageShell } from '@/components/common/page-header';
import { usePackages, useDuplicatePackage, useArchivePackage, useDeletePackage } from '@/features/package/hooks/use-packages';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { MoreVertical } from 'lucide-react';

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.04 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.25 } },
};

export function PackagesPage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({ page: 1, search: '', category: '' });

  const { data, isLoading } = usePackages(filters);
  const duplicatePackage = useDuplicatePackage();
  const archivePackage = useArchivePackage();
  const deletePackage = useDeletePackage();

  const packages = data?.packages || [];
  const pagination = data ? {
    page: data.page,
    totalPages: data.totalPages,
    total: data.total,
  } : null;

  const handleSearchChange = (e) => {
    setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }));
  };

  const handleDuplicate = (id) => {
    duplicatePackage.mutate(id);
  };

  const handleArchive = (id) => {
    if (confirm('Archive this package template? This hides it from marketing pages.')) {
      archivePackage.mutate(id);
    }
  };

  const handleDelete = (id) => {
    if (confirm('Permanently delete this package template? This cannot be undone.')) {
      deletePackage.mutate(id);
    }
  };

  return (
    <PageShell>
      <PageHeader
        title="Packages"
        description="Design tour packages that function as templates for client trips."
        actions={
          <Button asChild className="gap-1.5">
            <Link to="/admin/packages/new">
              <Plus className="h-4 w-4" />
              New Package
            </Link>
          </Button>
        }
      />

      {/* Filters row */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search package name..."
            className="pl-9"
            value={filters.search || ''}
            onChange={handleSearchChange}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-xl" />
          ))}
        </div>
      ) : packages.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <Globe className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium">No packages found</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Click "New Package" above to launch the creation wizard.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {packages.map((pkg) => (
              <motion.div key={pkg._id} variants={cardVariants}>
                <Card className="overflow-hidden group flex flex-col h-full hover:shadow-md transition-shadow">
                  {/* Cover */}
                  <div className="h-40 bg-muted relative overflow-hidden shrink-0">
                    {pkg.coverImage ? (
                      <img
                        src={pkg.coverImage}
                        alt={pkg.name}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-muted-foreground">
                        <Globe className="h-8 w-8" />
                      </div>
                    )}
                    <span className="absolute left-3 top-3">
                      <Badge variant="secondary" className="bg-black/60 text-white backdrop-blur-sm border-0">
                        {pkg.category}
                      </Badge>
                    </span>
                    <span className="absolute right-3 top-3">
                      <Badge variant={pkg.status === 'PUBLISHED' ? 'success' : 'outline'} className={pkg.status === 'PUBLISHED' ? '' : 'bg-black/60 text-white border-0'}>
                        {pkg.status}
                      </Badge>
                    </span>
                  </div>

                  <CardContent className="p-4 flex-1 flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <h3 className="font-semibold text-sm line-clamp-1 group-hover:text-primary transition-colors">
                        {pkg.name}
                      </h3>
                      {pkg.shortDescription && (
                        <p className="text-xs text-muted-foreground line-clamp-2">{pkg.shortDescription}</p>
                      )}
                      <div className="flex items-center gap-1 text-xs text-muted-foreground pt-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {pkg.startingLocation} &rarr; {pkg.endingLocation}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-border/50 pt-3">
                      <span className="text-xs text-muted-foreground font-medium">
                        {pkg.duration?.nights || 0}N / {pkg.duration?.days || 1}D
                      </span>

                      <div className="flex items-center gap-1">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-7 w-7 rounded-lg">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-40">
                            <DropdownMenuItem onClick={() => navigate(`/admin/packages/${pkg._id}/edit`)}>
                              <Pencil className="mr-2 h-4 w-4" />
                              Edit Package
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDuplicate(pkg._id)}>
                              <Copy className="mr-2 h-4 w-4" />
                              Duplicate
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleArchive(pkg._id)} className="text-amber-600">
                              <Archive className="mr-2 h-4 w-4" />
                              Archive
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDelete(pkg._id)} className="text-destructive">
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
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
                Showing {packages.length} of {pagination.total} packages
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
