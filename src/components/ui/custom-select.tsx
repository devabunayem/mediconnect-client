"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Plus } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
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
  /** Optional inline "Add custom" action at the bottom of the dropdown list */
  allowCustom?: boolean;
  customButtonLabel?: string;
  customPlaceholder?: string;
}

const emptySubscribe = () => () => {};
const useIsClient = () =>
  useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

interface MenuCoords {
  top?: number;
  bottom?: number;
  left: number;
  width: number;
  maxHeight: number;
  flipped: boolean;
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
  allowCustom = false,
  customButtonLabel = "Add custom",
  customPlaceholder = "Type custom value...",
}: CustomSelectProps) {
  const isClient = useIsClient();
  const [open, setOpen] = useState(false);
  const [addingCustom, setAddingCustom] = useState(false);
  const [customDraft, setCustomDraft] = useState("");
  const [coords, setCoords] = useState<MenuCoords | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const customInputRef = useRef<HTMLInputElement>(null);
  const uid = useId();

  const selected = options.find((opt) => opt.value === value);
  const displayLabel = selected
    ? selected.label
    : value && allowCustom
      ? value
      : placeholder;

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 10;
    const gap = 6;
    const preferredMax = 260;

    const spaceBelow = vh - rect.bottom - margin - gap;
    const spaceAbove = rect.top - margin - gap;
    const flipped = spaceBelow < 180 && spaceAbove > spaceBelow;

    const availableSpace = flipped ? spaceAbove : spaceBelow;
    const maxHeight = Math.max(120, Math.min(preferredMax, Math.floor(availableSpace)));

    const width = Math.min(Math.max(rect.width, 160), vw - margin * 2);
    let left = align === "right" ? rect.right - width : rect.left;
    left = Math.max(margin, Math.min(left, vw - width - margin));

    if (flipped) {
      setCoords({
        bottom: vh - rect.top + gap,
        left,
        width,
        maxHeight,
        flipped: true,
      });
    } else {
      setCoords({
        top: rect.bottom + gap,
        left,
        width,
        maxHeight,
        flipped: false,
      });
    }
  }, [align]);

  useEffect(() => {
    if (!open) {
      setAddingCustom(false);
      setCustomDraft("");
      return;
    }

    updatePosition();

    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (
        !rootRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onViewportChange = () => updatePosition();

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown, { passive: true });
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onViewportChange);
    window.addEventListener("scroll", onViewportChange, true);

    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onViewportChange);
      window.removeEventListener("scroll", onViewportChange, true);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (addingCustom) {
      requestAnimationFrame(() => customInputRef.current?.focus());
    }
  }, [addingCustom]);

  const commitCustomValue = () => {
    const cleaned = customDraft.trim();
    if (!cleaned) return;
    onChange(cleaned);
    setAddingCustom(false);
    setCustomDraft("");
    setOpen(false);
  };

  return (
    <div ref={rootRef} className={cn("relative w-full", className)}>
      <button
        ref={triggerRef}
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
            !selected && !(value && allowCustom) && "text-[#8A8B85]"
          )}
        >
          {displayLabel}
        </span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 shrink-0 text-[#7A7B75] transition-transform duration-200",
            open && "rotate-180 text-[#1256D8]"
          )}
        />
      </button>

      {isClient &&
        createPortal(
          <AnimatePresence>
            {open && coords && (
              <motion.div
                ref={menuRef}
                id={`${uid}-listbox`}
                role="listbox"
                data-lenis-prevent
                initial={{
                  opacity: 0,
                  y: coords.flipped ? 6 : -6,
                  scale: 0.98,
                }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{
                  opacity: 0,
                  y: coords.flipped ? 4 : -4,
                  scale: 0.98,
                }}
                transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  position: "fixed",
                  top: coords.top,
                  bottom: coords.bottom,
                  left: coords.left,
                  width: coords.width,
                  zIndex: 99999,
                }}
                className={cn(
                  "rounded-[16px] border border-[#E6E6E3] bg-[#F3F3F0]/95 p-1 shadow-[0_20px_48px_-14px_rgba(13,13,13,0.24)] backdrop-blur-xl",
                  "dark:border-slate-700 dark:bg-slate-900/95",
                  menuClassName
                )}
              >
                <div
                  data-lenis-prevent
                  style={{ maxHeight: coords.maxHeight }}
                  className="overflow-y-auto overscroll-contain touch-pan-y rounded-[12px] border border-[#E6E6E3] bg-white p-1 [scrollbar-width:thin] dark:border-slate-800 dark:bg-slate-950"
                >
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

                  {allowCustom && (
                    <div className="mt-1 border-t border-[#EFEFEB] pt-1 dark:border-slate-800">
                      {!addingCustom ? (
                        <button
                          type="button"
                          onClick={() => setAddingCustom(true)}
                          className="flex w-full items-center gap-1.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[#1256D8] transition hover:bg-[#EDF2FC]"
                        >
                          <Plus className="h-3.5 w-3.5 shrink-0" />
                          <span>{customButtonLabel}</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-1.5 p-1">
                          <input
                            ref={customInputRef}
                            type="text"
                            value={customDraft}
                            onChange={(e) => setCustomDraft(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                commitCustomValue();
                              }
                            }}
                            placeholder={customPlaceholder}
                            className="min-w-0 flex-1 rounded-lg border border-[#E6E6E3] bg-[#FAF9F7] px-2.5 py-1.5 text-xs text-[#0D0D0D] outline-none focus:border-[#1256D8] focus:bg-white"
                          />
                          <button
                            type="button"
                            onClick={commitCustomValue}
                            disabled={!customDraft.trim()}
                            className="shrink-0 rounded-lg bg-[#1256D8] px-2.5 py-1.5 text-[11px] font-medium text-white transition hover:bg-[#0D46B8] disabled:opacity-45"
                          >
                            Add
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}

export default CustomSelect;
