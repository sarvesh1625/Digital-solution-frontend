# Agency website (frontend + admin dashboard)

**Stack:** Next.js 16 (App Router, server rendering + incremental revalidation) · React 19 · TypeScript · hand-written responsive CSS design system (no UI framework) · Google Fonts via `next/font` (Fraunces + Inter).

## Run it locally

Start the backend first (see the backend zip), then:

```bash
npm install
cp .env.example .env.local   # already included; edit placeholders
npm run dev                  # http://localhost:3000
```

- Website: `http://localhost:3000`
- Admin dashboard: `http://localhost:3000/admin/` (sign in with the admin from the backend `.env`)

Production build: `npm run build && npm start`. If the API isn't reachable during the build, pages fall back to bundled starter content so the build still succeeds; once the API is up, CMS changes appear within 60 seconds.

Deploys to Vercel, Netlify or any Node host. Set `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_API_URL`.

## Pages (as specified in the blueprint)

`/` · `/services/` · `/website-development/` · `/mobile-app-development/` · `/digital-marketing/` · `/seo/` · `/social-media-management/` · `/paid-advertising/` · `/branding/` · `/industries/` · `/work/` · `/case-studies/[slug]/` · `/about/` · `/process/` · `/pricing-or-packages/` · `/insights/` + `/insights/[slug]/` · `/contact/` · `/privacy-policy/` · `/terms/` · `/cookie-policy/` · `sitemap.xml` · `robots.txt`

Every service page follows the blueprint's standard layout: outcome-led hero, who it's for, scope with inclusions/exclusions, process with phases and client responsibilities, relevant work, FAQs (with FAQ schema), related services and a short enquiry form. The social media page includes the clearly labelled **content calendar demo**.

## Features

- Sticky header with accessible mega-menu (keyboard, Escape, focus states) and a full-screen mobile menu; announcement bar; skip link
- Enquiry forms with inline validation, error summary, honeypot + time-trap spam controls, consent capture, success confirmation and reference number; variants for call requests, proposal requests, "discuss a similar project" and checklist downloads
- First-touch attribution: UTM params, landing page and referrer are stored with each lead
- Cookie consent banner; Google Analytics 4 loads **only after consent**; lead, CTA, call, email and WhatsApp click events
- Searchable, filterable work gallery (Websites, E-commerce, Web Apps, Mobile Apps, SEO, Paid Campaigns, Social Media, Branding)
- SEO: unique titles/descriptions, canonical URLs, Open Graph, breadcrumbs, XML sitemap, robots rules, noindex on `/admin`, Organization/Service/Article/FAQ/BreadcrumbList structured data (placeholders are left out of schema)
- Performance: static/ISR pages, self-hosted fonts, SVG visuals, no client JS on most content
- Accessibility (WCAG 2.2 AA target): semantic headings, labelled controls, visible focus, reduced-motion support, AA-contrast palette
- Floating WhatsApp/call buttons appear only when real numbers are configured; social icons only when URLs are set (no dead links)
- No invented proof: the homepage shows a capabilities strip, testimonials render only when approved ones exist in the CMS, case-study results show only verified metrics with source and period

### Admin dashboard (`/admin`)

Overview (lead KPIs, pipeline, sources, follow-up reminders) · Leads & CRM (**+ Add lead** for phone/WhatsApp/referral/walk-in leads, stages, owner, qualification, **follow-up reminders** with Done / +1h / Tomorrow snooze, notes timeline, CSV export, privacy deletion). The sidebar shows a badge with overdue and due-today reminders, and a pop-up (plus optional desktop notification) appears when a reminder falls due while the dashboard is open · Projects · Case-study editor (permission checkbox, verified-metrics editor) · Content (insights, pages, FAQs, team, testimonials) · Users & roles · Audit log · Settings · My account (password + MFA setup).

## Replace before launch

1. `.env.local`: `NEXT_PUBLIC_AGENCY_NAME`, phone, email, address, WhatsApp, social URLs, GA4 ID, booking URL (Cal.com/Calendly; without one the site shows a request-a-call form instead of fake availability).
2. `src/app/(site)/pricing-or-packages/page.tsx`: replace `[PRICE]`.
3. Case-study thumbnails are illustrations. Add real, compressed screenshots and pass `image` to `CaseThumb`.
4. Add real team profiles and approved testimonials in the admin.
5. Legal pages are templates. Have counsel review them.
6. Logo: `public/logo.svg`, `public/favicon.svg` and the "G" mark in `src/components/Header.tsx`.

## Project structure

```
src/app/(site)/      public pages
src/app/admin/       admin dashboard (client-side, talks to the API with a bearer token)
src/components/      Header, Footer, EnquiryForm, WorkGallery, SocialCalendarDemo, ...
src/lib/             site config, service/industry content, API client, SEO helpers
```
