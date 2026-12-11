# Backend Integration Analysis

> **Default Paired Backend (`nest-js-boilerplate`) + Optional PIN Mode**  
> This boilerplate connects out of the box to the companion [`nest-js-boilerplate`](../../nest-js-boilerplate) backend (`http://localhost:4000/api/v1`, `BACKEND_SUPPORTS_CREDENTIALS_AUTH="true"`, `BACKEND_HAS_ME_ENDPOINT="true"`).  
> It also retains optional feature flags (`BACKEND_SUPPORTS_CREDENTIALS_AUTH="false"`, `BACKEND_HAS_ME_ENDPOINT="false"`) documented below from the Phase 0 inspection of `Milk-Dairy-Manager/development/apps/backend` (`:3001` PIN-only mode). No external reference files were modified.

---

## 0. Default Integration Contract (`nest-js-boilerplate` on Port `4000`)

| Area                    | Path / Behavior                                                                                                                                                       | Notes                                                                                                                                                                             |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Auth (`/api/v1/auth/*`) | `POST /register`, `POST /login`, `POST /refresh`, `POST /logout`, `GET /me`, `POST /forgot-password`, `POST /reset-password`, `GET /sessions`, `DELETE /sessions/:id` | Issues `HttpOnly` `access_token` (15m), `refresh_token` (7d), and `csrf_token` cookies + Bearer fallback; BFF strips raw tokens from JSON payloads before returning to browser JS |
| Registration Payload    | `{ email, password, firstName?, lastName? }`                                                                                                                          | BFF `/api/auth/register` and `authApi.registerWithCredentials` split `name` cleanly and strip `confirmPassword` to satisfy strict `forbidNonWhitelisted` validation               |
| Health Readiness        | `GET /api/v1/health`, `GET /api/v1/health/liveness`, `GET /api/v1/health/readiness`                                                                                   | Protected SSR `/dashboard` checks `/health/readiness` alongside `/auth/me`                                                                                                        |
| RBAC Resources          | `/api/v1/users`, `/api/v1/roles`, `/api/v1/permissions`, `/api/v1/files`, `/api/v1/jobs`                                                                              | Proxied through `/api/proxy/*` with double-submit `x-csrf-token` validation                                                                                                       |
| OpenAPI Codegen         | `npm run openapi:generate` in `nest-js-boilerplate`                                                                                                                   | Exports `openapi/openapi.json` for `openapi-typescript` generation in Next.js                                                                                                     |

---

## 1. Phase 0 Reference Backend Configuration (`Milk-Dairy-Manager`, PIN Mode)

- **Framework**: NestJS (`src/main.ts`, `src/app.module.ts`)
- **Global Prefix / API Versioning**: `api/v1` (`app.setGlobalPrefix("api/v1")`)
- **Default Port**: `3001` (`process.env.PORT || 3001`)
- **API Docs**: Swagger UI at `/api/docs`
- **CORS**: `origin: FRONTEND_URL || "http://localhost:3000"`, `credentials: true`
- **Security Middleware**: `helmet()`
- **Global Pipes**:
  - NestJS `ValidationPipe` (`whitelist: true`, `transform: true`, `forbidNonWhitelisted: true`, `enableImplicitConversion: true`)
  - Route-level `ZodValidationPipe` on auth and settings endpoints
- **Correlation Tracking**: `CorrelationIdMiddleware` reads `x-correlation-id` from incoming requests (or generates `crypto.randomUUID()`), echoes `x-correlation-id` on the HTTP response header, and attaches it to error responses.

---

## 2. Discovered API Endpoints

All routes are prefixed with `/api/v1`.

### 2.1 Authentication (`/api/v1/auth/*`)

| Method | Path                     | Guard / Throttle                                                             | Request Payload                                    | Success Response                                                                    |
| ------ | ------------------------ | ---------------------------------------------------------------------------- | -------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `POST` | `/api/v1/auth/setup`     | `ZodValidationPipe(setupPinSchema)`                                          | `{ pin: string, confirmPin: string }` (4–6 digits) | `{ success: true }`                                                                 |
| `POST` | `/api/v1/auth/verify`    | `ThrottlerGuard` (5/min) + IP Lockout + `ZodValidationPipe(verifyPinSchema)` | `{ pin: string }` (4–6 digits)                     | `{ success: true }` + sets `access_token`, `refresh_token`, `csrf_token` cookies    |
| `POST` | `/api/v1/auth/refresh`   | Reads `refresh_token` cookie                                                 | None (cookie-based)                                | `{ success: true }` + rotates `access_token`, `refresh_token`, `csrf_token` cookies |
| `POST` | `/api/v1/auth/lock`      | IP Lockout + `ZodValidationPipe(verifyPinSchema)`                            | `{ pin: string }`                                  | `{ success: true }` (no new cookies issued)                                         |
| `GET`  | `/api/v1/auth/check-pin` | Public                                                                       | None                                               | `{ hasPin: boolean }`                                                               |
| `GET`  | `/api/v1/auth/validate`  | **Unguarded** (see Section 8)                                                | None                                               | `{ valid: true }`                                                                   |

### 2.2 Settings (`/api/v1/settings/*`) — Protected by `JwtAuthGuard`

| Method  | Path                             | Request Payload                               | Success Response                            |
| ------- | -------------------------------- | --------------------------------------------- | ------------------------------------------- |
| `GET`   | `/api/v1/settings`               | None                                          | `{ success: true, data: Settings \| null }` |
| `PATCH` | `/api/v1/settings/weight-unit`   | `{ unit: "L" \| "kg" }`                       | `{ success: true, data: Settings }`         |
| `PATCH` | `/api/v1/settings/cycle-type`    | `{ type: "MONTHLY" \| "TEN_DAY" }`            | `{ success: true, data: Settings }`         |
| `PATCH` | `/api/v1/settings/fallback-rate` | `{ rate: number }` (`0..1000`, step `0.01`)   | `{ success: true, data: Settings }`         |
| `PATCH` | `/api/v1/settings/auto-lock`     | `{ minutes: number }` (int `1..60`)           | `{ success: true, data: Settings }`         |
| `PATCH` | `/api/v1/settings/backup-path`   | `{ path: string }` (`1..500` chars)           | `{ success: true, data: Settings }`         |
| `PATCH` | `/api/v1/settings/shop-identity` | `{ name?, address?, phone?, gstin?, fssai? }` | `{ success: true, data: Settings }`         |

### 2.3 Health (`/api/v1/health/*`)

| Method | Path                   | Purpose                                                |
| ------ | ---------------------- | ------------------------------------------------------ |
| `GET`  | `/api/v1/health`       | Full Terminus health check (MongoDB ping + disk space) |
| `GET`  | `/api/v1/health/live`  | Liveness probe                                         |
| `GET`  | `/api/v1/health/ready` | Readiness probe (MongoDB ping)                         |

---

## 3. Authentication & Refresh-Token Lifecycle

1. **PIN Setup / Verification**:
   - Backend hashes a 4–6 digit PIN with `bcrypt` (cost `12`) and persists `pinHash` on the singleton `Settings` document.
   - `POST /api/v1/auth/verify` checks `FailedAttemptService` for IP lockout, validates the PIN, resets attempts on success, and signs RS256 JWTs (`accessTtl: "15m"`, `refreshTtl: "7d"`) plus a random 32-byte hex `csrfToken`.
   - Failed verification increments IP failure count (`401 UNAUTHORIZED` with remaining attempts or `429 RATE_LIMITED` with retry minutes).
2. **Access Token Protection (`JwtAuthGuard`)**:
   - Reads `request.cookies?.access_token` (cookie-based, **not** `Authorization: Bearer`).
   - Verifies RS256 signature against `JWT_PUBLIC_KEY`.
   - Attaches decoded payload `{ sub: "user", type: "access" }` to `request.user`.
3. **Refresh Lifecycle (`POST /api/v1/auth/refresh`)**:
   - Reads `req.cookies?.refresh_token`.
   - Verifies RS256 signature and asserts `payload.type === "refresh"`.
   - Issues a fresh `access_token` (`15m`), `refresh_token` (`7d`), and `csrf_token` (`7d`).
   - Note: Rotation replaces cookies on the client, but old refresh tokens are not persisted/blacklisted on the server.
4. **Admin Step-Up Token (`AdminTokenGuard`)**:
   - Sensitive admin actions can require a single-use token passed in `x-admin-confirm`.
   - Verified via `AdminTokenService` and marked consumed in memory by `jti` (5-minute TTL). Missing header returns `403 FORBIDDEN` with `error.code = "ADMIN_CONFIRM_REQUIRED"`.

---

## 4. Cookie Configuration

Issued by `AuthController` (`verify` and `refresh`):

| Cookie Name     | `httpOnly` | `secure` | `sameSite` | `maxAge`         | `path` |
| --------------- | ---------- | -------- | ---------- | ---------------- | ------ |
| `access_token`  | `true`     | `true`   | `"lax"`    | `900000` (15m)   | `"/"`  |
| `refresh_token` | `true`     | `true`   | `"lax"`    | `604800000` (7d) | `"/"`  |
| `csrf_token`    | `false`    | `true`   | `"lax"`    | `604800000` (7d) | `"/"`  |

> **Local HTTP Development Implication:** Because the backend hardcodes `secure: true` on `Set-Cookie`, browsers over plain `http://localhost` (or cross-port requests) may reject or omit cookies depending on host rules. Routing all browser requests through the **Next.js BFF Proxy** allows the Next.js server to forward cookies cleanly to the backend and normalize `Set-Cookie` `Secure` flags based on `NODE_ENV === "production"` (while preserving `HttpOnly` and `SameSite=Lax`).

---

## 5. Standard Response & Error Formats

### Success Envelope

- Resource endpoints (`SettingsController`):
  ```json
  { "success": true, "data": { ... } }
  ```
- Auth status endpoints (`AuthController`): `{ "success": true }`, `{ "hasPin": boolean }`, `{ "valid": boolean }`.

### Error Envelope (`HttpExceptionFilter`)

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": {
      "pin": ["PIN must be 4-6 digits"]
    },
    "correlationId": "550e8400-e29b-41d4-a716-446655440000"
  }
}
```

### Observed Backend Error Codes

| HTTP Status | `error.code`                           | Notes                                                                   |
| ----------- | -------------------------------------- | ----------------------------------------------------------------------- |
| `400`       | `VALIDATION_ERROR`                     | `ZodValidationPipe` includes `details: Record<string, string[]>`        |
| `401`       | `UNAUTHORIZED`                         | Missing/invalid/expired `access_token` or `refresh_token`, or wrong PIN |
| `403`       | `FORBIDDEN` / `ADMIN_CONFIRM_REQUIRED` | Missing/invalid `x-admin-confirm` header                                |
| `404`       | `NOT_FOUND`                            | Resource missing                                                        |
| `409`       | `CONFLICT`                             | Conflict error                                                          |
| `429`       | `RATE_LIMITED`                         | `ThrottlerGuard` or `FailedAttemptService` IP lockout                   |
| `500`       | `INTERNAL_ERROR`                       | Unhandled server errors (stack trace suppressed)                        |

---

## 6. Frontend Integration Requirements (Next.js BFF Proxy Architecture)

To keep browser clients decoupled from backend origins, headers, and cookie quirks:

1. **Same-Origin Next.js BFF Proxy**:
   - Browser/RTK Query calls `/api/*` on the Next.js server — **never** the external backend URL directly.
   - `BACKEND_API_URL` stays server-only (never exposed via `NEXT_PUBLIC_*`).
2. **BFF Auth Endpoints (`/api/auth/*`)**:
   - `/api/auth/verify`, `/api/auth/setup`, `/api/auth/refresh`, `/api/auth/check-pin`, `/api/auth/logout`, `/api/auth/me` (plus extensible `/api/auth/login`, `/api/auth/register`, `/api/auth/forgot-password` contracts).
   - Server Route Handlers forward `access_token` / `refresh_token` / `csrf_token` cookies between browser and NestJS, normalize cookie attributes for local HTTP vs HTTPS production, and clear cookies on logout.
3. **BFF API Proxy (`/api/proxy/[...path]`)**:
   - Validates double-submit CSRF (`x-csrf-token` header matching `csrf_token` cookie) on mutating requests (`POST`, `PUT`, `PATCH`, `DELETE`).
   - Attaches/propagates `x-correlation-id` and `x-admin-confirm` (when provided).
   - Forwards only an allowlist of safe headers (`cookie`, `content-type`, `accept`, `x-correlation-id`, `x-admin-confirm`, `x-csrf-token`) — never blindly forwarding all incoming headers.
4. **RTK Query `baseQueryWithReauth`**:
   - Triggers `/api/auth/refresh` **only** on `401` responses (excluding auth endpoints like `/auth/verify`, `/auth/refresh`, `/auth/login`, `/auth/register`) using an async mutex to prevent concurrent refresh storms and infinite loops.

---

## 7. Missing Backend Capabilities & Documented Gaps

The following capabilities are **not yet implemented** in the inspected backend and must NOT be assumed on the backend without adding them there:

1. **No Email/Password Auth Endpoints**: No `/auth/login`, `/auth/register`, `/auth/forgot-password`, or `/auth/reset-password` routes exist in `AuthController` (current backend uses PIN auth `/auth/verify` and `/auth/setup`).
2. **No `/auth/logout` or Server-Side Token Revocation**: Refresh tokens are stateless RS256 JWTs (`payload.type === "refresh"`); there is no revocation table/blacklist. Next.js BFF `/api/auth/logout` clears cookies on the browser immediately.
3. **No `/auth/me` Endpoint or Multi-User RBAC**: JWT payload only encodes `{ sub: "user", type: "access" }`. There is no `User` model, `roles[]`, or `permissions[]` claim. The frontend boilerplate includes a full RBAC model (`usePermissions`, `useHasRole`, `useHasPermission`) and BFF `/api/auth/me` endpoint that verifies session health against a protected backend endpoint (`GET /api/v1/settings`) when `/auth/me` is absent, and transparently maps real user payloads once a backend provides `/auth/me`.
4. **`GET /api/v1/auth/validate` Is Unguarded**: In `auth.controller.ts`, `validateToken` lacks `@UseGuards(JwtAuthGuard)` and unconditionally returns `{ valid: true }`. **Frontend proxy/server session checks must NOT rely on `/auth/validate` for authentication.**
5. **No Backend CSRF Verification Guard**: Backend sets `csrf_token` cookie but does not validate `x-csrf-token` on mutating endpoints yet. The Next.js BFF enforces double-submit CSRF validation before proxying mutations.
6. **No Pagination Convention**: Inspected modules (`settings`, `auth`, `health`) are singleton/status endpoints without list pagination. The frontend defines a standard `PaginatedResponse<T>` / `PaginationParams` contract ready for upcoming list modules (`suppliers`, `dropoffs`, `cycles`, `statements`).
7. **No `AdminTokenService.issue` Controller Route**: `AdminTokenGuard` exists, but no controller endpoint exposes `AdminTokenService.issue(...)` yet.
