# Benchmark Results

Immutable public result snapshots will be stored by suite version after a
reference-machine run from a clean tagged commit.

The CutNesting product repository owns the production-engine runner. During
development, its `pnpm benchmark:1d` command writes machine-specific reports to
its ignored `tmp/benchmark-1d/` directory. Do not copy a dirty-worktree report
here or use it in a public material-efficiency claim.

A released result must name the immutable dataset tag or commit, methodology
version, engine version/commit, execution target, reference machine, warmup and
measurement policy, raw timing samples, complete per-case metrics, aggregate
metrics, and independent validation outcome.

No result snapshot has been approved or published yet.
