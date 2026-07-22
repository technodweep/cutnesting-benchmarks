# Benchmark Results

Immutable public result snapshots are stored by dataset release after a
reference-machine run from clean dataset and engine commits.

The CutNesting product repository owns the production-engine runner. During
development, its `pnpm benchmark:1d` command writes machine-specific reports to
its ignored `tmp/benchmark-1d/` directory. Do not copy a dirty-worktree report
here or use it in a public material-efficiency claim.

A released result must name the immutable dataset tag or commit, methodology
version, engine version/commit, execution target, reference machine, warmup and
measurement policy, raw timing samples, complete per-case metrics, aggregate
metrics, and independent validation outcome.

## Published reference runs

- [1D dataset v1.0.1 — Windows x64 / Intel Core i5-9400F](1d/v1.0.1/README.md)
  contains the complete JSON report, raw timing samples and CSV summary for all
  13 cases.
- [2D dataset v1.1.0 - Windows x64 / Intel Core i5-9400F](2d/v1.1.0/README.md)
  contains the complete production layouts, raw timing samples, independent
  area validation and CSV summary for all five cases.
