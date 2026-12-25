# Issue 004: Remediate Known Dependency Vulnerabilities and Enforce Security Audit Thresholds

### Title

Upgrade vulnerable dependencies flagged by package audit and remove silent `npm audit` failure suppression

### Labels

- `good first issue`
- `ECWoC 2027`
- `security`
- `enhancement`

### Priority

**P0**: Dependency auditing currently reports 21 advisories (including critical advisories affecting `vite` `< 8.1.7` and `cross-spawn`, plus high advisories in `zod` `< 4.6.6`, `ws`, `parse5`, and `seroval`), while `workflows/security.yml` suppresses audit failures via `|| true`.

### Difficulty

Beginner

### Problem Statement

Running `bun audit` against the current lockfile surfaces 21 advisories across runtime and dev tooling packages (2 critical, 6 high). Meanwhile, the security workflow executes `npm audit --audit-level=high || true`, turning critical and high CVE findings into silent warnings that never block releases or pull requests.

### Objective

Upgrade affected dependencies safely, regenerate the lockfile cleanly, verify full application build and tests, and configure the security workflow to report concrete high and critical dependency vulnerabilities without masking them.

### Scope

1. Run `npm audit` / `bun audit` to inspect every advisory and distinguish production dependencies (for example `zod`, `seroval`, transitive Nitro/TanStack packages) from dev-only dependencies (`vite`, `launch-editor`, `parse5`).
2. Update package versions cleanly within compatible major/minor ranges (verify React 19, TanStack Start, Sharp, and Cloudflare Nitro compatibility if upgrading `vite` or `zod`).
3. Inspect `.github/workflows/security.yml` (after `#001`) and remove silent `|| true` suppression for production dependency audits (or separate `npm audit --omit=dev --audit-level=high` as a hard gate with clear documented exceptions if a transitive dev dependency has no upstream fix).
4. Record any remaining unpatched upstream advisories in `SECURITY.md` or the PR description with mitigation context.

### Acceptance Criteria

- [ ] `vite` is patched to `>= 8.1.7` (or latest 8.x patch resolving critical advisories) without breaking `npm run dev` or `npm run build`.
- [ ] Runtime advisories reachable in production (`npm audit --omit=dev --audit-level=high`) are resolved or documented with upstream tracking links if no fix exists.
- [ ] `.github/workflows/security.yml` fails CI when new high/critical production advisories appear.
- [ ] `npx tsc --noEmit`, `npm run lint`, `CI=true ./node_modules/.bin/vitest run`, and `npm run build` all pass after lockfile updates.

### Technical Context

- Existing files: `package.json`, `bun.lock` (and `package-lock.json` if present), `workflows/security.yml`, `SECURITY.md`.
- Note: Upgrading `zod` across major versions (`3.x` -> `4.x`) may require checking schema imports if any exist, or evaluating whether Zod 3.25 sub-patches/overrides apply; inspect carefully before bumping major versions.
- Dependencies: Coordinates cleanly with `#001` (workflow location `.github/workflows/security.yml`).

### Testing Requirements

- Run `npm audit --omit=dev --audit-level=high` and full `bun audit`.
- Execute full Vitest test suite, TypeScript checks, ESLint, and Cloudflare Nitro production build (`npm run build`).

### Constraints

- Do not install unnecessary third-party wrapper libraries.
- Do not introduce breaking API changes to public exports or server functions just to silence a dev-only warning.

### Expected Outcome

Critical and high CVEs in the dependency tree are patched and tracked automatically in CI instead of being ignored.

### Contributor Guidance

1. Branch from `main`: `git checkout -b chore/remediate-dependency-advisories`.
2. Inspect `npm audit` output first so you know exact fixed versions and parent packages.
3. Apply targeted upgrades, test `npm run build` and `CI=true ./node_modules/.bin/vitest run`, and submit a PR with before/after audit summaries.
