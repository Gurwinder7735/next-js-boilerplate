# API Architecture & Usage Guide

## 1. Client vs Server Fetching

| Use Case                                      | Mechanism                                                        | File                               |
| --------------------------------------------- | ---------------------------------------------------------------- | ---------------------------------- |
| Interactive client queries & mutations        | RTK Query (`baseApi.injectEndpoints`) via `/api/*` BFF           | `src/lib/api/root-api.ts`          |
| Protected Server Component / initial SSR data | `serverApiClient` (`server-only` Axios, uncached `no-store`)     | `src/lib/api/server-api-client.ts` |
| Public cacheable Server Component data        | `serverCachedFetch` (Next.js `fetch` with `revalidate` & `tags`) | `src/lib/api/server-api-client.ts` |

### When Server Component Fetching Is Preferable to RTK Query

- Enforcing route access before streaming protected content (`requireServerSession()`).
- Loading initial page data alongside auth checks on the server (avoiding client-side loading waterfalls).
- Rendering public/static catalog or configuration pages that benefit from `serverCachedFetch` + `revalidate`.

Use **RTK Query** for client mutations, optimistic/tag-invalidated updates, polling, search/filter interactivity, and shared client-side server-state caching.

---

## 2. Centralized Endpoints

All endpoint strings live in `src/lib/api/endpoints/`:

- `auth.endpoints.ts` (`BFF_AUTH_ENDPOINTS`, `BACKEND_AUTH_ENDPOINTS`)
- `user.endpoints.ts` (`USER_ENDPOINTS`)
- `example.endpoints.ts` (`EXAMPLE_BFF_ENDPOINTS`, `BACKEND_RESOURCE_ENDPOINTS`)

Never hardcode URLs inside components or hooks.

---

## 3. How to Add a New API Endpoint & Feature

1. **Add endpoint constants** to `src/lib/api/endpoints/<domain>.endpoints.ts` and export from `src/lib/api/endpoints/index.ts`:
   ```ts
   export const ORDERS_BFF_ENDPOINTS = {
     LIST: "/proxy/orders",
     DETAIL: (id: string) => `/proxy/orders/${id}`,
   } as const;
   ```
2. **Add a tag type** (if needed) to `API_TAGS` in `src/lib/api/api.constants.ts` and `baseApi.tagTypes` in `src/lib/api/root-api.ts`.
3. **Create a feature folder** under `src/features/<feature>/`:
   - `types/<feature>.types.ts`
   - `schemas/<feature>.schemas.ts` (Zod schemas)
   - `api/<feature>.api.ts` calling `baseApi.injectEndpoints(...)`
   - `hooks/`, `utils/`, `components/<ComponentName>/`
   - `index.ts`
4. **Error Normalization**:
   - All HTTP/network/timeout errors normalize into `AppError` (`src/lib/errors/app-error.ts`).
   - Use `getUserFriendlyErrorMessage(err)` for `Alert` / `useToast()` messages and `extractFieldValidationErrors(err)` to map backend Zod `details` into React Hook Form `setError`.

---

## 4. Admin Step-Up Header (`x-admin-confirm`)

For backend endpoints guarded by `AdminTokenGuard`, pass the single-use confirmation token via `x-admin-confirm` header in RTK Query `headers` or `serverApiClient(..., { adminConfirmToken })`. The BFF proxy forwards `x-admin-confirm` safely.
