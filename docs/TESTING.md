# Testing Guide

## Stack & Scope

- **Runner**: Vitest (`vitest.config.ts`, `jsdom` environment)
- **Component Testing**: React Testing Library (`@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`)
- **API Mocking**: MSW (`msw/node`)
- **Scope**: Unit, hook, Redux slice/selector, RTK Query reauth, BFF helper, and component integration tests only. No E2E or browser automation tools (no Playwright/Cypress/Selenium).

---

## Commands

```bash
npm test              # Run all unit and component tests once
npm run test:watch    # Run Vitest in watch mode
npm run test:coverage # Run tests and enforce coverage thresholds
```

---

## Coverage Thresholds

Configured in `vitest.config.ts` (overridable via environment variables):

- `COVERAGE_STATEMENTS` (default `80`)
- `COVERAGE_LINES` (default `80`)
- `COVERAGE_FUNCTIONS` (default `80`)
- `COVERAGE_BRANCHES` (default `75`)

---

## Conventions

- Keep tests co-located next to the module under test (`*.test.ts` / `*.test.tsx`).
- Mock `next/navigation` in Client Component tests using `useRouter()`.
- Use `msw/node` (`setupServer`) for testing RTK Query endpoints, `baseQueryWithReauth`, and form submission states.
- Never place real credentials or secrets in test fixtures or `.mocks.ts` files.
