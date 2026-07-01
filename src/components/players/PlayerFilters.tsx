"use client";

import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PlayerFilters as Filters, Position } from "@/types";

interface PlayerFiltersProps {
  filters: Filters;
  clubs: string[];
  nationalities: string[];
  searchHistory: string[];
  onSearchChange: (value: string) => void;
  onSearchCommit: (value: string) => void;
  onClubChange: (value: string) => void;
  onPositionChange: (value: Filters["position"]) => void;
  onNationalityChange: (value: string) => void;
  onMinRatingChange: (value: number) => void;
  onMaxPriceChange: (value: number) => void;
  onSortChange: (value: Filters["sortBy"]) => void;
  onReset: () => void;
}

const POSITIONS: (Position | "ALL")[] = ["ALL", "GK", "DEF", "MID", "FWD"];

export function PlayerFilters({
  filters,
  clubs,
  nationalities,
  searchHistory,
  onSearchChange,
  onSearchCommit,
  onClubChange,
  onPositionChange,
  onNationalityChange,
  onMinRatingChange,
  onMaxPriceChange,
  onSortChange,
  onReset,
}: PlayerFiltersProps) {
  return (
    <div className="space-y-4 rounded-2xl border border-border bg-surface p-4">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
        <Input
          value={filters.search}
          onChange={(e) => onSearchChange(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onSearchCommit(filters.search)}
          onBlur={() => filters.search && onSearchCommit(filters.search)}
          placeholder="Search players by name..."
          className="pl-9"
        />
      </div>

      {searchHistory.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {searchHistory.map((term) => (
            <button key={term} onClick={() => onSearchChange(term)}>
              <Badge variant="outline" className="cursor-pointer hover:border-pitch">
                {term}
              </Badge>
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <FilterSelect label="Position" value={filters.position} onChange={onPositionChange} options={POSITIONS} />
        <FilterSelect label="Club" value={filters.club} onChange={onClubChange} options={["ALL", ...clubs]} />
        <FilterSelect
          label="Nationality"
          value={filters.nationality}
          onChange={onNationalityChange}
          options={["ALL", ...nationalities]}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 flex justify-between text-xs font-medium text-ink-muted">
            <span>Min rating</span>
            <span className="font-mono text-ink">{filters.minRating}</span>
          </label>
          <input
            type="range"
            min={0}
            max={95}
            value={filters.minRating}
            onChange={(e) => onMinRatingChange(Number(e.target.value))}
            className="w-full accent-pitch"
          />
        </div>
        <div>
          <label className="mb-1 flex justify-between text-xs font-medium text-ink-muted">
            <span>Max price</span>
            <span className="font-mono text-ink">£{filters.maxPrice}m</span>
          </label>
          <input
            type="range"
            min={0}
            max={200}
            step={5}
            value={filters.maxPrice}
            onChange={(e) => onMaxPriceChange(Number(e.target.value))}
            className="w-full accent-pitch"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink-muted">Sort by</label>
          <Select value={filters.sortBy} onValueChange={(v) => onSortChange(v as Filters["sortBy"])}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="rating-desc">Rating (high to low)</SelectItem>
              <SelectItem value="rating-asc">Rating (low to high)</SelectItem>
              <SelectItem value="price-desc">Price (high to low)</SelectItem>
              <SelectItem value="price-asc">Price (low to high)</SelectItem>
              <SelectItem value="name-asc">Name (A–Z)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Button variant="ghost" size="sm" onClick={onReset}>
        <X className="h-3.5 w-3.5" /> Reset filters
      </Button>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: never) => void;
  options: string[];
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-ink-muted">{label}</label>
      <Select value={value} onValueChange={onChange as (v: string) => void}>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt} value={opt}>
              {opt === "ALL" ? "All" : opt}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
