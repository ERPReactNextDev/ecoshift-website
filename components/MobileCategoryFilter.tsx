"use client";

import { useEffect, useState, type ReactNode } from "react";
import { SlidersHorizontal, X } from "lucide-react";

interface MobileCategoryFilterProps {
  activeCategory: string;
  children: ReactNode;
}

export default function MobileCategoryFilter({
  activeCategory,
  children,
}: MobileCategoryFilterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrollTopVisible, setIsScrollTopVisible] = useState(false)

  useEffect(() => {
    const updateScrollTopVisibility = () => setIsScrollTopVisible(window.scrollY > 400)
    updateScrollTopVisibility()
    window.addEventListener("scroll", updateScrollTopVisibility, { passive: true })
    return () => window.removeEventListener("scroll", updateScrollTopVisibility)
  }, [])

  useEffect(() => {
    if (!isOpen) return

    const previousOverflow = document.body.style.overflow
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false)
    }

    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [isOpen])

  return (
    <section className="lg:hidden">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls="mobile-product-categories"
        onClick={() => setIsOpen((open) => !open)}
        className={`fixed bottom-6 ${isScrollTopVisible ? "right-20" : "right-6"} z-40 inline-flex min-h-12 max-w-[calc(100vw-7rem)] items-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-semibold text-white shadow-xl transition-[right,color,background-color] hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2`}
      >
        <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
        <span className="min-w-0 truncate">
          {activeCategory || "Categories"}
        </span>
      </button>
      {isOpen && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40 bg-black/40"
            aria-label="Close product category filters"
            onClick={() => setIsOpen(false)}
          />
          <section
            id="mobile-product-categories"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-product-category-title"
            className="fixed inset-x-3 bottom-4 z-50 flex h-[70dvh] max-h-[36rem] min-h-0 flex-col overflow-hidden border border-zinc-200 bg-white shadow-2xl"
          >
            <div className="flex shrink-0 items-center justify-between border-b border-zinc-100 px-4 py-3">
              <div className="min-w-0">
                <h2 id="mobile-product-category-title" className="text-base font-bold text-zinc-900">
                  Product Category
                </h2>
                {activeCategory && (
                  <p className="mt-0.5 truncate text-xs capitalize text-zinc-500">
                    Selected: {activeCategory.toLowerCase()}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close categories"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center text-zinc-600 hover:bg-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div
              onClick={event => {
                if (event.target instanceof Element && event.target.closest("a")) {
                  setIsOpen(false)
                }
              }}
              className="min-h-0 flex-1 overflow-y-auto p-2"
            >
              {children}
            </div>
          </section>
        </>
      )}
    </section>
  );
}
