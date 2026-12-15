"use client";

import { useState } from "react";
import { CheckIcon, ChevronsUpDownIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface CultivarComboboxProps {
  value: string;
  onChange: (value: string) => void;
  cultivars: string[];
  placeholder?: string;
  ariaInvalid?: boolean;
}

export function CultivarCombobox({
  value,
  onChange,
  cultivars,
  placeholder = "انتخاب یا افزودن نوع لیلیوم...",
  ariaInvalid = false,
}: CultivarComboboxProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const trimmedSearch = search.trim();
  const hasExactMatch = cultivars.some(
    (c) => c.toLowerCase() === trimmedSearch.toLowerCase()
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            aria-invalid={ariaInvalid}
            className="min-h-[44px] w-full justify-between px-3 font-normal"
          >
            <span className={value ? "text-foreground" : "text-muted-foreground"}>
              {value || placeholder}
            </span>
            <ChevronsUpDownIcon className="size-4 shrink-0 opacity-50" />
          </Button>
        }
      />
      <PopoverContent align="start" className="w-[--anchor-width] min-w-[260px] p-0">
        <Command shouldFilter>
          <CommandInput
            placeholder="جستجو یا نام رقم جدید..."
            value={search}
            onValueChange={setSearch}
            className="text-start"
          />
          <CommandList>
            <CommandEmpty className="p-2 text-center text-xs text-muted-foreground">
              رقمی یافت نشد.
            </CommandEmpty>
            <CommandGroup>
              {cultivars.map((item) => (
                <CommandItem
                  key={item}
                  value={item}
                  onSelect={() => {
                    onChange(item);
                    setSearch("");
                    setOpen(false);
                  }}
                  className="min-h-[40px] justify-between"
                >
                  <span>{item}</span>
                  {value === item && <CheckIcon className="size-4 text-primary" />}
                </CommandItem>
              ))}
              {trimmedSearch && !hasExactMatch && (
                <CommandItem
                  value={`__create_${trimmedSearch}`}
                  onSelect={() => {
                    onChange(trimmedSearch);
                    setSearch("");
                    setOpen(false);
                  }}
                  className="min-h-[40px] gap-2 font-medium text-primary"
                >
                  <PlusIcon className="size-4" />
                  <span>افزودن رقم «{trimmedSearch}»</span>
                </CommandItem>
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
