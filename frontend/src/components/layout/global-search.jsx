import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { searchApi } from '@/features/auth/api/auth.api';
import { SEARCH_ENTITY_LABELS } from '@/config/search-entities';
import { Button } from '@/components/ui/button';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const down = (event) => {
      if (event.key === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  const { data, isFetching } = useQuery({
    queryKey: ['search', query],
    queryFn: async () => {
      const response = await searchApi.search(query);
      return response.data.data;
    },
    enabled: open && query.trim().length >= 2,
  });

  return (
    <>
      <Button
        variant="outline"
        className="relative hidden h-10 w-full max-w-sm justify-start rounded-xl text-muted-foreground md:flex"
        onClick={() => setOpen(true)}
      >
        <Search className="mr-2 h-4 w-4" />
        Search leads, packages...
        <kbd className="pointer-events-none absolute right-2 hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
          <span className="text-xs">⌘</span>K
        </kbd>
      </Button>

      <Button variant="outline" size="icon" className="rounded-xl md:hidden" onClick={() => setOpen(true)}>
        <Search className="h-4 w-4" />
      </Button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput
          placeholder="Search Enquiries or Packages..."
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          <CommandEmpty>
            {query.trim().length < 2
              ? 'Type at least 2 characters to search'
              : isFetching
                ? 'Searching...'
                : 'No results found'}
          </CommandEmpty>
          {data?.results?.map((group) => (
            <CommandGroup key={group.entity} heading={SEARCH_ENTITY_LABELS[group.entity] || group.label}>
              {group.items.length === 0 ? (
                <CommandItem disabled>No {group.label.toLowerCase()} found</CommandItem>
              ) : (
                group.items.map((item) => (
                  <CommandItem key={item.id}>{item.label || item.title}</CommandItem>
                ))
              )}
              <CommandSeparator />
            </CommandGroup>
          ))}
        </CommandList>
      </CommandDialog>
    </>
  );
}
