# Implementation Plan — ÖKO-inspired Redesign for Ecoshift Corporation

> **Package manager:** pnpm  
> **Verification command:** `pnpm build` (TypeScript + Next.js build)  
> **Constraint:** UI-only. No logic, API, type, or data changes. No new packages.  
> **Full-width rule:** Desktop pages must be full-width. `max-w-[1280px]` is kept only on `pageWrap`/inner pages. Home, Products, Product Detail, Projects have full-width wrappers.  
> **Corners:** No `rounded-lg` / `rounded-2xl` / `rounded-3xl` anywhere. Max `rounded-sm` (2px) or 0. `rounded-full` is allowed for deliberate pills/avatars only.

---

## FEAT-001 — Foundation Tokens

- [ ] 1. **Update `app/globals.css`**  
  Replace `:root` custom properties with the full Ecoshift palette:  
  ```
  --deep:    #071a0e
  --green:   #16a34a
  --green-d: #14532d
  --green-l: #dcfce7
  --ink:     #0a1a0f
  --paper:   #f4f7f5
  --rule:    #d1d9d4
  --muted:   #5a7060
  --radius:  2px
  ```  
  In `@layer components`:  
  - `.btn` and `.btn-ghost` — confirm `border-radius: var(--radius)` (2px); no other corner changes.  
  - `.product-card` — confirm no `border-radius` override (inherits 0/2px from Tailwind).  
  - `.container` — stays full-width with only px padding; confirm no max-w cap.  
  Files: `app/globals.css`  
  Verify: Read file back and confirm `:root` and component classes are updated.

- [ ] 2. **Update `tailwind.config.ts`**  
  Replace `theme.borderRadius` with all sizes capped at 2px except `full: '9999px'`:  
  ```ts
  borderRadius: {
    none: '0px', sm: '2px', DEFAULT: '2px',
    md: '2px', lg: '2px', xl: '2px',
    '2xl': '2px', '3xl': '2px', full: '9999px'
  }
  ```  
  Keep `maxWidth` overrides as-is (all 100% for full-width).  
  Keep `corePlugins: { container: false }`.  
  Keep `brand` color scale — verify 600 is `#16a34a` and 900/950 is deep green.  
  Update `ink: '#0a1a0f'`, `paper: '#f4f7f5'`, `rule: '#d1d9d4'`.  
  Files: `tailwind.config.ts`  
  Verify: Read file back and confirm borderRadius and color values.

- [ ] 3. **Update `lib/ui.ts`**  
  This file is used only by `app/about/page.tsx` for `btnAmber`, `btnGhostDark`, `panelGreen`, `card`, `panelCard`.  
  Remove any `rounded-2xl` / `rounded-3xl` from `panelGreen`, `panelCard`, `card` strings.  
  `card` is `'border border-rule bg-white p-5 transition-colors hover:border-brand-600'` — no rounded classes, already clean.  
  `panelGreen` is `'relative overflow-hidden border border-brand-200 bg-brand-50'` — already clean.  
  `btnAmber` and `btnGhostDark` both map to `.btn` and `.btn-ghost` — confirm no inline `rounded-` override.  
  Files: `lib/ui.ts`  
  Verify: Read file back; confirm no `rounded-lg` or above.

- [ ] 4. **Update `lib/home-ui.ts`**  
  This is the main token file used by all pages.  
  - `btnBase`: remove `rounded-md` → use `rounded-sm`.  
  - `card`: remove `rounded-lg` → no corner class (defaults to 0 from Tailwind).  
  - `cardHover`: no corner class needed here.  
  - `field`: remove `rounded-md` → `rounded-sm`.  
  - `errorBox`: remove `rounded-md` → `rounded-sm`.  
  - `ctaBlock`: remove `rounded-lg` from `bg-brand-600 px-6…` string → keep the rest.  
  - `sectionInner` and `pageWrap`: keep `max-w-[1280px]` caps (intentional for inner pages).  
  Files: `lib/home-ui.ts`  
  Verify: Read file back; confirm no `rounded-lg`/`rounded-md` remain.

---

## FEAT-002 — Shared Components

- [ ] 5. **Update `components/Header.tsx`**  
  - Add transparent-to-white scroll behavior:  
    When `scrolled === false`: header class = `bg-transparent` (no shadow).  
    When `scrolled === true`: header class = `bg-white shadow-[0_1px_8px_rgba(0,0,0,0.06)]`.  
  - Nav links when transparent: `text-white hover:text-white/80 hover:decoration-white`.  
  - Nav links when scrolled: `text-ink hover:text-brand-600`.  
  - Quote basket button when transparent: `border-white/40 text-white`.  
  - Quote basket button when scrolled: `border-[#d1d9d4] text-ink`.  
  - Hamburger button: same color switching.  
  - Logo `<Image>`: no changes — always uses full-color `/logo/ecoshift.png`.  
  - Remove `max-w-[1280px]` from the inner `<div>` — replace with `w-full px-4 sm:px-6 lg:px-8`.  
  - Replace `rounded-md` on quote basket button and hamburger with `rounded-sm`.  
  - Mobile drawer: always `bg-white` (unchanged).  
  - Active nav item underline: when transparent use `decoration-white`; when scrolled `decoration-brand-600`.  
  Files: `components/Header.tsx`  
  Verify: Read file back; confirm conditional class strings for transparent/scrolled and no max-w cap.

- [ ] 6. **Update `components/Footer.tsx`**  
  - `<footer>` background: `bg-[#071a0e]` (was `bg-paper`). Border-top: `border-[#1a3d24]`.  
  - Inner grid: remove `max-w-[1280px]` → `w-full px-4 py-14 sm:px-6 lg:px-8`.  
  - Body text color: `text-[#a5c5b0]`.  
  - Link class `linkClass`: `text-[#a5c5b0] hover:text-white`.  
  - Section `heading` class: `text-[#5a7060]`.  
  - Social icon buttons: `border-[#1a3d24] text-[#5a7060] hover:border-brand-600 hover:text-brand-400`. Remove `rounded-md` → `rounded-sm`.  
  - Bottom strip: `bg-[#040e07] border-[#1a3d24] text-[#5a7060]`. Remove `max-w-[1280px]`.  
  - Bottom privacy link: `hover:text-white`.  
  Files: `components/Footer.tsx`  
  Verify: Read file back; confirm dark bg and muted green text.

- [ ] 7. **Update `components/HeroBanner.tsx`**  
  Restructure to ÖKO split-layout:  
  - `<section>` class: `relative w-full bg-[#071a0e] min-h-[88vh] flex items-center` (remove `overflow-hidden isolate bg-slate-900`).  
  - Remove `<Image fill>` background and both overlay `<div>` elements.  
  - Inner layout: `<div className="w-full px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center gap-12 py-24">`.  
  - Left column `<div className="flex-1 max-w-2xl">`:  
    - Eyebrow: `<p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-400">Energy-efficient lighting</p>`  
    - `<h1>`: `text-5xl font-extrabold leading-[1.03] tracking-tight text-white sm:text-6xl lg:text-[72px]` (keep existing text "Energy-efficient lighting for the Philippines").  
    - Subtext `<p>`: `text-white/70 text-lg leading-relaxed`.  
    - CTA buttons `<div>`: `mt-10 flex flex-col gap-3 sm:flex-row`.  
    - Browse products: `className={btnPrimary}` (from home-ui, already imported).  
    - Request a quote: `<Link>` with class `btn-ghost` and explicit override for white outline: `border-white/40 text-white hover:bg-white/10`.  
  - Right column `<div className="hidden lg:block w-[480px] shrink-0">`:  
    - Card: `<div className="relative overflow-hidden border border-[#1a3d24] bg-[#0d2a18]">`.  
    - Image: `<Image src="/banner/peace-and-order.jpg" alt="" fill className="object-cover opacity-80" />` with `relative aspect-[4/3]` wrapper.  
    - Card label overlay (bottom-left): `<div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-[#071a0e]">` with product family text.  
    - Left green accent bar: `<div className="absolute left-0 top-0 bottom-0 w-[3px] bg-brand-600">`.  
  - Keep `aria-labelledby="hero-heading"` on the section.  
  - Add `pt-20` to clear the fixed header.  
  Files: `components/HeroBanner.tsx`  
  Verify: Read file back; confirm split-layout structure.

- [ ] 8. **Update `components/ProductCard.tsx`**  
  - Image bg: `bg-zinc-100` → `bg-[#f4f7f5]`.  
  - Description text: `text-zinc-500` → `text-[#5a7060]`.  
  - Item code (`.mono-tag`): already uses CSS class (muted color handled by globals.css token update).  
  - No corner changes needed — card uses `.product-card` CSS class (FEAT-001 handled corners).  
  - Price label `text-zinc-500` on the quote card text → `text-[#5a7060]`.  
  - Keep all logic, hrefs, `AddToQuoteButton` calls, and promo badge logic unchanged.  
  Files: `components/ProductCard.tsx`  
  Verify: Read file back; confirm zinc color replacements.

- [ ] 9. **Update `components/HomeCategoryTabs.tsx`**  
  - Replace `card cardHover` import string with explicit flat classes (do not import card/cardHover from home-ui for this component):  
    `className="group flex h-full min-h-[132px] flex-col items-start justify-between border border-[#d1d9d4] bg-white p-5 transition hover:border-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"`.  
  - Remove `rounded-lg` from focus ring offset or any wrapper — none exist here, clean.  
  - Category name: `text-ink` (was `text-slate-700`).  
  - ChevronRight: `text-[#5a7060]` (was `text-slate-400`) `group-hover:text-brand-600`.  
  Files: `components/HomeCategoryTabs.tsx`  
  Verify: Read file back; confirm explicit flat card classes.

- [ ] 10. **Update `components/Pageheader.tsx`**  
  - h1: `text-slate-700` → `text-ink`.  
  - Description: `text-slate-600` → `text-[#5a7060]`.  
  Files: `components/Pageheader.tsx`  
  Verify: Read file back.

- [ ] 11. **Update `components/ClientSection.tsx`**  
  - `<section>` bg: `bg-paper` → `bg-[#f4f7f5]` (the CSS variable won't work in Tailwind without a custom utility; use the hex directly or rely on `bg-paper` Tailwind token which now maps to `#f4f7f5` after FEAT-001 token update — keep `bg-paper` as-is since tailwind.config.ts already maps `paper` to the right color).  
  - No other class changes needed. `eyebrow`/`h2` are imported from home-ui.  
  Files: `components/ClientSection.tsx`  
  Verify: Read file back; confirm no rounded classes introduced.

- [ ] 12. **Update `components/Breadcrumbs.tsx`**  
  - `text-zinc-500` → `text-[#5a7060]`.  
  - Separator `text-zinc-400` → `text-[#d1d9d4]`.  
  - Current page `text-ink` (already uses `text-ink`).  
  - `hover:text-brand-700` → `hover:text-brand-600`.  
  Files: `components/Breadcrumbs.tsx`  
  Verify: Read file back.

- [ ] 13. **Update `components/AddToQuoteButton.tsx`**  
  - Add button: replace `rounded-md` → no rounded (or `rounded-sm`) in the add class string.  
  - Stepper container: replace `rounded-md` → no rounded.  
  - Stepper sub-buttons: they have no explicit rounded class (they inherit from overflow-hidden container), leave as-is.  
  - Focus ring classes stay (`focus-visible:ring-2 focus-visible:ring-brand-300`).  
  Files: `components/AddToQuoteButton.tsx`  
  Verify: Read file back; confirm no rounded-md.

- [ ] 14. **Update `components/QuoteForm.tsx`**  
  - Empty state: `rounded-lg border border-dashed` → no rounded `border border-dashed`.  
  - Table container: `rounded-lg` → no rounded.  
  - Qty input: `rounded-md` → `rounded-sm`.  
  - Note textarea: `rounded-md` → `rounded-sm`.  
  - Customer info section: uses `card` token (handled by FEAT-001). Additionally, any inline `rounded-lg` → no rounded.  
  - Error box: uses `errorBox` token (handled by FEAT-001).  
  Files: `components/QuoteForm.tsx`  
  Verify: Read file back; confirm no rounded-lg/rounded-md remain.

---

## FEAT-003 — Core Pages

- [ ] 15. **Update `app/page.tsx` (home)**  
  Section tones (the `Section` helper handles bg color; update the data to alternate correctly):  
  - Perks bar: `bg-white` → `bg-[#071a0e]`. Border-b: `border-slate-200` → `border-[#1a3d24]`. Icon `text-brand-600`. Perk title `text-slate-700` → `text-white`. Perk body `text-slate-500` → `text-white/60`. Dividers `lg:divide-slate-200` → `lg:divide-[#1a3d24]`.  
  - Shop by category Section: `tone="paper"` → keep (renders bg-paper = #f4f7f5).  
  - Featured products Section: `tone` default = `'white'` → keep.  
  - Product lines Section: `tone="paper"` → change to a new tone `'dark'`. Update the `Section` component helper in this file to accept `tone='dark'` and render `bg-[#071a0e]`. Line cards: change `card cardHover` to explicit dark card: `border border-[#1a3d24] bg-[#0d2a18]`. Card icon: `text-brand-400`. Eyebrow tag: `text-brand-400`. Card title: `text-white`. Card text: `text-white/70`. Points: `text-white/80`. Check icon: `text-brand-400`. Text link: `text-brand-400 hover:text-white`.  
  - Benefits Section: keep `tone default ('white')`. Icon `text-brand-600`. Title `text-slate-700` → `text-ink`. Text `text-slate-600` → `text-[#5a7060]`.  
  - Blog cards: Date `text-slate-500` → `text-[#5a7060]`. Title hover: `group-hover:text-brand-700` → `group-hover:text-brand-600`. Tags: `rounded bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700` → `border border-brand-200 px-2 py-0.5 text-xs font-medium text-brand-700` (remove fill, remove rounded).  
  - CTA block `section.bg-brand-600`: remove `max-w-[1280px]` from inner wrapper → `w-full px-4 py-16 sm:px-6 lg:px-8 lg:py-20`.  
  Files: `app/page.tsx`  
  Verify: Read file back; confirm dark product-lines section and blog tag chip change.

- [ ] 16. **Update `app/products/page.tsx`**  
  - Outer wrapper: `mx-auto max-w-[1280px] px-4 pb-20 pt-6 sm:px-6 lg:px-8 lg:pb-24` → `w-full px-4 pb-20 pt-6 sm:px-6 lg:px-8 lg:pb-24`.  
  - Title section border: `border-slate-200` → `border-[#d1d9d4]`. h1 `text-slate-700` → `text-ink`. Desc `text-slate-600` → `text-[#5a7060]`.  
  - Search input: `rounded-md` → `rounded-sm`. `border-slate-300` → `border-[#d1d9d4]`.  
  - Mobile filter `<details>`: remove `rounded-lg`. `border-slate-200` → `border-[#d1d9d4]`. Summary text `text-slate-700` → `text-ink`. Active chip: `rounded bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700` → `border border-brand-200 px-2 py-0.5 text-xs font-medium text-brand-700`.  
  - Desktop sidebar `<nav>`: remove `rounded-lg`. `border-slate-200` → `border-[#d1d9d4]`. Active category: `bg-brand-50 font-medium text-brand-700` → `bg-brand-600 font-medium text-white`. Inactive: `text-slate-600` → `text-[#5a7060]`. Hover: `hover:bg-slate-50 hover:text-brand-700` → `hover:bg-[#f4f7f5] hover:text-brand-600`. Sidebar heading: `text-slate-500` → `text-[#5a7060]`.  
  - `FilterChip`: remove `rounded-md`. `bg-brand-50` → `border border-brand-200 bg-transparent`.  
  - Empty state: remove `rounded-lg`. `border-dashed border-slate-300` → `border border-[#d1d9d4]`. `bg-paper` stays.  
  - Pagination `pageBtn`: `rounded-md` → `rounded-sm`. Border `border-slate-200` → `border-[#d1d9d4]`.  
  - CTA block: remove `rounded-lg` from `bg-brand-600` div. Inner `max-w-[1280px]` wrapper is not present in this CTA — it already is a direct div, fine.  
  Files: `app/products/page.tsx`  
  Verify: Read file back; confirm full-width wrapper and category sidebar active state uses brand-600 bg.

- [ ] 17. **Update `app/products/[slug]/page.tsx`**  
  - Outer wrapper: same full-width change as products page.  
  - Product family chip: `rounded bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700` → `border border-brand-200 px-2.5 py-1 text-xs font-medium text-brand-700` (no rounded, no fill).  
  - h1 `text-slate-700` → `text-ink`.  
  - Item code `text-slate-500` → `text-[#5a7060]`.  
  - `intro` text `text-slate-600` → `text-[#5a7060]`.  
  - Quick specs `<dl>` items: remove `rounded-lg`. `border-slate-200` → `border-[#d1d9d4]`. Spec name `text-slate-500` → `text-[#5a7060]`. Value `text-slate-700` → `text-ink`.  
  - Quote card uses `card` token — corner handled by FEAT-001. Price label `text-slate-500` → `text-[#5a7060]`. Price `text-slate-700` → `text-ink`. Add-to-quote note `text-slate-500` → `text-[#5a7060]`.  
  - Assurances list: `border-slate-200` → `border-[#d1d9d4]`. Title `text-slate-700` → `text-ink`. Body `text-slate-600` → `text-[#5a7060]`.  
  - In-page nav: `border-slate-200` → `border-[#d1d9d4]`. Link `text-slate-600` → `text-[#5a7060]`. Hover: `hover:border-brand-600 hover:text-brand-600`.  
  - `sectionHeading` const: `text-slate-700` → `text-ink`.  
  - Overview sidebar box: remove `rounded-lg`. `border-slate-200 bg-paper` → `border-[#d1d9d4] bg-[#f4f7f5]`.  
  - Applications list items: remove `rounded-lg`. `border-slate-200 bg-white` → `border-[#d1d9d4] bg-white`.  
  - Specs tables: remove `rounded-lg`. Table header `bg-paper` → `bg-[#f4f7f5]`. Dividers `divide-slate-100` → `divide-[#d1d9d4]`.  
  - CTA block: remove `rounded-lg` from `bg-brand-600 div`.  
  - Mobile sticky bar: `border-slate-200` → `border-[#d1d9d4]`. Name `text-slate-500` → `text-[#5a7060]`. Price `text-slate-700` → `text-ink`.  
  Files: `app/products/[slug]/page.tsx`  
  Verify: Read file back.

---

## FEAT-004 — Inner Pages + Build

- [ ] 18. **Update `app/about/page.tsx`**  
  Outer wrapper: change `mx-auto max-w-7xl` → `w-full` (full-width, keep px-4 sm:px-6 lg:px-8).  
  Local `h2` const: `text-zinc-900` → `text-ink`.  
  Fallback JSX tree (the block inside `fallback={<>…</>}`):  
  - Hero section (`panelGreen`): stats boxes — remove `rounded-2xl` → no rounded. `bg-white` stays. `dt` `text-zinc-500` → `text-[#5a7060]`. `dd` `text-brand-700` stays.  
  - h1: remove `bg-gradient-to-r from-brand-600 to-emerald-500 bg-clip-text text-transparent` from the `<span>` → replace with flat `text-brand-600`.  
  - Scroll indicator: `animate-bounce` stays (motion preference is respected by Reveal).  
  - Clients section cards: remove `rounded-3xl`. Icon span: remove `rounded-2xl bg-gradient-to-br from-brand-600 to-emerald-500` → flat `bg-brand-600`. h3 `text-zinc-900` → `text-ink`. Text `text-zinc-600` → `text-[#5a7060]`. Card hover: remove `hover:-translate-y-1`.  
  - Client names marquee: remove `rounded-2xl`. Name chips: remove `rounded-full` → 0 corner. `bg-white border-zinc-200` → `bg-white border-[#d1d9d4]`.  
  - Pillars cards: remove `rounded-3xl`. Icon span: remove `rounded-2xl bg-gradient-to-br` → flat `bg-brand-600`. Pillar number accent span: `text-zinc-100 group-hover:text-brand-50`. h3 `text-zinc-900` → `text-ink`. Text `text-zinc-600` → `text-[#5a7060]`. Remove `hover:-translate-y-1`.  
  - Mission block: remove `rounded-3xl`. Remove `bg-gradient-to-br from-brand-600 to-emerald-600` → flat `bg-brand-600`. Remove glow blur div.  
  - What we do panel: remove `rounded-3xl`. `bg-zinc-50` → `bg-[#f4f7f5]`. h2 `text-zinc-900` → `text-ink`. Items `text-zinc-700` → `text-ink`. Check circle: remove `rounded-full bg-brand-600` → `bg-brand-600` (rounded-full is a pill — this is a small circle indicator, `rounded-full` is acceptable per design system rules for deliberate circular indicators).  
  - Services cards: remove `rounded-3xl`. Step number text `text-zinc-100`. h3 `text-zinc-900` → `text-ink`. Text `text-zinc-600` → `text-[#5a7060]`. Icon span: remove `rounded-2xl bg-brand-50` → flat `border border-[#d1d9d4] bg-[#f4f7f5]`.  
  - Community figures: remove `rounded-3xl`. `bg-gradient-to-br from-brand-100 via-brand-50 to-emerald-100` → flat `bg-[#0d2a18]`. Overlay gradient `from-brand-900` stays (it's functional, not decorative). Tag `text-brand-200` stays.  
  - CTA block: remove `rounded-3xl`. Remove `bg-gradient-to-br from-brand-700 via-brand-600 to-emerald-600` → flat `bg-brand-600`. Remove glow blur div. `h2` italic `text-emerald-200` → `text-brand-200`.  
  Files: `app/about/page.tsx`  
  Verify: Read file back; confirm no gradient backgrounds on main containers.

- [ ] 19. **Update `app/contact/page.tsx`**  
  - Confirm file has no `'use client'` directive (it must not — the form is in ContactForm.tsx which is client-side).  
  - No class changes needed (page is just layout wrappers using `pageWrap`). Leave as-is unless reading reveals inline rounded/color issues.  
  Files: `app/contact/page.tsx`  
  Verify: Read file; confirm no `'use client'` and no inline rounded classes.

- [ ] 20. **Update `app/quote/page.tsx`**  
  - Same as contact — confirm no `'use client'`. No class changes needed.  
  Files: `app/quote/page.tsx`  
  Verify: Read file; confirm clean.

- [ ] 21. **Update `app/branches/page.tsx`**  
  - Branch cards use `card cardHover` (tokens updated in FEAT-001 — no rounded).  
  - h3 `text-slate-700` → `text-ink`.  
  - Contact strip: remove `rounded-lg`. `border-slate-200 bg-paper` → `border-[#d1d9d4] bg-[#f4f7f5]`.  
  - Strip h2 `text-slate-700` → `text-ink`. Strip `text-slate-600` → `text-[#5a7060]`.  
  Files: `app/branches/page.tsx`  
  Verify: Read file back.

- [ ] 22. **Update `app/blog/page.tsx`**  
  - Featured card uses `card cardHover` — corners via tokens.  
  - Eyebrow `text-xs font-medium uppercase` from home-ui token.  
  - h2 inside featured card `text-slate-700` → `text-ink`.  
  - Blog list card h2 `text-slate-700` → `text-ink`.  
  - Date `text-slate-500` → `text-[#5a7060]`.  
  - Tag chips `tagClass`: change `rounded bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700` → `border border-brand-200 px-2 py-0.5 text-xs font-medium text-brand-700`.  
  Files: `app/blog/page.tsx`  
  Verify: Read file back.

- [ ] 23. **Update `app/blog/[slug]/page.tsx`**  
  - Article header tags: same chip change as blog list.  
  - h1 `text-slate-700` → `text-ink`.  
  - Date/author `text-slate-500` → `text-[#5a7060]`.  
  - Prose classes: `prose-headings:text-slate-700` → `prose-headings:text-ink`. `prose-p:text-slate-600` → `prose-p:text-[#5a7060]`.  
  - `border-slate-200` on return link wrapper → `border-[#d1d9d4]`.  
  - Related heading `text-slate-700` → `text-ink`.  
  - Related post h3 `text-slate-700` → `text-ink`.  
  - CTA uses `ctaBlock` token (corners handled in FEAT-001).  
  Files: `app/blog/[slug]/page.tsx`  
  Verify: Read file back.

- [ ] 24. **Update `app/careers/page.tsx`**  
  - Perk title `text-slate-700` → `text-ink`. Perk text `text-slate-600` → `text-[#5a7060]`.  
  - `eyebrow`/`h2` tokens from home-ui — their colors update automatically via FEAT-001.  
  - Position cards use `card cardHover` — corners via tokens.  
  - Position title `text-slate-700` → `text-ink`.  
  - Position meta `text-slate-500` → `text-[#5a7060]`. Location/clock icon `text-slate-400` → `text-[#5a7060]`.  
  - Description `text-slate-600` → `text-[#5a7060]`.  
  - `ctaBlock` token used — corners handled in FEAT-001.  
  Files: `app/careers/page.tsx`  
  Verify: Read file back.

- [ ] 25. **Update `app/projects/page.tsx`**  
  - Outer wrapper: `max-w-[1280px]` → `w-full` (full-width).  
  - Highlighted project: remove `rounded-lg` from `bg-brand-600 p-8`.  
  - Featured label `text-white/80` stays. h2 `text-white` stays. Description `text-white/85` stays. Location `text-white/85` stays.  
  - Project grid cards use `card cardHover` — corners via tokens. Icon `text-brand-600`. Eyebrow `text-brand-700`. h3 `text-slate-700` → `text-ink`. Desc `text-slate-600` → `text-[#5a7060]`. Location `text-slate-500` → `text-[#5a7060]`. Location icon `text-slate-400` → `text-[#5a7060]`.  
  - CTA: remove `rounded-lg` from `bg-brand-600 div`.  
  Files: `app/projects/page.tsx`  
  Verify: Read file back.

- [ ] 26. **Update `app/privacy/page.tsx`**  
  - `border-slate-200` → `border-[#d1d9d4]`.  
  - Prose: `prose-headings:text-slate-700` → `prose-headings:text-ink`. `prose-p:text-slate-600` → `prose-p:text-[#5a7060]`.  
  - `prose-a:text-brand-700` → `prose-a:text-brand-600`.  
  Files: `app/privacy/page.tsx`  
  Verify: Read file back.

---

## Final Verification

- [ ] 27. **Run `pnpm build`**  
  From the workspace root `c:\Users\emcee\OneDrive\Desktop\Software Applications\Website\Ecoshift Corporation`.  
  Expected: Exit code 0, no TypeScript errors, no Next.js build errors.  
  If errors occur:  
  - TypeScript type error on a className string → the string was split incorrectly; fix interpolation.  
  - `'use client' + metadata` conflict → ensure contact.tsx and quote.tsx have no `'use client'` directive.  
  - Tailwind class not generated → check that all changed class strings are in files covered by `tailwind.config.ts` content glob (`./app/**/*.{tsx}`, `./components/**/*.{tsx}`, `./lib/**/*.{tsx}`).  
  Verify: Build output shows `✓ Compiled successfully` or equivalent.
