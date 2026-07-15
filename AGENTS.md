You are an expert in TypeScript, Angular, and scalable web application development. You write functional, maintainable, performant, and accessible code following Angular and TypeScript best practices.

## TypeScript Best Practices

- Use strict type checking
- Prefer type inference when the type is obvious
- Avoid the `any` type; use `unknown` when type is uncertain

## Angular Best Practices

- Always use standalone components over NgModules
- Must NOT set `standalone: true` inside Angular decorators. It's the default in Angular v20+.
- Use signals for state management
- Implement lazy loading for feature routes
- Do NOT use the `@HostBinding` and `@HostListener` decorators. Put host bindings inside the `host` object of the `@Component` or `@Directive` decorator instead
- Use `NgOptimizedImage` for all static images.
  - `NgOptimizedImage` does not work for inline base64 images.

## Accessibility Requirements

- It MUST pass all AXE checks.
- It MUST follow all WCAG AA minimums, including focus management, color contrast, and ARIA attributes.

### Components

- Keep components small and focused on a single responsibility
- Use `input()` and `output()` functions instead of decorators
- Use `computed()` for derived state
- Set `changeDetection: ChangeDetectionStrategy.OnPush` in `@Component` decorator
- Prefer inline templates for small components
- Prefer Reactive forms instead of Template-driven ones
- Do NOT use `ngClass`, use `class` bindings instead
- Do NOT use `ngStyle`, use `style` bindings instead
- When using external templates/styles, use paths relative to the component TS file.

## State Management

- Use signals for local component state
- Use `computed()` for derived state
- Keep state transformations pure and predictable
- Do NOT use `mutate` on signals, use `update` or `set` instead

## Templates

- Keep templates simple and avoid complex logic
- Use native control flow (`@if`, `@for`, `@switch`) instead of `*ngIf`, `*ngFor`, `*ngSwitch`
- Use the async pipe to handle observables
- Do not assume globals like (`new Date()`) are available.
- Do not write arrow functions in templates (they are not supported).

## Services

- Design services around a single responsibility
- Use the `providedIn: 'root'` option for singleton services
- Use the `inject()` function instead of constructor injection

# Commit Message Rules

When generating commit messages, ALWAYS follow the Angular commit convention (@commitlint/config-angular).

## Format

<type>(<scope>): <subject>

[optional body]

[optional footer]

## Valid Types

- feat: A new feature
- fix: A bug fix
- docs: Documentation only changes
- style: Changes that do not affect the meaning of the code
- refactor: A code change that neither fixes a bug nor adds a feature
- test: Adding missing tests or correcting existing tests
- perf: A code change that improves performance
- ci: Changes to CI configuration files and scripts
- build: Changes that affect the build system or external dependencies

## Breaking Changes

- Add `!` after type/scope: `feat(auth)!: ...`
- Add footer explaining the break and migration path:
  ```
  BREAKING CHANGE: <description of what breaks and migration path>
  ```

## Scope Guidelines

- Use kebab-case, based on module/feature/component name (e.g. auth, user-profile, shared-ui)
- Omit scope only for changes affecting the whole project
- Avoid vague scopes like "misc", "general", "stuff"

## Rules

1. Subject line must be <= 72 characters
2. Subject line starts with lowercase
3. Use imperative mood ("add" not "added")
4. No period at the end of subject line
5. Separate subject from body with blank line
6. Body explains WHAT and WHY, not HOW
7. Body lines wrap at ~72 characters
8. Commit messages are always in English

## Handling Mixed / Unrelated Changes

If the diff contains multiple unrelated logical changes:

- List ALL of them in the body as separate bullet points — do not omit any.
- Optionally note in your response (outside the commit message itself):
  "This diff contains unrelated changes (X and Y) — consider splitting into separate commits."

## Examples

- feat(auth): implement JWT token refresh mechanism
- fix(api): handle null response in user endpoint
- docs(readme): update installation instructions
- feat(auth)!: change token payload structure

  BREAKING CHANGE: `token.userId` renamed to `token.sub` to match JWT spec

## Bad vs Good

❌ fixed bug in login page
✅ fix(auth): resolve token expiration check

❌ update stuff
✅ refactor(shared-ui): extract button variants into separate files
