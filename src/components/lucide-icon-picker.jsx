"use client";

import { useState, useMemo } from "react";
import { icons, Search, Ban } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ALL_ICON_NAMES = Object.keys(icons);

export function DynamicLucideIcon({ name, className = "h-3.5 w-3.5" }) {
  if (!name || name === "none") return null;
  const IconComp = icons[name];
  if (!IconComp) return null;
  return <IconComp className={className} />;
}

export function LucideIconPickerDialog({
  open,
  onOpenChange,
  value,
  onSelect,
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? ALL_ICON_NAMES.filter((name) => name.toLowerCase().includes(q))
      : ALL_ICON_NAMES;
    return list.slice(0, 120);
  }, [query]);

  const handlePick = (iconName) => {
    onSelect(iconName);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>Choose Lucide Icon</DialogTitle>
          <DialogDescription>
            Search across {ALL_ICON_NAMES.length.toLocaleString()} Lucide icons or remove the icon.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <Input
              placeholder="Search icons (e.g. arrow, rocket, star, check)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-8 pl-8 text-xs"
              autoFocus
            />
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => handlePick("none")}
            className="h-8 gap-1.5 text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
          >
            <Ban className="h-3.5 w-3.5" />
            <span>No Icon</span>
          </Button>
        </div>

        <div className="grid max-h-[320px] grid-cols-6 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-8">
          {filtered.map((name) => {
            const IconComp = icons[name];
            const isSelected = value === name;
            return (
              <button
                key={name}
                type="button"
                title={name}
                onClick={() => handlePick(name)}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 rounded-md border p-2 text-zinc-700 transition-colors hover:border-[#8CFF2F] hover:bg-[#8CFF2F]/15 hover:text-zinc-950",
                  isSelected
                    ? "border-[#8CFF2F] bg-[#8CFF2F]/25 text-zinc-950"
                    : "border-zinc-200 bg-white"
                )}
              >
                <IconComp className="h-4 w-4" />
              </button>
            );
          })}
          {filtered.length === 0 && (
            <div className="col-span-full py-8 text-center text-xs text-zinc-400">
              No icons found for &quot;{query}&quot;
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
