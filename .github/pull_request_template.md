## Summary

Describe what this pull request changes, why it is needed, and which issue it addresses.

## Type of Change

- [ ] `feat`: New feature or user-facing capability
- [ ] `fix`: Bug fix
- [ ] `research`: Benchmark, forensic metric, or calibration improvement
- [ ] `refactor`: Structural refactoring without behavioral changes
- [ ] `perf`: Performance or compute optimization
- [ ] `test`: New or updated tests
- [ ] `docs`: Documentation or asset attribution updates
- [ ] `ci` / `chore`: CI, tooling, or configuration changes

## Verification Checklist

- [ ] `npx prettier --check` passes on modified files
- [ ] `npx eslint src/` passes with zero errors
- [ ] `npx tsc --noEmit` passes without type errors
- [ ] `npm run test` (Vitest suite) passes without regressions
- [ ] `npm run build` succeeds cleanly
- [ ] CPU-only fallback remains intact if GPU or optional inference code was touched
- [ ] No secrets, tokens, or unattributed third-party assets are included
