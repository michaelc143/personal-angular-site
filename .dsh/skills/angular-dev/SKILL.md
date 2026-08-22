---
name: angular-dev
description: Development standards for this Angular 20 portfolio site — clean, maintainable code, UI/UX consistency with the existing Material + dark-mode design, and passing unit (Karma/Jasmine) and E2E (Playwright) tests before any change is considered done.
whenToUse: When adding or modifying components, services, templates, styles, routes, or tests in this project.
---

# Angular Development Standards — personal-angular-site

Apply these standards to **every** change in this repository. A change is not
done until it builds cleanly and its tests pass.

## Project Facts

- Angular 20, standalone components, SCSS, `app` prefix.
- Angular Material (`purple-green.css` prebuilt theme) + custom dark mode via
  `DarkModeService` (`darkMode$` observable).
- Firebase (`@angular/fire`) for the view counter; `localStorage` wrapper in
  `LocalStorageService`.
- Unit tests: Karma + Jasmine (`src/tests/*.spec.ts`, service specs colocated).
- E2E: Playwright (`e2e/*.spec.ts`, config in `playwright.config.ts`).

## Commands

| Purpose | Command |
|---|---|
| Dev server | `npm run start` (http://localhost:4200) |
| Production build | `npm run build` |
| Unit tests | `npm test` (headless: `ng test --watch=false --browsers=ChromeHeadless`) |
| E2E | `npx playwright test` |
| Single spec file | `ng test --include='**/home-page*' --watch=false --browsers=ChromeHeadless` |

## Code Quality

### Components

- New components are **standalone**: `standalone: true` with an explicit
  `imports` array of exactly the modules used — no unused imports.
- Keep components thin. Extract text content into named class fields (see
  `HomePageComponent.homepageTitle`), data into typed models
  (`src/app/types/`), reusable logic into injectable services
  (`src/app/services/`).
- Use `inject()` or constructor injection consistently within a file; prefer
  typed observables over `any` (e.g. `Observable<number>`, never bare
  `Observable<any>` for new code).
- One responsibility per component. If a template section grows past ~100
  lines of logic-bearing markup, split it out.

### TypeScript

- Follow the existing strictness in `tsconfig.json`; no `any`, no non-null
  `!` assertions except where already established for template bindings.
- Prefer `async/await` where the codebase already does (e.g.
  `ViewCounterService` calls); RxJS streams elsewhere. Do not mix paradigms
  in one flow without reason.
- Public API of services gets JSDoc when intent is non-obvious.

### Styles

- SCSS only; component-scoped files next to their component
  (`*.component.scss`). Global tokens/animations live in `src/styles.scss`
  and `src/app/animations.ts`.
- Respect dark mode: every color decision must work under both themes.
  Prefer CSS custom properties / Material theme variables over hardcoded
  hex values. Never use light-only colors like pure white backgrounds on new
  surfaces without a dark-mode counterpart.
- Responsive: primary nav collapses to the "Pages" menu below 1025px (see
  `app.component.scss`). Any new layout must behave at mobile (~375px),
  tablet (~768px), and desktop (>1025px) widths.

## UI/UX Standards

- Reuse existing Material components and patterns before introducing new
  ones (`MatCardModule`, `MatButtonModule`, etc. — check what the page's
  siblings import).
- Animations: reuse shared animations from `src/app/animations.ts`
  (e.g. `staggerAnimation`) rather than ad-hoc keyframes per component.
- Accessibility baseline:
  - Interactive elements are real `<button>`/`<a>` elements with accessible
    names — Playwright tests locate controls by role/name, so keep them.
  - Images carry meaningful `alt` text.
  - Maintain visible focus states and keyboard navigability.
- Content copy lives in component fields, not hardcoded deep inside
  templates, so it stays editable in one place.
- Match the visual rhythm of existing pages (card layouts, spacing,
  toolbar tips) — consistency beats novelty here; this is a portfolio site.

## Unit Tests (Karma/Jasmine)

Every new or changed behavior needs coverage:

- Components → `src/tests/<name>.component.spec.ts`; services → colocated
  `<name>.service.spec.ts`.
- Cover at minimum: initial render state, user-driven interactions, and
  service-subscription behavior. Mock external services
  (`DarkModeService`, `ViewCounterService`) with Jasmine spies — do not hit
  Firebase in unit tests.
- Run the suite before declaring done; fix regressions you caused, and add
  a regression test for each bug fixed.

## E2E Tests (Playwright)

- Add scenarios to `e2e/portfolio.spec.ts` following its established
  helpers (`gotoPage`, `navigateViaNav`, `openPagesMenu`) and its route
  mocking conventions (external images aborted; overlay suppressed).
- Locate elements by role and accessible name, not brittle CSS selectors.
- New pages need: navigation reachable, headline/content visible, and any
  interactive element exercised.
- Run `npx playwright test` after UI changes; a green unit suite does not
  replace this.

## Definition of Done

Before reporting any change complete:

1. `npm run build` succeeds with no new warnings/errors.
2. Unit tests pass (`npm test -- --watch=false --browsers=ChromeHeadless`),
   including specs for the new/changed behavior.
3. E2E suite passes for affected flows (`npx playwright test`).
4. Dark mode checked visually or verified via theme-variable usage — no
   hardcoded light-only colors introduced.
5. No unused imports, dead code, or console statements left behind.
