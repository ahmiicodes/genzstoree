import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export type SortOption = "featured" | "price-low" | "price-high" | "newest" | "name";

export interface PriceRange {
  id: string;
  label: string;
  min: number;
  max: number | null;
}

// Real price bands in PKR. These filter the grid (see ProductGrid) —
// the old jewellery "Category" checkboxes and "Material" filters were
// template leftovers with no state and no effect, so they are gone.
export const PRICE_RANGES: PriceRange[] = [
  { id: "under-1000", label: "Under Rs. 1,000", min: 0, max: 1000 },
  { id: "1000-3000", label: "Rs. 1,000 - Rs. 3,000", min: 1000, max: 3000 },
  { id: "3000-5000", label: "Rs. 3,000 - Rs. 5,000", min: 3000, max: 5000 },
  { id: "over-5000", label: "Over Rs. 5,000", min: 5000, max: null },
];

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
  { value: "newest", label: "Newest" },
  { value: "name", label: "Name A-Z" },
];

interface FilterSortBarProps {
  filtersOpen: boolean;
  setFiltersOpen: (open: boolean) => void;
  itemCount: number;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  priceRangeId: string | null;
  onPriceRangeChange: (rangeId: string | null) => void;
  onClearAll: () => void;
}

const FilterSortBar = ({
  filtersOpen,
  setFiltersOpen,
  itemCount,
  sortBy,
  onSortChange,
  priceRangeId,
  onPriceRangeChange,
  onClearAll,
}: FilterSortBarProps) => {
  const activeFilterCount = priceRangeId ? 1 : 0;

  return (
    <>
      <section className="w-full px-6 mb-8 border-b border-border pb-4">
        <div className="flex justify-between items-center">
          <p className="text-sm font-light text-muted-foreground">
            {itemCount} {itemCount === 1 ? "item" : "items"}
          </p>

          <div className="flex items-center gap-4">
            <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="font-light hover:bg-transparent"
                >
                  Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80 bg-background border-none shadow-none">
                <SheetHeader className="mb-6 border-b border-border pb-4">
                  <SheetTitle className="text-lg font-light">Filters</SheetTitle>
                </SheetHeader>

                <div className="space-y-8">
                  {/* Price Filter — applies immediately to the grid */}
                  <div>
                    <h3 className="text-sm font-light mb-4 text-foreground">Price</h3>
                    <div className="space-y-3">
                      {PRICE_RANGES.map((range) => (
                        <div key={range.id} className="flex items-center space-x-3">
                          <Checkbox
                            id={range.id}
                            checked={priceRangeId === range.id}
                            onCheckedChange={() =>
                              onPriceRangeChange(priceRangeId === range.id ? null : range.id)
                            }
                            className="border-border data-[state=checked]:bg-foreground data-[state=checked]:border-foreground"
                          />
                          <Label htmlFor={range.id} className="text-sm font-light text-foreground cursor-pointer">
                            {range.label}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator className="border-border" />

                  <div className="flex flex-col gap-2 pt-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={onClearAll}
                      className="w-full border-none hover:bg-transparent hover:underline font-light text-left justify-start"
                    >
                      Clear All
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>

            <Select value={sortBy} onValueChange={(v) => onSortChange(v as SortOption)}>
              <SelectTrigger className="w-auto border-none bg-transparent text-sm font-light shadow-none rounded-none pr-2" aria-label="Sort products">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="shadow-none border-none rounded-none bg-background">
                {SORT_OPTIONS.map((opt) => (
                  <SelectItem
                    key={opt.value}
                    value={opt.value}
                    className="hover:bg-transparent hover:underline data-[state=checked]:bg-transparent data-[state=checked]:underline pl-2 [&>span:first-child]:hidden"
                  >
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>
    </>
  );
};

export default FilterSortBar;
