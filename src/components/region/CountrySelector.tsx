// Country selector — the manual override for location-based digital
// pricing. Auto-detection runs on first visit; once the visitor picks a
// country here, their choice wins (persisted in localStorage).
// Prices follow the country: Pakistan -> PKR, India -> INR, UK -> GBP,
// USA -> USD, Gulf -> a separate lower USD tier, everywhere else -> USD.
// USDT is never shown as a price — it is a payment method only.
//
// Two renderings: the default full pill (country name + currency) and a
// `compact` icon-only trigger (Globe + tiny region code) used on digital
// product pages, where the region must read as a small icon, not a big
// selector. Both open the same country dropdown.

import { useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { COUNTRIES, regionForCountry, useRegion } from "@/lib/region";

function currencyHint(code: string): string {
  const region = regionForCountry(code);
  if (region === "PK") return "Rs.";
  if (region === "IN") return "₹";
  if (region === "UK") return "£";
  return "$";
}

const CountrySelector = ({ compact = false }: { compact?: boolean }) => {
  const { countryCode, country, region, setCountry } = useRegion();
  const [open, setOpen] = useState(false);

  // Tiny label for the compact icon: the region code — "UK" (not "GB")
  // and "Gulf" (not one Gulf state's code) so it reads as a region.
  const shortLabel =
    region === "GULF" ? "Gulf" : region === "UK" ? "UK" : countryCode;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {compact ? (
          <button
            type="button"
            aria-label={`Prices shown for ${country} — tap to change country`}
            title={`Prices shown for ${country} — tap to change`}
            className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-card px-2 py-1 text-[11px] font-bold text-foreground/80 hover:border-primary/50 hover:text-foreground transition-colors"
          >
            <Globe size={12} className="text-primary shrink-0" />
            {shortLabel}
          </button>
        ) : (
          <button
            type="button"
            aria-label="Choose your country — prices are shown in your local currency"
            className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-card px-2.5 py-1.5 text-xs font-semibold text-foreground/80 hover:border-primary/50 hover:text-foreground transition-colors"
          >
            <Globe size={14} className="text-primary shrink-0" />
            <span className="hidden sm:inline max-w-[110px] truncate">{country}</span>
            <span className="sm:hidden">{countryCode}</span>
            <span className="text-primary">{currencyHint(countryCode)}</span>
            <ChevronDown size={12} className="text-muted-foreground" />
          </button>
        )}
      </PopoverTrigger>
      <PopoverContent className="w-[280px] p-0" align="end">
        <Command>
          <CommandInput placeholder="Search your country…" />
          <CommandList className="max-h-[320px]">
            <CommandEmpty>No country found.</CommandEmpty>
            <CommandGroup heading="Prices are shown in your local currency">
              {COUNTRIES.map(([code, name]) => (
                <CommandItem
                  key={code}
                  value={`${name} ${code}`}
                  onSelect={() => {
                    setCountry(code);
                    setOpen(false);
                  }}
                  className="flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <Check
                      size={14}
                      className={code === countryCode ? "text-primary" : "text-transparent"}
                    />
                    {name}
                  </span>
                  <span className="text-xs font-bold text-primary">{currencyHint(code)}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default CountrySelector;
