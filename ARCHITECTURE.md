# Architecture Overview

## Core Architectural Principles

1. **Feature-Based Modularity + Co-Location**:
   - `src/features/*` isolates domain APIs, Zod schemas, hooks, types, and UI components.
   - Significant components use co-located folders (`ComponentName.tsx`, `ComponentName.types.ts`, `ComponentName.test.tsx`, `index.ts`).
2. **Design System Reuse (`@workspace/ui-components`)**:
   - All UI primitives (`Button`, `Input`, `PasswordInput`, `NumberInput`, `Select`, `Card`, `FormSection`, `Navbar`, `Sidebar`, `StatCard`, `KeyValueList`, `ErrorState`, `EmptyState`, `Skeleton`, `Alert`, `useToast`) come directly from `@workspace/ui-components`.
   - Application-level composites live in `src/components/{layouts,feedback,shared}`.
3. **Strict Server/Client Boundary**:
   - Server-only secrets, `BACKEND_API_URL`, Axios calls, and Next.js `cookies()` live behind `import "server-only"` (`src/lib/api/server-api-client.ts`, `src/lib/api/bff-helpers.ts`, `src/lib/auth/server-session.ts`).
   - Client Components communicate only with same-origin `/api/*` BFF endpoints via RTK Query.
4. **Per-Request Redux Store (`makeStore`)**:
   - `StoreProvider` uses `useRef` to create one client store per browser mount and never shares a global mutable store across server requests.
   - Server state lives in RTK Query (`baseApi`); Redux slices (`auth`, `ui`) hold only genuine client-side state (never tokens).
5. **Next.js 16 `cacheComponents` & `proxy.ts`**:
   - Uses `src/proxy.ts` (replacing deprecated `middleware.ts`) for locale negotiation/redirection (`/[locale]/...`), correlation IDs, and security headers.
   - Dynamic session/cookie reads inside layouts/pages are wrapped in `<Suspense>` boundaries for full compatibility with `cacheComponents: true`.
6. **Internationalization & Localization (`src/i18n/`)**:
   - Sub-path routing under `src/app/[locale]/` with `generateStaticParams` for prerendering, dynamic `<html lang={locale} dir={dir}>` (`ltr`/`rtl`), typed JSON dictionaries (`en`, `hi`, `es`, `ar`), `next/root-params` server lookup, `I18nProvider` + `useI18n` for Client Components, `Intl` formatters, and a shared `LocaleSwitcher` persisted via the `NEXT_LOCALE` cookie.

## Directory Map

```
src/
├── app/                # Next.js App Router [locale] pages/layouts and /api BFF Route Handlers
├── components/         # App-level layouts, feedback fallbacks, permission gates, LocaleSwitcher, UI barrel
├── config/             # Zod-validated client & server env + route constants
├── constants/          # Auth cookie names, headers, timeout constants
├── features/           # Self-contained domain modules (auth, example)
├── hooks/              # Shared React hooks (useDebounce)
├── i18n/               # Locale config, JSON dictionaries, typed translator, routing, server & client providers
├── lib/                # Core infrastructure: api, auth, errors, logger, utils, validations
├── providers/          # StoreProvider + AppProviders (I18nProvider, ThemeProvider, ErrorBoundary, AuthSync)
├── store/              # makeStore, rootReducer, rootMiddleware, and feature-grouped slices (auth/, ui/)
├── styles/             # Tailwind / global CSS
├── types/              # Shared TypeScript contracts
└── proxy.ts            # Next.js 16 request proxy
```
