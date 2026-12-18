import React, { useEffect, useState, useMemo } from 'react';
import type { JibbitzCategory, JibbitzItem } from '@crocs/shared';
import { searchJibbitz } from '@crocs/shared';
import { SearchBar } from './SearchBar.js';
import { CategoryFilterDropdown } from './CategoryFilterDropdown.js';
import { CharmGrid } from './CharmGrid.js';

interface CatalogResponse {
  version: string;
  totalCount: number;
  categories: JibbitzCategory[];
  items: JibbitzItem[];
}

const BATCH_SIZE = 100;

interface JibbitzDiscoveryDrawerProps {
  onSelectCharm?: (charm: JibbitzItem) => void;
  selectedCharmId?: string;
}

export const JibbitzDiscoveryDrawer: React.FC<JibbitzDiscoveryDrawerProps> = ({
  onSelectCharm,
  selectedCharmId,
}) => {
  const [catalog, setCatalog] = useState<CatalogResponse | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeCharm, setActiveCharm] = useState<JibbitzItem | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(BATCH_SIZE);

  useEffect(() => {
    fetch('/catalog/jibbitz.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: CatalogResponse | null) => {
        if (data?.items) {
          setCatalog(data);
        }
      })
      .catch((err) => console.error('[JibbitzDrawer] Fetch error:', err));
  }, []);

  // Compute item counts per category
  const categoryCounts = useMemo(() => {
    if (!catalog?.items) return {};
    const counts: Record<string, number> = { all: catalog.items.length };
    for (const item of catalog.items) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, [catalog]);

  // Multi-select toggle handler for dropdown
  const handleToggleCategory = (cat: string) => {
    setVisibleCount(BATCH_SIZE);
    if (cat === 'all') {
      setSelectedCategories([]);
      return;
    }
    setSelectedCategories((prev) => {
      const active = prev.includes(cat);
      if (active) {
        return prev.filter((c) => c !== cat);
      }
      return [...prev.filter((c) => c !== 'all'), cat];
    });
  };

  const handleSearchChange = (nextQuery: string) => {
    if (nextQuery.trim().length === 0) {
      setVisibleCount(BATCH_SIZE);
    }
    setSearchQuery(nextQuery);
  };

  // Instant semantic hybrid search across multi-select categories
  const matchedItems = useMemo(() => {
    if (!catalog?.items) return [];
    return searchJibbitz(catalog.items, searchQuery, {
      categories: selectedCategories.length > 0 ? selectedCategories : undefined,
    });
  }, [catalog, searchQuery, selectedCategories]);

  const isSearching = searchQuery.trim().length > 0;
  const displayedItems = useMemo(
    () => (isSearching ? matchedItems : matchedItems.slice(0, visibleCount)),
    [isSearching, matchedItems, visibleCount]
  );
  const hasMore = !isSearching && displayedItems.length < matchedItems.length;

  const handleSelectCharm = (charm: JibbitzItem) => {
    setActiveCharm(charm);
    onSelectCharm?.(charm);
  };

  if (!catalog) {
    return (
      <div className="flex items-center justify-center p-6 text-xs text-emerald-400 animate-pulse font-medium">
        Loading Jibbitz charms catalog...
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-0 h-full w-full gap-2 overflow-hidden">
      {/* Top Filter Bar: Search + Category Dropdown Side-by-Side */}
      <div className="flex items-center gap-2 shrink-0">
        <SearchBar
          value={searchQuery}
          onChange={handleSearchChange}
          isSemanticActive={isSearching}
        />
        <CategoryFilterDropdown
          categories={catalog.categories}
          selectedCategories={selectedCategories}
          onToggleCategory={handleToggleCategory}
          categoryCounts={categoryCounts}
        />
      </div>

      {/* Charms Grid: loads in batches of 100 unless searching */}
      <CharmGrid
        key={`${searchQuery}-${selectedCategories.slice().sort().join(',')}`}
        items={displayedItems}
        totalCount={matchedItems.length}
        hasMore={hasMore}
        onLoadMore={() => setVisibleCount((prev) => prev + BATCH_SIZE)}
        selectedCharmId={activeCharm?.id ?? selectedCharmId}
        onSelectCharm={handleSelectCharm}
      />
    </div>
  );
};
