# Contributing

Contributions should improve reproducibility, coverage, or documentation without
turning the repository into a product-comparison leaderboard.

## Before opening a change

1. Use synthetic data, or document permission and anonymisation for any other
   source.
2. State units, kerf, trim, inventory limits, remnant threshold, and solver
   expectations explicitly.
3. Add provenance and a compatible license to new data.
4. Run `npm test`.
5. Explain whether the change is additive or changes benchmark meaning.

Existing released suite inputs are immutable. Correcting or rebalancing them
requires a new versioned directory and manifest. Documentation-only corrections
may update the current text if they do not change metric meaning.

Geometry samples should be small and focused. Include both expected-success and
expected-rejection cases when documenting a parser boundary. Never submit a
customer drawing or machine program without explicit publication rights.

Benchmark results must include the complete suite, raw timing samples, engine
identity, engine commit/version, dataset commit, execution target, machine
details, and validation outcome. Do not submit a dirty-worktree result as a
public release.
