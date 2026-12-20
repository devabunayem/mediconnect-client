"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
}

export interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
  triggerClassName?: string;
  menuClassName?: string;
  align?: "left" | "right";
  size?: "sm" | "md";
  disabled?: boolean;
}

export function CustomSelect({
  value,
  onChange,
  options,
  placeholder = "Select...",
  ariaLabel,
  className,
  triggerClassName,
  menuClassName,
  align = "left",
  size = "md",
  disabled = false,
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const uid = useId();

  const selected = options.find((opt) => opt.value === value);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cn("relative w-full", className)}>
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${uid}-listbox` : undefined}
        aria-label={ariaLabel}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-xl border border-[#E6E6E3] bg-white text-left font-sans text-[#0D0D0D] outline-none transition duration-150",
          "hover:border-[#CBCBC6] focus-visible:border-[#1256D8] focus-visible:ring-4 focus-visible:ring-[#1256D8]/[0.08]",
          open && "border-[#1256D8] ring-4 ring-[#1256D8]/[0.08]",
          size === "sm"
            ? "px-2.5 py-1.5 text-xs"
            : "px-3 py-2 text-[13px]",
          disabled && "cursor-not-allowed opacity-55",
          "dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
          triggerClassName
        )}
      >
        <span
          className={cn(
            "min-w-0 flex-1 truncate",
            !selected && "text-[#8A8B85]"
          )}
        >
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 shrink-0 text-[#7A7B75] transition-transform duration-200",
            open && "rotate-180 text-[#1256D8]"
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={`${uid}-listbox`}
            role="listbox"
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "absolute z-50 mt-1.5 min-w-full rounded-[16px] border border-[#E6E6E3] bg-[#F3F3F0]/95 p-1 shadow-[0_18px_40px_-14px_rgba(13,13,13,0.18)] backdrop-blur-xl",
              align === "right" ? "right-0" : "left-0",
              "dark:border-slate-700 dark:bg-slate-900/95",
              menuClassName
            )}
          >
            <div className="max-h-60 overflow-y-auto rounded-[12px] border border-[#E6E6E3] bg-white p-1 [scrollbar-width:thin] dark:border-slate-800 dark:bg-slate-950">
              {options.map((opt) => {
                const active = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors",
                      active
                        ? "bg-[#EDF2FC] font-medium text-[#1256D8] dark:bg-blue-950/60 dark:text-blue-300"
                        : "text-[#0D0D0D] hover:bg-[#FAF9F7] dark:text-slate-200 dark:hover:bg-slate-900"
                    )}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate">{opt.label}</span>
                      {opt.description && (
                        <span className="block truncate text-[10.5px] font-normal text-[#61625E] dark:text-slate-400">
                          {opt.description}
                        </span>
                      )}
                    </span>
                    {active && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-[#1256D8]" />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default CustomSelect;
