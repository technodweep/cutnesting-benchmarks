# Benchmark datasets

The current corpus contains the 1D suite version `1.0.0` with 13 synthetic
cases. It covers exact fits, kerf and trim, reusable-remnant thresholds,
different industries, mixed and finite stock, infeasible inputs, and a larger
repeated-cut case.

The suite manifest is at [1d/v1/manifest.json](1d/v1/manifest.json). Case files
conform to [the 1D case schema](../schemas/1d-case.schema.json).

A public 2D material-efficiency suite will be added only after its geometry
contract, independent validator, deterministic seed policy, and timing boundary
are frozen. The DXF/NC1 files under `samples/` are parser fixtures, not yet a 2D
solver benchmark.
