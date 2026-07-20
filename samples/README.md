# Synthetic DXF and DSTV/NC1 samples

These small files exercise documented import boundaries in CutNesting's 2D
workflow. They are intentionally a mix of accepted, review-required, and blocked
inputs; a file's presence here does not mean it should import successfully.

Use [manifest.json](manifest.json) as the source of expected statuses, dimensions,
and issue codes. The files are synthetic and licensed under CC BY 4.0.

## DXF coverage

- Declared millimetres with a transformed `BLOCK`/`INSERT`.
- Unitless closed geometry requiring explicit unit confirmation.
- An open contour that must not be silently closed.
- Unsupported source geometry requiring review.
- A self-intersecting contour that must be blocked.

## NC1 coverage

- A supported plate profile `B` with `AK`, `IK`, and hole geometry.
- A structural profile that must be blocked from the flat-plate workflow.
- An ambiguous oversized radius that must be blocked.

See [the supported DSTV/NC1 subset](../docs/dstv-nc1-supported-subset.md) and the
[CutNesting 2D guide](https://cutnesting.com/2d-nesting-optimizer/) before using
the samples.

These are geometry/parser fixtures, not machine-ready NC programs and not the 2D
nesting benchmark dataset.
