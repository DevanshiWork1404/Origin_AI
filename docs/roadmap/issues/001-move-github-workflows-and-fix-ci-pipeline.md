# Issue 001: Move GitHub Actions Workflows to `.github/workflows/` and Fix Lint Scope

### Title

Move GitHub Actions workflows to `.github/workflows/` and exclude generated agent tool directories from ESLint

### Labels

- `good first issue`
- `ECWoC 2027`
- `bug`
- `documentation`
- `testing`

### Priority

**P0**: Continuous integration, CodeQL scanning, and release workflows currently live in top-level `workflows/` instead of `.github/workflows/`, so GitHub never triggers automated checks on pull requests.

### Difficulty

Beginner

### Problem Statement

The repository contains `workflows/ci.yml`, `workflows/security.yml`, and `workflows/release.yml` at the project root rather than inside `.github/workflows/`. As a result, GitHub Actions does not run linting, typechecking, Vitest tests, production builds, or CodeQL scans on pull requests. In addition, `eslint.config.js` only ignores `dist`, `.output`, and `.vinxi` while `package.json` runs `eslint .`, which fails locally whenever editor/assistant directories such as `.cursor/` or `.github/skills/` exist in the workspace.

### Objective

Enable automatic GitHub Actions execution for CI, security scans, and tagged releases, and ensure `npm run lint` targets project code reliably across local and CI environments.

### Scope

1. Move `workflows/ci.yml`, `workflows/security.yml`, and `workflows/release.yml` to `.github/workflows/` (removing the stale root `workflows/` directory or confirming no scripts depend on it).
2. Review `.github/workflows/ci.yml` steps against actual `package.json` scripts (`prettier --check`, `npm run lint`, `npx tsc --noEmit`, `CI=true npm run test`, `npm run build`).
3. Update `eslint.config.js` ignores (or scope `package.json` `"lint"`) so untracked IDE/tool directories such as `.cursor/` and `.github/skills/` do not cause false lint failures while keeping strict linting across `src/` and `scripts/`.
4. Update any documentation links referencing `workflows/` (check `README.md` and `docs/`) to point to `.github/workflows/`.

### Acceptance Criteria

- [ ] `.github/workflows/ci.yml`, `.github/workflows/security.yml`, and `.github/workflows/release.yml` are valid workflow YAML files recognized by GitHub Actions.
- [ ] Top-level `workflows/` no longer duplicates or orphans workflow definitions.
- [ ] `npm run lint` completes with exit code `0` even when `.cursor/` or `.github/skills/` directories exist locally.
- [ ] `npx prettier --check .`, `npx tsc --noEmit`, `CI=true ./node_modules/.bin/vitest run`, and `npm run build` succeed cleanly under placeholder public environment variables matching `.github/workflows/ci.yml`.
- [ ] Documentation references to workflow file paths match `.github/workflows/`.

### Technical Context

- Existing files: `workflows/ci.yml`, `workflows/security.yml`, `workflows/release.yml`, `eslint.config.js`, `package.json`.
- Notice `.github/workflows/ci.yml` supplies placeholder `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, and `VITE_SUPABASE_PROJECT_ID` values for `npm run build`; preserve placeholder-only public values (never real secrets).
- Dependencies: None. Unblocks verification visibility for all subsequent ECWoC PRs.

### Testing Requirements

- Validate workflow syntax (for example via `actionlint` if available, or YAML parser verification).
- Run `npm run lint`, `npx tsc --noEmit`, `npx prettier --check .`, `CI=true ./node_modules/.bin/vitest run`, and `npm run build`.

### Constraints

- Do not add real API keys, tokens, or private Supabase credentials to workflow files.
- Keep `CI=true` or non-interactive test flags intact so Vitest exits after one pass rather than watching.
- Do not disable existing ESLint rules across `src/`.

### Expected Outcome

Every contributor pull request automatically runs formatting, linting, TypeScript checks, unit tests, production build checks, and CodeQL analysis on GitHub.

### Contributor Guidance

1. Branch from `main`: `git checkout -b fix/github-workflows-and-eslint-scope`.
2. Move the workflow files with `git mv` so git tracks the rename cleanly.
3. Adjust `eslint.config.js` ignores carefully and verify locally with all quality checks.
4. Open a PR referencing this issue and summarize local check output.
