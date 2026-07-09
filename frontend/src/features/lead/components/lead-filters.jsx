import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  LEAD_STATUS_LIST,
  LEAD_STATUS_CONFIG,
  LEAD_SOURCE_LIST,
  LEAD_SOURCE_LABELS,
  LEAD_PRIORITY_LIST,
  LEAD_PRIORITY_CONFIG,
} from '../constants';

export function LeadFilters({ filters, onFilterChange }) {
  const { status, source, priority, search } = filters;
  const hasFilters = status || source || priority || search;

  const updateFilter = (key, value) => {
    onFilterChange({ ...filters, [key]: value, page: 1 });
  };

  const clearFilters = () => {
    onFilterChange({ page: 1 });
  };

  return (
    <div className="space-y-4">
      {/* Status pills */}
      <div className="flex flex-wrap gap-2">
        <Badge
          variant={!status ? 'default' : 'outline'}
          className="cursor-pointer transition-all hover:shadow-sm"
          onClick={() => updateFilter('status', undefined)}
        >
          All
        </Badge>
        {LEAD_STATUS_LIST.map((s) => (
          <Badge
            key={s}
            variant={status === s ? 'default' : 'outline'}
            className="cursor-pointer transition-all hover:shadow-sm"
            onClick={() => updateFilter('status', status === s ? undefined : s)}
          >
            {LEAD_STATUS_CONFIG[s].label}
          </Badge>
        ))}
      </div>

      {/* Search + dropdowns row */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search name, phone, destination..."
            className="pl-9"
            value={search || ''}
            onChange={(e) => updateFilter('search', e.target.value || undefined)}
          />
        </div>

        <Select
          value={source || '__all__'}
          onValueChange={(v) => updateFilter('source', v === '__all__' ? undefined : v)}
        >
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Source" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">All Sources</SelectItem>
            {LEAD_SOURCE_LIST.map((s) => (
              <SelectItem key={s} value={s}>
                {LEAD_SOURCE_LABELS[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={priority || '__all__'}
          onValueChange={(v) => updateFilter('priority', v === '__all__' ? undefined : v)}
        >
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">All Priorities</SelectItem>
            {LEAD_PRIORITY_LIST.map((p) => (
              <SelectItem key={p} value={p}>
                {LEAD_PRIORITY_CONFIG[p].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1 text-muted-foreground">
            <X className="h-3.5 w-3.5" />
            Clear
          </Button>
        )}
      </div>
    </div>
  );
}
