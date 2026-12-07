"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";

interface MobileCategoryFilterProps {
  activeCategory: string;
  children: ReactNode;
}

export default function MobileCategoryFilter({
  activeCategory,
  children,
}: MobileCategoryFilterProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section className="group mt-4 rounded-2xl border border-zinc-200 bg-white lg:hidden">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls="mobile-product-categories"
        onClick={() => setIsOpen((open) => !open)}
        className="flex min-h-12 w-full items-center justify-between gap-3 px-4 text-left text-sm font-semibold text-zinc-800"
      >
        <span className="flex min-w-0 items-center gap-2">
          <SlidersHorizontal
            className="h-4 w-4 shrink-0 text-brand-700"
            aria-hidden="true"
          />
          <span>Product Category</span>
          {activeCategory && (
            <span className="truncate rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium capitalize text-brand-800">
              {activeCategory.toLowerCase()}
            </span>
          )}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-zinc-500 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>
      {isOpen && (
        <div
          id="mobile-product-categories"
          onClick={() => setIsOpen(false)}
          className="max-h-72 overflow-y-auto border-t border-zinc-100 p-2"
        >
          {children}
        </div>
      )}
    </section>
  );
}
