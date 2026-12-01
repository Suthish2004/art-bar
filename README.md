# ART BAR

ART BAR is a Next.js application for custom hand-drawn portrait commissions and an online drawing academy. Public visitors can browse portrait and course content. Portrait customers configure a commission and hand the request to ART BAR through WhatsApp. Authenticated users have account and student-learning areas, while authorized admins manage catalogue and course content through a CMS.

ART BAR does not process online payments. There is no Razorpay, Stripe, payment gateway, checkout payment, payment verification, or payment webhook implementation in this codebase.

## Features

- Editorial homepage with portrait catalogue preview, course preview, Framer Motion reveals, and Three.js/React Three Fiber scenes.
- Public portrait catalogue and portrait detail pages.
- Portrait configuration for size, finish, and number of people.
- Centralized portrait pricing and delivery-estimate logic.
- Customer information form with validation and WhatsApp message generation.
- Supabase Auth registration, login, logout, password reset, and session-aware protected areas.
- Customer dashboard with profile and settings pages.
- Public course catalogue and course detail pages.
- Authenticated student dashboard, course curriculum, lesson pages, and completion progress.
- Admin-only portrait and course CMS screens.
- Admin module and lesson management, ordering, publishing, editing, and deletion.
- Supabase PostgreSQL schema, Row Level Security policies, and storage bucket policies.
- CMS reads with local data fallback when Supabase is unavailable or returns no mapped published records.
- Generated `robots.txt` and `sitemap.xml` routes.

## Technology Stack

| Technology | Use in ART BAR |
|---|---|
| Next.js 13.5.11 | App Router, server-rendered pages, route handlers, metadata routes, middleware, and production builds |
| React 18.2.0 | UI components and client-side interactions |
| TypeScript 5.2.2 | Strict application and component typing |
| Supabase JS 2.x | Browser/server database access and Auth client APIs |
| `@supabase/ssr` | Supabase clients integrated with Next.js cookies and sessions |
| PostgreSQL | Persistent profiles, CMS content, student progress, and enrollment schema through Supabase |
| Framer Motion 10.18.0 | Page reveals and editorial motion effects |
| Three.js 0.158.0 | 3D scenes and visual elements |
| React Three Fiber 8.15.14 | React integration for Three.js scenes |
| `next/image` | Optimized rendering of remote Unsplash images and configured image URLs |
| ESLint 8.51.0 with `eslint-config-next` | Next.js linting |
| `tsx` 4.19.2 | Node 18-compatible execution of the production seed script |

There is no Tailwind configuration, PostCSS configuration, or separate UI component library in the repository. Styling is in `app/globals.css`.

## System Architecture

```mermaid
flowchart TD
  visitor[Visitor or customer browser] --> next[Next.js App Router]
  next --> pages[Server pages and client components]
  pages --> local[Local fallback data in data/]
  pages --> supabaseClient[Supabase browser or server client]
  supabaseClient --> auth[Supabase Auth]
  supabaseClient --> database[Supabase PostgreSQL]
  database --> rls[Row Level Security]
  pages --> whatsapp[WhatsApp click-to-chat handoff]
  admin[Authorized admin] --> adminPages[Admin pages and API route handlers]
  adminPages --> supabaseClient
  database --> storage[Supabase Storage policies and buckets]
```

### Browser responsibilities

Client components handle interactive forms, authentication calls, logout, progress loading and updates, gallery controls, curriculum interactions, and motion/3D behavior. The browser uses only the public Supabase URL and anon key. It does not receive a service-role key.

### Server responsibilities

Server components fetch published CMS content, render public pages, generate metadata, produce `robots.txt` and `sitemap.xml`, protect the admin layout, and expose admin route handlers. Server-side Supabase access uses the authenticated request cookies and anon key.

### Database responsibilities

Supabase PostgreSQL stores customer profiles, published/draft portrait and course content, course modules and lessons, student lesson progress, and the enrollment schema. RLS policies constrain access by authenticated user or admin role.

### External services

- Supabase Auth, PostgreSQL, and Storage are external runtime dependencies when configured.
- Portrait requests are handed to `https://wa.me/...` using the configured public business number.
- The built-in catalogue data references remote `images.unsplash.com` URLs. `next.config.js` allows that hostname for `next/image`.
- Some homepage content includes `mailto:hello@artbar.example` and placeholder social/hash links in the current UI.

## How ART BAR Works

### Public content

The public portrait and course pages call functions in `lib/cms/public.ts`. When Supabase credentials are unavailable, local data from `data/portraits.ts` and `data/courses.ts` is used. When Supabase is configured, published rows are mapped into the existing UI model; local data is still used as a fallback when no usable published rows are returned.

### Authentication and protected pages

Supabase Auth manages credentials and sessions. Browser clients use `@supabase/ssr` and the public anon key. The middleware checks the Supabase session for dashboard, profile, settings, and student paths. The dashboard and student layouts also perform a client-side session check and redirect unauthenticated visitors to `/login` with a `next` path.

The admin layout performs a server-side check with `requireAdmin()`: the request must have a Supabase user whose `profiles.role` is `admin`. Non-admin users are redirected to `/dashboard`.

### Portrait handoff

The website calculates and displays the portrait request details, but does not take payment. The customer submits the validated request to WhatsApp, where ART BAR manually confirms final details.

## Customer Portrait Ordering

The implemented flow is:

```text
/portraits
  -> /portraits/[slug]
  -> choose size, finish, and number of people
  -> /portraits/[slug]/order?size=...&finish=...&people=...
  -> enter customer details
  -> browser validation
  -> encoded wa.me WhatsApp URL
```

The order form in `components/portraits/PortraitOrderForm.tsx`:

- keeps the selected portrait from the route slug;
- accepts full name, WhatsApp number, optional email, address, city, state, pincode, and note;
- validates an Indian 10-digit WhatsApp number and six-digit pincode;
- validates an optional email address;
- preserves the selected size, finish, and people count from the portrait detail link;
- displays the estimated price and delivery range;
- creates a newline-separated message containing the portrait, options, customer details, price, address, and note;
- URL-encodes the message and opens `https://wa.me/<number>?text=<encoded-message>` in a new window.

No account is required for this flow. No payment is collected on the website.

## Portrait Pricing

The single pricing implementation is `calculatePortraitPrice()` in `data/portraits.ts`. Other components call this function rather than implementing a second formula.

Current source values are:

- Sizes: A5 (`0.8x`), A4 (`1x`), A3 (`1.5x`), and A2 (`2.1x`).
- Finishes: Graphite adds `0`, Charcoal adds `₹600`, Ink & wash adds `₹1,000`, and Colour pencil adds `₹1,400`.
- Additional people: each person after the first adds `₹1,200`.
- Calculation: `((base price + finish addition) * size multiplier) + additional people`, rounded to the nearest `₹50`.
- Invalid size or finish IDs fall back to A4 and Graphite respectively in the pricing function.
- Delivery uses the portrait lead-day range plus the selected finish's extra days. Charcoal adds 2 days, Ink & wash adds 3 days, and Colour pencil adds 4 days.
- Display formatting uses Indian digit grouping and the `₹` currency symbol.

The portrait detail page and WhatsApp order form both call the same function, so the displayed estimate and generated message use the same calculation path.

## Authentication

Authentication is implemented with Supabase Auth through `@supabase/ssr` and `@supabase/supabase-js`.

| Capability | Implementation |
|---|---|
| Register | `/register` calls `supabase.auth.signUp()` with full name metadata and an email callback to `/auth/callback` |
| Login | `/login` calls `supabase.auth.signInWithPassword()` |
| Logout | Dashboard and admin controls call `supabase.auth.signOut()` |
| Forgot password | `/forgot-password` calls `resetPasswordForEmail()` |
| Reset password | `/reset-password` checks the session and calls `updateUser()` |
| Callback | `/auth/callback` exchanges the Supabase auth code for a session and redirects to dashboard or reset password |
| Session protection | Middleware plus client-side protected layouts check the authenticated user |
| Customer profile | `profiles` stores full name, phone, address, city, state, and pincode |

The profile and settings aliases at `/profile` and `/settings` redirect to `/dashboard/profile` and `/dashboard/settings`.

## Online Courses

### Public course browsing

- `/courses` renders the public course catalogue.
- `/courses/[slug]` renders a published course detail page.
- Public course data includes title, descriptions, thumbnail, category, level, duration, instructor, instructor bio, learning outcomes, requirements, status, modules, and published lessons.
- Courses with status `Coming Soon` can be displayed publicly but are redirected away from student learning pages.

Course categories defined in `data/courses.ts` are Drawing Basics, Portrait Drawing, Advanced Portraits, Shading & Realism, and Creative Art. Course levels are Beginner, Intermediate, and Advanced.

### Course structure

A course contains modules, and each module contains ordered lessons. Lessons can have a title, slug, description, duration, video URL, text content, publication state, and order index. Local course data supplies the fallback curriculum; CMS data is mapped from `courses`, `course_modules`, and `course_lessons`.

## Student Learning

Student routes are protected by `ProtectedStudent` and the `/student` middleware matcher.

- `/student` shows the student learning dashboard and the current authenticated user's name.
- `/student/courses/[slug]` shows a course curriculum and progress indicator for an available course.
- `/student/courses/[slug]/lessons/[lessonSlug]` shows a lesson, practice content, completion control, and previous/next lesson navigation.
- `lib/student/progress.ts` reads and upserts `student_lesson_progress` rows for the authenticated user.
- When Supabase is not configured, progress falls back to browser `localStorage` under an ART BAR progress key.
- When Supabase is configured, completion is stored by user, course slug, and lesson slug under RLS.

The current lesson view contains a video placeholder. No video hosting or embedded video player is configured.

The `student_enrollments` table exists in the Phase 9 migration, but the current student UI does not create, read, or manage enrollment records. The current student dashboard therefore displays an empty course state rather than loading enrolled courses from that table.

## Admin CMS

Admin pages are protected by `app/admin/layout.tsx` and `requireAdmin()` in `lib/admin/server.ts`. Authorization is based on `profiles.role = 'admin'`; the database migration restricts allowed roles to `customer` and `admin` and adds a trigger to prevent ordinary users from escalating their own role.

Admin routes provide:

- dashboard counts for portraits and courses;
- portrait list, create, edit, publish/unpublish, and delete operations;
- course list, create, edit, publish/unpublish, and delete operations;
- module creation, deletion, editing, and ordering;
- lesson creation, deletion, editing, publication, and ordering;
- admin logout.

Admin API handlers are under `app/api/admin/` and perform a server-side admin check before database operations. They trim and length-limit text fields, validate required fields, normalize slugs, convert numeric values, filter course arrays, and return friendly error messages instead of raw database errors.

The current admin forms accept image and thumbnail URL fields. They do not call Supabase Storage upload APIs.

## Database Architecture

The migrations are in `supabase/migrations/` and define the following public tables:

| Table | Purpose | Important relationships |
|---|---|---|
| `profiles` | Customer profile and admin role data | `id` references `auth.users(id)` |
| `student_lesson_progress` | Per-user lesson completion | `user_id` references `auth.users(id)`; primary key is `(user_id, course_slug, lesson_slug)` |
| `portraits` | Portrait CMS records | Standalone catalogue rows with unique slugs |
| `courses` | Course CMS records | Parent of course modules |
| `course_modules` | Ordered course modules | `course_id` references `courses(id)` with cascade delete |
| `course_lessons` | Ordered module lessons | `module_id` references `course_modules(id)` with cascade delete |
| `student_enrollments` | Enrollment status records | `user_id` references `auth.users(id)` and `course_id` references `courses(id)`; unique per user/course |

Additional database objects include:

- `public.is_admin()` security-definer function used by RLS and admin authorization.
- `public.prevent_profile_role_escalation()` trigger function for protecting profile roles.
- `public.set_updated_at()` trigger function used by Phase 9 update triggers.
- `public.published_course_catalog` view containing published course rows.
- Unique constraints for content slugs and ordered course/module items.
- Indexes on `student_enrollments.user_id` and `student_enrollments.course_id`.

### Entity relationship overview

```mermaid
erDiagram
  AUTH_USERS ||--o| PROFILES : has
  AUTH_USERS ||--o{ STUDENT_LESSON_PROGRESS : owns
  AUTH_USERS ||--o{ STUDENT_ENROLLMENTS : receives
  COURSES ||--o{ COURSE_MODULES : contains
  COURSE_MODULES ||--o{ COURSE_LESSONS : contains
  COURSES ||--o{ STUDENT_ENROLLMENTS : includes

  PROFILES {
    uuid id PK
    text full_name
    text phone
    text role
  }
  PORTRAITS {
    uuid id PK
    text slug UK
    integer base_price
    boolean published
  }
  COURSES {
    uuid id PK
    text slug UK
    text title
    boolean published
  }
  COURSE_MODULES {
    uuid id PK
    uuid course_id FK
    integer order_index
  }
  COURSE_LESSONS {
    uuid id PK
    uuid module_id FK
    text slug
    boolean published
  }
  STUDENT_LESSON_PROGRESS {
    uuid user_id FK
    text course_slug
    text lesson_slug
    boolean completed
  }
  STUDENT_ENROLLMENTS {
    uuid id PK
    uuid user_id FK
    uuid course_id FK
    text status
  }
```

### Row Level Security

- Profiles: authenticated customers can read, insert, and update only their own profile.
- Student progress: authenticated users can read, insert, and update only their own progress.
- Portraits and courses: anyone can read published rows; admins can manage all rows.
- Course modules and lessons: public reads are limited to published course/content relationships; admins can manage them.
- Enrollments: authenticated users can read, create, and update their own rows; admins can manage all enrollment rows.
- Anonymous database table privileges are explicitly revoked for private profile, progress, and enrollment tables. Public CMS tables retain anonymous select access, with RLS limiting visible rows.

The migrations are safe-style additive migrations using `create table if not exists`, `create index if not exists`, and non-destructive policy/schema changes. A live Supabase project must still be configured and migrated before production use.

## Storage

Supabase Storage is configured by the Phase 9 migration with two public buckets:

| Bucket | Intended assets | Access |
|---|---|---|
| `portrait-images` | Portrait images | Public read; admin insert, update, and delete |
| `course-thumbnails` | Course thumbnail images | Public read; admin insert, update, and delete |

Each bucket is configured with a 5 MiB file-size limit and JPEG, PNG, WebP, and GIF MIME types. Storage object policies use `public.is_admin()` for administrative mutations.

The current application does not implement a browser upload flow. Admin CMS forms store image/thumbnail URLs in the content tables, and public pages render those URLs. Storage buckets and policies are database infrastructure ready for integration, not an active upload UI.

## Project Structure

```text
app/
  page.tsx                         Homepage
  layout.tsx                       Root metadata and JSON-LD
  globals.css                      Global styles
  icon.svg                         App icon
  portraits/                       Public portrait catalogue, detail, order, not-found
  courses/                         Public course catalogue, detail, not-found
  login/ register/                 Authentication screens
  forgot-password/ reset-password/ Password recovery screens
  auth/callback/                   Supabase auth callback route
  dashboard/                       Protected customer dashboard and subpages
  profile/ settings/               Redirect aliases to dashboard subpages
  student/                         Protected student dashboard and lesson routes
  admin/                           Protected admin CMS pages
  api/admin/                       Admin-only portrait, course, module, and lesson APIs
  robots.ts sitemap.ts             SEO crawler and sitemap metadata routes

components/
  auth/                            Auth forms and navigation
  layout/                          Header and footer
  hero/                            Homepage hero
  portraits/                       Catalogue, detail, ordering, and supporting sections
  courses/                         Course catalogue, detail, CTA, and curriculum UI
  student/                         Student dashboard, course, lesson, and progress UI
  dashboard/                       Customer dashboard, profile, settings, and logout UI
  admin/                           CMS shell, forms, lists, and curriculum manager
  editorial/                       Homepage editorial sections
  three/                           Three.js and React Three Fiber scenes
  ui/                              Shared reveal component

data/
  portraits.ts                     Local portrait data and pricing functions
  courses.ts                       Local course catalogue and curriculum
  india.ts                         Local India-related data

lib/
  cms/public.ts                    Published CMS reads with local fallback
  supabase/                        Browser and server Supabase clients
  admin/server.ts                  Admin authorization helpers
  student/progress.ts              Progress read/write hook
  config.ts                        Public WhatsApp configuration

supabase/migrations/                PostgreSQL tables, policies, functions, and storage setup
scripts/                            Production data seed script
next.config.js                      Remote image hostname configuration
middleware.ts                       Auth session refresh and protected-path redirect
.env.example                       Environment variable names and placeholders
```

There is no `public/` directory in the current repository. Remote artwork is referenced from application data and homepage components.

## Routes

### Public routes

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Homepage with hero, portraits, classes, editorial sections, and footer |
| `/portraits` | Public | Portrait catalogue |
| `/portraits/[slug]` | Public | Portrait detail, gallery, options, pricing, and order CTA |
| `/portraits/[slug]/order` | Public | Portrait customer details form and WhatsApp handoff |
| `/courses` | Public | Course catalogue |
| `/courses/[slug]` | Public | Course detail and curriculum preview |
| `/login` | Public | Login |
| `/register` | Public | Account registration |
| `/forgot-password` | Public | Password reset request |
| `/reset-password` | Public | Set a new password after callback |
| `/auth/callback` | Public callback | Exchange Supabase auth code for a session |
| `/robots.txt` | Public | Generated crawler rules and sitemap reference |
| `/sitemap.xml` | Public | Generated public URL sitemap |

Dynamic portrait and course not-found pages are defined for invalid slugs.

### Authenticated customer routes

| Route | Access | Purpose |
|---|---|---|
| `/dashboard` | Authenticated | Customer account overview |
| `/dashboard/profile` | Authenticated | Edit customer profile details |
| `/dashboard/settings` | Authenticated | Account settings panel |
| `/profile` | Authenticated redirect | Redirects to `/dashboard/profile` |
| `/settings` | Authenticated redirect | Redirects to `/dashboard/settings` |

### Student routes

| Route | Access | Purpose |
|---|---|---|
| `/student` | Authenticated | Student learning dashboard |
| `/student/courses/[slug]` | Authenticated | Course curriculum and completion progress |
| `/student/courses/[slug]/lessons/[lessonSlug]` | Authenticated | Lesson content, completion, and navigation |

### Admin routes

| Route | Access | Purpose |
|---|---|---|
| `/admin` | Admin profile role | CMS overview counts |
| `/admin/portraits` | Admin profile role | Portrait list and management entry point |
| `/admin/portraits/new` | Admin profile role | Create portrait |
| `/admin/portraits/[id]/edit` | Admin profile role | Edit portrait |
| `/admin/courses` | Admin profile role | Course list and management entry point |
| `/admin/courses/new` | Admin profile role | Create course |
| `/admin/courses/[id]/edit` | Admin profile role | Edit course |
| `/admin/courses/[id]/lessons` | Admin profile role | Manage modules and lessons |

### Admin API routes

| Route | Methods | Purpose |
|---|---|---|
| `/api/admin/portraits` | `GET`, `POST` | List and create portraits |
| `/api/admin/portraits/[id]` | `GET`, `PATCH`, `DELETE` | Read, update, and delete a portrait |
| `/api/admin/courses` | `GET`, `POST` | List and create courses |
| `/api/admin/courses/[id]` | `GET`, `PATCH`, `DELETE` | Read, update, and delete a course |
| `/api/admin/courses/[id]/lessons` | `POST`, `PATCH`, `DELETE` | Manage course modules and lessons |

## Environment Variables

The application reads the following variables. Never commit real values to `.env.example` or this README.

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_ART_BAR_WHATSAPP_NUMBER` | Production recommended | Public ART BAR WhatsApp number in international format without `+`, spaces, or punctuation. Defaults in code to `919999999999` if absent. |
| `NEXT_PUBLIC_SUPABASE_URL` | Required for Supabase features | Supabase project URL used by browser, server, middleware, auth callback, CMS, admin, and progress code. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Required for Supabase features | Public Supabase anon key used with RLS. It is intended to be exposed to the browser; it is not a service-role key. |
| `NEXT_PUBLIC_SITE_URL` | Production recommended | Public origin used for canonical metadata, `robots.txt`, and `sitemap.xml`. Defaults to `http://localhost:3000`. |
| `SUPABASE_URL` | Seed script alternative | Optional non-public alternative to `NEXT_PUBLIC_SUPABASE_URL` for `npm run seed:prod`. |
| `SUPABASE_SERVICE_ROLE_KEY` | Required only for production seed | Server/CLI-only Supabase service-role key used by `scripts/seed-production-data.mjs`. Never expose it to browser code or use it as a `NEXT_PUBLIC_` variable. |

The checked-in `.env.example` contains the four `NEXT_PUBLIC_` variables. The two seed-only variables are read by the script but are intentionally not placed in `.env.example`.

## Installation

The repository uses npm and includes `package-lock.json`.

```bash
npm install
```

Create a local environment file from the checked-in example and set the values required for the features you want to use:

```bash
copy .env.example .env.local
```

On macOS/Linux, the equivalent is:

```bash
cp .env.example .env.local
```

At minimum, set the Supabase URL and anon key for Auth, protected areas, CMS reads, admin access, and database-backed progress. Set the WhatsApp number before using portrait ordering in a real environment.

## Running the Project

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Without Supabase variables, public local fallback content can render, but Auth, protected routes, database CMS access, admin access, and Supabase-backed progress are unavailable. The WhatsApp configuration also has a development fallback, which should be replaced before production use.

## Available Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Serve the existing production build |
| `npm run lint` | Run `next lint` |
| `npx tsc --noEmit` | Run TypeScript checking; this is not currently a package script |
| `npm run seed:prod` | Upsert local portrait/course data into Supabase using seed-only credentials |

The seed command requires `SUPABASE_SERVICE_ROLE_KEY` and either `SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_URL`. With no credentials it exits safely with a skip message.

## Production Build

Run:

```bash
npm run build
npm run start
```

A successful build compiles the Next.js application, runs Next.js lint/type validation as part of the build, generates static pages where configured, and prepares the server output for `next start` or a compatible deployment platform. A successful local build does not prove that a remote Supabase project, Auth configuration, RLS policy set, storage policy set, or production domain is configured correctly.

## Deployment

The application is compatible with a standard Next.js deployment and can be deployed to Vercel, but no Vercel project file or deployment configuration is included. Deployment has not been performed by this repository.

Before deploying:

1. Apply the SQL migrations in `supabase/migrations/` to the target Supabase project.
2. Confirm Auth redirect URLs include the production `/auth/callback` URL.
3. Configure production `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_ART_BAR_WHATSAPP_NUMBER`, and `NEXT_PUBLIC_SITE_URL`.
4. Keep `SUPABASE_SERVICE_ROLE_KEY` only in a protected seed/deployment environment if seeding is required.
5. Run `npm run seed:prod` only from a trusted environment.
6. Run `npm run build` and validate public, authenticated, and admin flows against the real Supabase project.
7. Confirm the production domain, sitemap, image URLs, and WhatsApp business number.

No paid service, domain, payment provider, or Vercel project is configured by this repository.

## Security

Current security controls include:

- Supabase Auth for credential and session management.
- Middleware and protected layouts for authenticated customer/student routes.
- Server-side admin role checks for admin pages and API handlers.
- RLS policies for profiles, student progress, CMS content, and enrollments.
- A database role constraint and trigger preventing ordinary users from assigning themselves the admin role.
- Server-side admin API authorization before database mutations.
- Basic server-side input trimming, length limits, required-field checks, numeric validation, and array filtering in admin APIs.
- No service-role key in browser application code.
- Friendly API error messages rather than raw database errors.
- Storage MIME type and size configuration in the Phase 9 bucket definitions.

Production considerations:

- Apply and verify migrations in the actual Supabase project; they have not been executed against a live project in this workspace.
- Configure Supabase Auth redirect URLs and email behavior for the production origin.
- Keep the service-role key outside browser variables and outside committed files.
- Verify Storage policies and actual object paths before enabling an upload UI.
- Review the existing dependency audit advisories before production deployment. The current Next.js/Supabase/PostCSS dependency set has known npm audit findings, and automatic remediation would require a planned framework upgrade.
- Validate authentication, RLS, admin authorization, and storage access with real test accounts.

## Testing and Verification

The repository does not contain a dedicated automated test suite or browser end-to-end test configuration.

The useful available checks are:

```bash
npx tsc --noEmit
npm run lint
npm run build
```

A local production smoke test can be performed with `npm run start` after a successful build. Live Supabase database, Auth, RLS, storage, admin persistence, and authenticated student flows require configured external services and test accounts. Browser responsive, console, hydration, and accessibility verification also require a browser test setup or manual browser testing.

## Current Status

### Implemented

- Next.js App Router application and global styling.
- Public homepage, portrait catalogue/detail/order flow, course catalogue/detail flow, authentication screens, customer dashboard, student lesson UI, and admin CMS pages.
- Supabase Auth client/server integration and protected route checks.
- Local portrait/course fallback data.
- Published CMS reads for portraits and courses.
- Customer profiles, progress persistence schema, CMS schema, RLS policies, admin role checks, enrollment schema, and Storage bucket policies in migrations.
- WhatsApp-only portrait order handoff with shared pricing logic.
- Production seed script using safe upserts.
- Metadata, JSON-LD, robots, and sitemap routes.

### Requires configuration or live testing

- Supabase project URL and anon key.
- Production Auth redirect/email configuration.
- Applying migrations to a live Supabase project.
- Production seed execution with a protected service-role key.
- Real admin account and role assignment.
- Live RLS and Storage policy verification.
- Production WhatsApp number and site URL.
- Browser-based responsive, accessibility, hydration, and console testing.

### Not currently implemented

- Online payments and payment webhooks.
- In-application student enrollment creation or enrollment management.
- Admin browser upload flow to Supabase Storage.
- Video hosting or a video lesson player.
- Automated tests and browser end-to-end test suite.
- Vercel deployment configuration or an actual deployment.

## Known Limitations

- Public content falls back to local TypeScript data when Supabase is unavailable or returns no usable mapped published data. This improves local resilience but means local and production content can diverge.
- The student dashboard currently shows an empty course state and does not consume the `student_enrollments` table.
- Course lessons show a video placeholder; lesson text and completion behavior are available, but no video provider is configured.
- Admin image fields store URLs rather than uploading files to the configured Storage buckets.
- The production seed script can populate CMS content, but it does not create users, assign admin roles, or create student enrollments.
- No automated application test suite is present.
- Live Supabase behavior and browser-level QA require external configuration not included in the repository.
- The dependency tree has known npm audit findings. Upgrading Next.js or related dependencies should be planned and regression-tested rather than applying a breaking automatic fix.
- The repository has no declared license file.

## Future Development

Future work should be driven by confirmed product requirements and production priorities. The clearest current integration tasks are connecting the existing enrollment schema to a real enrollment workflow, connecting the existing Storage buckets to an authenticated admin upload flow, adding a real lesson video provider, and adding automated browser/database integration coverage. None of these are part of the current implementation.

## License

No license file or license declaration is currently present in the repository. Treat the codebase as unlicensed unless the project owner adds a license separately.
