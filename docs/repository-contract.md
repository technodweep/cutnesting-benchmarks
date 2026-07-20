# Repository ownership and integration contract

This repository is the canonical public source for:

- Versioned 1D and 2D benchmark inputs.
- Benchmark schemas and methodology.
- Public DXF/NC1 sample files and import templates.
- Immutable, reference-machine result releases.
- Format-support and data-provenance documentation.

The private/product CutNesting repository remains the source for:

- Production Rust/WASM solvers.
- Engine-specific benchmark adapters.
- Independent result reconstruction and validation code.
- Product CI and release gates.
- Website pages that explain a released result.

An engine repository should consume an immutable release tag or full Git commit
from this repository and record that identity in its report. It must not silently
modify a case or publish only favorable cases. Until the first public Git tag and
consumer checkout are wired, CutNesting may retain a temporary byte-for-byte
mirror so its existing release gate remains reproducible.

The public repository does not contain CutNesting's proprietary product code and
does not prescribe how another engine must implement a solver. A third-party
runner can map the documented input contract into its own API and publish results
under the same methodology.
