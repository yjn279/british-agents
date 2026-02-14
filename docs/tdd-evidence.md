# TDD Evidence Log (t_wada style)

## Scope

- Branch: `chore/tdd-replay-evidence`
- Base: `786f04f`
- Target: test infrastructure + batch contract + RSS helpers + render/post/smoke tests

## Cycle 0: Test Harness

- Commit: `da6cfb8`
- Purpose: Add Vitest execution harness before feature TDD cycles
- Files:
  - `package.json`
  - `pnpm-lock.yaml`
  - `tsconfig.node.json`
  - `vitest.config.ts`

## Cycle A: Batch contract and result schema

### Red

- Commit: `0737079`
- Added failing tests:
  - `tests/acceptance/daily-batch.acceptance.test.ts`
  - `tests/scenario/orchestration.scenario.test.ts`
  - `tests/unit/daily-edition-schema.unit.test.ts`
  - `tests/support/json-stream.ts`
- Red command:
  - `pnpm vitest run tests/acceptance tests/scenario tests/unit/daily-edition-schema.unit.test.ts`

### Green

- Commit: `2115c6c`
- Minimal implementation to satisfy tests:
  - `src/mastra/batch/run-daily-edition-batch.ts`
  - `src/mastra/types/project007.ts`
- Green command:
  - `pnpm vitest run tests/acceptance tests/scenario tests/unit/daily-edition-schema.unit.test.ts`

### Refactor

- Commit: `c00cd4a`
- Non-behavioral cleanup:
  - Simplified failure aggregation in `normalizeDailyEditionResult`
- Regression check:
  - `pnpm vitest run tests/acceptance tests/scenario tests/unit/daily-edition-schema.unit.test.ts`

## Cycle B: RSS helper boundary tests

### Red

- Commit: `77ce4a0`
- Added failing tests:
  - `tests/unit/yahoo-rss-collector-tool.unit.test.ts`
- Red command:
  - `pnpm vitest run tests/unit/yahoo-rss-collector-tool.unit.test.ts`

### Green

- Commit: `fa1aef9`
- Minimal implementation to satisfy tests:
  - Exported helper functions in `src/mastra/tools/yahoo-rss-collector-tool.ts`
- Green command:
  - `pnpm vitest run tests/unit/yahoo-rss-collector-tool.unit.test.ts`

### Refactor

- Commit: `0ed754c`
- Non-behavioral cleanup:
  - Rewrote item parsing loop with `reduce` for readability
- Regression check:
  - `pnpm vitest run tests/unit/yahoo-rss-collector-tool.unit.test.ts`

## Cycle C: Render/Post/smoke tests

### Red

- Commit: `8308bea`
- Added tests:
  - `tests/unit/frontpage-render-tool.unit.test.ts`
  - `tests/unit/post-tool.unit.test.ts`
  - `tests/smoke/real-rss.smoke.test.ts`
- Red command:
  - `pnpm vitest run tests/unit/frontpage-render-tool.unit.test.ts tests/unit/post-tool.unit.test.ts`

### Green

- Commit: `a9b4ebc`
- Minimal implementation to satisfy tests:
  - Exported helper functions in `src/mastra/tools/frontpage-render-tool.ts`
- Green command:
  - `pnpm vitest run tests/unit/frontpage-render-tool.unit.test.ts tests/unit/post-tool.unit.test.ts tests/smoke/real-rss.smoke.test.ts`

### Refactor

- Commit: `f9b7a18`
- Non-behavioral cleanup:
  - Consolidated duplicated frontpage test fixture data
- Regression check:
  - `pnpm vitest run tests/unit/frontpage-render-tool.unit.test.ts tests/unit/post-tool.unit.test.ts tests/smoke/real-rss.smoke.test.ts`

## Final Verification

- Local CI suite:
  - `pnpm test:ci`
  - Result: pass (`20 passed, 1 skipped`)
- Real RSS smoke:
  - `RUN_REAL_SMOKE=1 pnpm test:smoke`
  - Result: pass (`1 passed`)

## Notes

- The skipped test in `pnpm test:ci` is intentional because smoke tests are gated by `RUN_REAL_SMOKE=1`.
- This document maps each TDD phase to explicit commits so Red/Green/Refactor evidence is auditable.
