---
name: angular-portfolio-generator
description: >
  Scaffolds, tests, and deploys Angular components for this personal-angular-site.
---

# Angular Portfolio Generator Skill

## Project Conventions
- **Structure**: Components in `src/app/<name>/`, tests in `src/tests/<name>.spec.ts`.
- **TypeScript**: Use strict typing, `OnInit` implementation, mock `DarkModeService` as `{ provide: DarkModeService, useValue: { darkMode$: of(false) } }`.
- **HTML/SCSS**: Root div `[ngClass]="{'dark-mode': isDarkMode}"`, padding `5rem 2rem 3rem` (desktop) / `4.5rem 1rem 2rem` (mobile), max-width `50rem`/`72rem`.
- **Tests**: Use `src/tests/` for component specs, one assertion per `it()` block, use `By.css()`.

## Workflow

### 1. Plan
Review `src/app/` and `src/tests/`. Confirm component placement: `src/app/<name>/` and `src/tests/<name>.spec.ts`.

### 2. Scaffold
Generate `src/app/<name>/<name>.component.{ts,html,scss}`. 
Follow conventions: typed data properties, `*ngFor` for lists, `target="_blank"` for external links.

### 3. Test
Generate `src/tests/<name>.spec.ts`. 
Always mock `DarkModeService`. Execute:
`ng test --watch=false --browsers=ChromeHeadless --code-coverage`

### 4. Deploy
Run `./deploy.sh`. Verify exit code 0.

### 5. Validate
Verify UI responsiveness and theme switching via screenshot or manual inspection.
