# Authentication Architecture

## 1. BFF Proxy Security Model

Browser clients **never** call the upstream backend API directly. Every authentication and resource request flows through same-origin Next.js Route Handlers (`/api/auth/*` and `/api/proxy/*`):

```
Browser (RTK Query / React)
   │  same-origin HTTP + HttpOnly cookies + x-csrf-token + x-correlation-id
   ▼
Next.js BFF Route Handlers (src/app/api/*)
   │  server-only Axios (serverRawRequest / serverApiClient) + allowlisted headers
   ▼
Upstream NestJS Backend (/api/v1/*)
```

### Why BFF Proxy?

1. **Zero Secret Exposure**: `BACKEND_API_URL` and optional `INTERNAL_API_KEY` remain server-only and are never exposed via `NEXT_PUBLIC_*`.
2. **HttpOnly Cookie Protection**: `access_token` and `refresh_token` are stored strictly as `HttpOnly`, `SameSite=Lax` cookies (`Secure` in production) — never in `localStorage`, `sessionStorage`, or Redux state.
3. **Local HTTP Compatibility**: The inspected backend hardcodes `Secure` on `Set-Cookie`. The BFF normalizes cookie `Secure` flags to `NODE_ENV === "production"` so local `http://localhost:3000` development works cleanly without weakening production security.
4. **Double-Submit CSRF Enforcement**: Mutating proxy requests (`POST`, `PUT`, `PATCH`, `DELETE`) verify `x-csrf-token` against the `csrf_token` cookie using `crypto.timingSafeEqual`.

---

## 2. Authentication & Refresh Lifecycle

### Initial Login & Registration (Default: `nest-js-boilerplate` Credentials + RBAC)

1. `LoginPage` (`/login`) renders `LoginForm` (`email` + `password`) backed by `POST /api/auth/login` -> upstream `POST /api/v1/auth/login`.
2. `RegisterPage` (`/register`) renders `RegisterForm` backed by `POST /api/auth/register` -> upstream `POST /api/v1/auth/register` (normalizing `name` -> `firstName`/`lastName` and omitting `confirmPassword`).
3. Upstream issues `access_token` (15m, `HttpOnly`), `refresh_token` (7d, `HttpOnly`), and `csrf_token` (7d, readable for `x-csrf-token`). The BFF strips raw tokens from JSON responses (`sanitizeAuthPayload`) so tokens never enter browser JS state.
4. `authApi` populates Redux `auth.user` (`roles`, `permissions`, `authMode: "credentials"`) and broadcasts `LOGIN` across browser tabs; `POST /api/auth/logout` revokes the upstream session (`POST /api/v1/auth/logout`) and clears BFF cookies.
5. `POST /api/auth/forgot-password` and `POST /api/auth/reset-password` proxy password recovery flows.

### Optional PIN Flow (`BACKEND_SUPPORTS_CREDENTIALS_AUTH="false"`)

1. `PinLoginForm` checks `GET /api/auth/check-pin` -> upstream `GET /api/v1/auth/check-pin`.
2. If `hasPin: false`, user sets a 4–6 digit PIN via `POST /api/auth/setup`.
3. User signs in via `POST /api/auth/verify` -> upstream `POST /api/v1/auth/verify` (throttled + IP lockout protected).
4. Client fetches `GET /api/auth/me` to populate Redux `auth.user` and broadcasts `LOGIN` to other tabs.

### Automatic Token Refresh (`baseQueryWithReauth`)

- Implemented in `src/lib/api/base-query-with-reauth.ts`.
- When an API call returns `401 Unauthorized` (and the request URL is NOT in `AUTH_NO_REFRESH_PATHS`), an async mutex (`activeRefreshPromise`) ensures **only one** `POST /api/auth/refresh` request runs even if multiple queries fail concurrently.
- On refresh success, cookies are rotated by the BFF and all waiting queries retry their original request **once**.
- On refresh failure, cookies are cleared, Redux auth state resets (`clearAuthSession`), and `LOGOUT` is broadcast across browser tabs.

### Server-Side Session Verification

- `src/proxy.ts` (Next.js 16 Proxy convention) attaches `x-correlation-id` and security headers. It **never** treats cookie presence as proof of authentication.
- Protected layouts and pages (`src/app/(dashboard)/layout.tsx`, `src/app/(dashboard)/dashboard/page.tsx`) call `requireServerSession()` inside `<Suspense>` (required by Next.js 16 `cacheComponents`).
- `getServerSession()` in `src/lib/auth/server-session.ts` verifies the session against a real `JwtAuthGuard`-protected backend endpoint (`GET /api/v1/auth/me` when `BACKEND_HAS_ME_ENDPOINT=true`, otherwise `GET /api/v1/settings`), intentionally ignoring the backend's unguarded `GET /api/v1/auth/validate`.

### Multi-Tab Logout Synchronization

- `src/lib/auth/multi-tab-sync.ts` uses `BroadcastChannel` (`app_auth_sync_channel`) with a `localStorage` `storage` event fallback so signing out in one tab clears Redux/RTK Query caches and redirects all open tabs to `/login`.

---

## 3. Adapting to Email/Password & RBAC Backends

When connecting a backend that implements `/auth/login`, `/auth/register`, `/auth/forgot-password`, and `/auth/me`:

1. Set `BACKEND_SUPPORTS_CREDENTIALS_AUTH="true"` and `BACKEND_HAS_ME_ENDPOINT="true"` in `.env.local`.
2. Return `{ success: true, data: AuthUser }` (with `roles` and `permissions`) from `GET /api/v1/auth/me`.
3. Use `useHasRole`, `useHasPermission`, `usePermissions`, and `<PermissionGate>` to gate UI actions.
