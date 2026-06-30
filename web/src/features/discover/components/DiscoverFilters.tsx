import { Filter } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface DiscoverFiltersProps {
  activeFilters: string[];
  onToggleFilter: (filter: string) => void;
}

const filterOptions = ['Nearby', 'Interests', 'New'];

export function DiscoverFilters({ activeFilters, onToggleFilter }: DiscoverFiltersProps) {
  return (
    <div className="flex gap-2 flex-wrap">
      {filterOptions.map((filter) => (
        <Badge
          key={filter}
          variant={activeFilters.includes(filter) ? 'default' : 'outline'}
          className="cursor-pointer"
          onClick={() => onToggleFilter(filter)}
        >
          <Filter className="h-3 w-3 mr-1" />
          {filter}
        </Badge>
      ))}
    </div>
  );
}
