# DSTV/NC1 subset represented by CutNesting samples

CutNesting describes this feature as **DSTV/NC1 plate part import**, not universal
NC1 support. NC1 can represent plates and many structural profiles; treating all
of them as flat sheet outlines would be unsafe.

## Supported boundary

- ASCII `.nc` and `.nc1` input.
- One plate part per file, including batch selection of multiple files.
- Plate profile type `B` only.
- Useful header metadata such as identifiers, material, and thickness when
  present and unambiguous.
- `AK` external contours.
- `IK` internal contours.
- Grouped `BO` holes.
- Contour radii that can be validated and represented safely in the planar
  geometry model.

Imported geometry still passes unit, topology, containment, self-intersection,
and physical-size review before it can be nested.

## Explicitly outside this subset

- I, U/C, L, tube, bar, T, Z, and other structural profiles.
- Curved beams or automatic unfolding.
- Unsupported faces or ambiguous face-coordinate interpretation.
- Bevel or backside data that changes the safe planar boundary.
- Marks, hard stamps, and powder lines treated as cutting geometry.
- Malformed records and ambiguous or oversized radii.
- Machine-ready toolpaths, lead-ins, pierce order, common-line cutting, G-code,
  or controller-specific output.

The expected rejection examples are as important as the accepted example. They
document fail-closed behavior and should remain in automated parser tests.

For the product-facing support matrix, see the
[CutNesting 2D nesting guide](https://cutnesting.com/2d-nesting-optimizer/).
