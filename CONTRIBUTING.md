# Contributing Guidelines

## Code Standards

- **TypeScript Strict Mode**: Keep `strict: true` and `noUncheckedIndexedAccess: true` passing (`npm run typecheck`).
- **UI Components**: Always use `@workspace/ui-components` primitives instead of creating ad-hoc buttons, inputs, cards, or modals.
- **Endpoints**: Never hardcode URLs in components. Add endpoints to `src/lib/api/endpoints/` and wrap them with `baseApi.injectEndpoints(...)`.
- **Server/Client Boundaries**: Never import `server-only` modules (`server-api-client`, `server-session`, `bff-helpers`) from Client Components.
- **No Secrets**: Never put backend URLs, keys, or tokens into `NEXT_PUBLIC_*` env vars or client logs.

## Pre-Commit Checks

Husky runs `lint-staged` (ESLint + Prettier) and `npm run typecheck` on commit. Before opening a PR, run:

```bash
npm run lint
npm run typecheck
npm run test:coverage
npm run build
```
