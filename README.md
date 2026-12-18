# Next.js Enterprise Frontend Boilerplate

Reusable, production-grade Next.js 16 (App Router) frontend foundation built with strict TypeScript, Redux Toolkit + RTK Query, Next.js BFF Proxy Route Handlers, React Hook Form + Zod, `@workspace/ui-components`, and Vitest + React Testing Library + MSW.

## Quick Start (With `nest-js-boilerplate`)

```bash
cp .env.example .env.local
npm install
npm run dev
```

By default, `BACKEND_API_URL` points to `http://localhost:4000` with `BACKEND_SUPPORTS_CREDENTIALS_AUTH="true"` and `BACKEND_HAS_ME_ENDPOINT="true"`, matching the sibling [`nest-js-boilerplate`](../nest-js-boilerplate) backend out of the box.

## Available Scripts

| Script                                    | Description                                                     |
| ----------------------------------------- | --------------------------------------------------------------- |
| `npm run dev`                             | Start Next.js development server                                |
| `npm run build`                           | Build production bundle                                         |
| `npm run start`                           | Start production server                                         |
| `npm run typecheck`                       | Run TypeScript (`tsc --noEmit`)                                 |
| `npm run lint`                            | Run ESLint                                                      |
| `npm run format` / `npm run format:check` | Format or verify files with Prettier                            |
| `npm test` / `npm run test:coverage`      | Run Vitest unit & component tests (with v8 coverage thresholds) |

## How API Requests Route (Guide for AI Agents)

Not all API requests follow the same path — routing depends on whether the call runs on the **browser** or on the **Next.js server**:

### 1. Client-Side Calls (Browser / RTK Query) → Go Through `src/app/api/`

- **Auth endpoints** call dedicated BFF Route Handlers in `src/app/api/auth/*` (`/api/auth/login`, `/api/auth/register`, `/api/auth/refresh`, `/api/auth/logout`, `/api/auth/me`, `/api/auth/forgot-password`, `/api/auth/reset-password`, plus optional PIN routes `/api/auth/verify`, `/api/auth/setup`, `/api/auth/check-pin`) so the Next.js server can forward/normalize `HttpOnly` + `csrf_token` cookies, strip raw tokens from browser JSON payloads, enforce session checks, and revoke sessions cleanly on logout.
- **All other feature/resource APIs** call the single catch-all proxy `src/app/api/proxy/[...path]/route.ts` (`/api/proxy/<backend-path>`), which validates double-submit CSRF (`x-csrf-token`), forwards only allowlisted headers and cookies, injects `x-correlation-id`, and proxies `GET`, `POST`, `PUT`, `PATCH`, and `DELETE` to `${BACKEND_API_URL}/api/${API_VERSION}/...`.
- **No per-resource Route Handler needed**: Because `[...path]/route.ts` is a catch-all proxy, adding a new backend resource (e.g. `/proxy/orders`, `/proxy/suppliers`) in `src/lib/api/endpoints/` works automatically without creating new files under `src/app/api/`.

### 2. Server-Side Calls (Server Components / Server Actions) → Call Backend Directly

- Server Components (such as `src/app/(dashboard)/dashboard/page.tsx`) and `getServerSession()` (`src/lib/auth/server-session.ts`) already execute on the Next.js server.
- They skip `src/app/api/` and call `${BACKEND_API_URL}/api/${API_VERSION}/...` directly via `serverApiClient` (`server-only` Axios, `no-store` for private data) or `serverCachedFetch` (public cacheable reads), avoiding an unnecessary extra HTTP hop.
- Under Next.js 16 (`cacheComponents: true`), wrap Server Components that read `cookies()` or `getServerSession()` inside a `<Suspense>` boundary.

### 3. When to Bypass or Extend `src/app/api/proxy/[...path]`

- **Multipart file uploads (`multipart/form-data`) or binary/PDF/CSV downloads**: `src/app/api/proxy/[...path]/route.ts` expects JSON payloads (`JSON.parse` + `NextResponse.json`). For large uploads/downloads, add a dedicated streaming Route Handler or use short-lived backend-signed storage URLs (e.g. S3/GCS presigned URLs).
- **WebSockets / real-time streams (SSE)**: Long-lived socket connections should connect directly to the backend/realtime gateway (optionally exchanging a short-lived auth ticket via the BFF).

## Core Conventions for AI Agents

- **UI Components (`@workspace/ui-components`)**: Always use components from `@workspace/ui-components` (and `@workspace/ui-components/icons`). Do not create duplicate primitive UI components.
- **Centralized Endpoints**: Define all API paths in `src/lib/api/endpoints/` and wrap them with `baseApi.injectEndpoints(...)` in `src/features/<feature>/api/`. Never hardcode URLs inside components.
- **Feature-Wise Store Slices**: Global client state lives under `src/store/slices/<slice>/` with co-located `<slice>.slice.ts`, `<slice>.selectors.ts`, `<slice>.types.ts`, `<slice>.slice.test.ts`, and `index.ts`. Never store tokens in Redux or `localStorage`.
- **Next.js 16 Proxy (`src/proxy.ts`)**: `src/proxy.ts` replaces deprecated `middleware.ts`, handles locale negotiation/redirection (`/[locale]/...`) for page routes while leaving `/api/*` untouched, and attaches correlation/security headers — never treat cookie existence as proof of authentication.
- **Localization (`src/i18n/`)**: Supports `en`, `hi`, `es`, and `ar` (RTL) via `src/app/[locale]/`, typed dictionaries in `src/i18n/dictionaries/*.json`, `getServerI18n` on the server, `useI18n` / `useTranslations` on the client, and `<LocaleSwitcher />` with `NEXT_LOCALE` cookie persistence.

## Documentation Index

- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — Layering, Redux store isolation, Next.js 16 `cacheComponents` & `proxy.ts`
- [`docs/BACKEND_INTEGRATION.md`](./docs/BACKEND_INTEGRATION.md) — Phase 0 analysis of the inspected NestJS backend & documented gaps
- [`docs/AUTHENTICATION.md`](./docs/AUTHENTICATION.md) — BFF proxy cookie lifecycle, CSRF, `baseQueryWithReauth` mutex, RBAC, multi-tab sync
- [`docs/API_GUIDE.md`](./docs/API_GUIDE.md) — Adding features/endpoints, SSR vs RTK Query, error normalization
- [`docs/TESTING.md`](./docs/TESTING.md) — Vitest + RTL + MSW conventions and coverage thresholds
- [`CONTRIBUTING.md`](./CONTRIBUTING.md) — Code standards and verification workflow
