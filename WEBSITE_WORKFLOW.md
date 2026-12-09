# Ecoshift Website Workflow

This document describes the current Ecoshift storefront workflows and the systems they use. The storefront is a Next.js App Router application; product and blog content is managed in JARIS, while quote and contact submissions are stored in Supabase.

## Systems and data ownership

| Data or responsibility | Source | Storefront integration |
| --- | --- | --- |
| Product catalog and product families | JARIS CMS / Firestore `products` collection | Server-side JARIS public API, scoped with the Ecoshift API key |
| Blog posts | JARIS CMS / Firestore `blogs` collection | Server-side JARIS public API; only Ecoshift-targeted posts are returned |
| Quote requests and line items | Supabase `quotations` and `quotation_items` | Server-side `/api/quote` endpoint |
| Contact messages | Supabase `contact_submissions` | Server-side `/api/contact` endpoint |
| Staff/admin sign-in and roles | Supabase Auth and `profiles` | Browser sign-in; middleware checks staff/admin role for `/admin/*` pages |
| Branches, careers, projects, about, privacy | Storefront source | Maintained as local page/content data |

The public storefront never needs the JARIS API key in browser code. Configure it as `ECOSHIFT_JARIES_API_KEY` on the server. The JARIS key should have `products:read` permission and an allowed website scope that includes Ecoshift Corporation. The JARIS public API is implemented in the separate JARIS repository.

## Product discovery and category workflow

1. JARIS returns products available to the API key's website scope, including each product's `productFamily`.
2. The storefront fetches the complete catalog through the cursor-paginated products endpoint (up to 500 records per API page) and keeps a 30-second in-memory cache.
3. The homepage builds its **Shop by Product Category** links from the distinct, non-empty `productFamily` values across that complete catalog. The desktop **Products** navigation menu also loads these categories from the same scoped catalog on hover/focus in a single-column searchable combobox. Selecting a category navigates to `/products?category=<productFamily>`, where that category is already selected and filtered.
4. The products page labels the family filter as **Product Category** and uses that same family value to filter products, while product search and pagination remain available. The catalog displays 24 matching products per page.
5. A product detail page shows its category and related products from the same family. Product cards and details let visitors add products to a quote.

When adding or changing catalog items, set `productFamily` on the JARIS product record and make sure the product's website is included in the API key's allowed website scope. Category links and filters are generated from those records, not from a separate hardcoded category list.

## Quote request workflow

1. A visitor browses the catalog and adds products to the quote basket. The basket is available without an account and is stored in browser `localStorage` under `ecoshift_quote`.
2. On `/quote`, the visitor can change quantities, remove items, add per-item notes, and provide their name, email, phone, company, and project message.
3. Submitting the form sends the basket and contact details to `POST /api/quote`. The server validates required fields and email format, handles the honeypot, and calls the Supabase rate-limit RPC.
4. The endpoint creates one `quotations` record and its associated `quotation_items`, then returns a reference such as `Q-2026-123456`.
5. The visitor is sent to `/quote/success?ref=<reference>`. The basket is cleared after a successful response.
6. Staff review requests under `/admin/quotations`, where they can filter by status, search, open request details, update the status, and add internal notes.

Quotation statuses are `pending`, `reviewed`, `quoted`, `won`, and `lost`. Quote requests are saved to Supabase; the current endpoint does not send an email notification.

## Contact workflow

1. A visitor opens `/contact`, optionally selects a branch, and submits their name, email, and message. Phone and subject are optional. Product inquiry links can prefill the subject.
2. The form posts to `POST /api/contact`. The endpoint validates required fields and email format, handles the honeypot, checks the Supabase rate-limit RPC, and writes the submission to `contact_submissions`.
3. The page shows an in-place success or error state. Staff can review saved messages under `/admin/contact-submissions`.

The rate-limit RPC is configured for up to five requests per IP and action in a ten-minute window. The application currently fails open if the RPC itself errors; configure and monitor the database function as part of deployment.

## Career application workflow

1. Visitors select an open role on `/careers` and open `/careers/apply/[id]`, which shows the position details and qualifications alongside the application form.
2. Applicants submit their name, email, phone, introduction, consent, and a PDF/DOC/DOCX resume (up to 10 MB).
3. `POST /api/career-applications` validates the submission, checks the rate limit, uploads the resume to Cloudinary with server-only credentials, and writes the applicant details, Google Docs Viewer embed URL, and position to Supabase `ecoshift_website_careers`.
4. After a successful submission, the page embeds the resume using Google Docs Viewer. The consent notice explains that the resume is hosted at an accessible Cloudinary URL so the viewer can retrieve it.

Before deploying, apply `supabase/migrations/20261207160000_add_career_application_fields.sql` to add the `email` and `position` columns, and configure the server-only Cloudinary credentials in `.env.local` and the deployment environment.

## Blog workflow

1. Editors create and manage posts in JARIS CMS.
2. The public JARIS API returns Ecoshift-targeted posts with `Published` or `Scheduled` status, subject to API-key permissions and website scope.
3. The storefront server maps API records to blog pages and caches successful results for 30 seconds. Duplicate slugs are made unique in storefront routes.
4. The blog listing renders at request time so JARIS data is not fetched during static prerendering. Visitors can browse `/blog`, where the featured latest post stays visible while the three-card article grid paginates independently. The `<` and `>` controls update the `page` query parameter and slide the article grid in the corresponding direction. Visitors can open `/blog/[slug]` or follow the latest-post links on the homepage.

## Main website routes

| Route | Visitor or staff workflow |
| --- | --- |
| `/` | Hero, product-family category links, featured products, company information, clients, latest blog posts, and quote/contact calls to action |
| `/products` | Search the catalog, select a product category, and navigate results (24 per page) |
| `/products/[slug]` | Review product information, specifications, same-family recommendations, and add the product to a quote |
| `/quote` and `/quote/success` | Manage and submit a quote basket, then view its reference |
| `/careers/apply/[id]` | Apply for an open role and preview the uploaded resume |
| `/blog` and `/blog/[slug]` | Browse JARIS-backed Ecoshift articles |
| `/about`, `/projects`, `/branches`, `/careers`, `/contact`, `/privacy` | Company, portfolio, locations, careers, contact, and policy information |
| `/admin/login` | Sign in with a Supabase Auth account |
| `/admin/quotations` | Staff/admin quotation queue and filters |
| `/admin/quotations/[id]` | Review a quotation and update its status or internal notes |
| `/admin/contact-submissions` | Search and review contact messages |

Middleware redirects configured legacy paths and checks that users entering `/admin/*` (except login and first-run registration) are authenticated and have a `staff` or `admin` profile role.

## SEO and navigation

- Shared metadata, canonical base URL, Open Graph defaults, Organization JSON-LD, and optional GA4 / Search Console verification are configured in `app/layout.tsx`.
- `app/sitemap.ts` generates public route, product, and blog URLs and revalidates hourly.
- Legacy redirects are configured in `lib/redirects.ts` and applied by `middleware.ts`.
- Shared header and footer connect the public routes; product-family links, product recommendations, and blog links provide additional internal navigation.

## Configuration and local development

Copy `.env.example` to `.env.local` and provide the environment values required for the integrations:

- `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_SITE_NAME` — public site metadata and URL generation.
- `JARIES_API_URL` and `ECOSHIFT_JARIES_API_KEY` — server-only JARIS API connection. `JARIES_API_URL` defaults to the production JARIS endpoint outside development and to the local JARIS endpoint in development; set it explicitly to use another instance. The key must be active on the selected JARIS instance and configured in every Vercel environment that serves the site.
- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` — browser/server Supabase Auth configuration.
- `SUPABASE_SERVICE_ROLE_KEY` — server-only Supabase writes and staff data access; never expose it with a `NEXT_PUBLIC_` prefix.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` — server-only signed uploads for resumes. The Cloudinary resume URL is accessible to Google Docs Viewer for the applicant preview.
- `NEXT_PUBLIC_GA_ID` and `NEXT_PUBLIC_GSC_VERIFICATION` — optional analytics and Search Console verification.
- Firebase public values and `REDIS_URL` are listed in `.env.example` for compatibility/configuration, but the current product loader uses the JARIS API and the storefront does not use Redis for its catalog cache.

Run the storefront with `npm run dev` (commonly `http://localhost:3000`). Run the matching JARIS instance separately when using a local JARIS API, and restart the Next.js server after changing environment variables.

The Supabase table definitions and rate-limit function are in `supabase/schema.sql`. Apply them to the Supabase project before enabling quote/contact submissions or admin workflows.
