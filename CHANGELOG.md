# Changelog

All notable changes to public benchmark suites and sample assets are recorded
here. Released dataset inputs are immutable; semantic input changes create a new
suite version.

## 1.1.0 - 2026-07-22

- Added the initial five-case synthetic 2D nesting suite.
- Added 2D manifest, case, and result schemas plus methodology v1.
- Added validation for polygon area, deterministic seeds, part/sheet quantities,
  and expected placement boundaries.
- Defined geometric utilization and estimated unused area separately from
  manufacturing waste.

## 1.0.1 - 2026-07-21

- Enforced LF line endings for generated and checksummed text assets so clean
  Windows, macOS, and Linux checkouts reproduce the committed bytes.
- Added the confirmed public repository and canonical guide to citation metadata.

## 1.0.0 - 2026-07-21

- Added the initial 13-case synthetic 1D suite and methodology v1.
- Added synthetic DXF and DSTV/NC1 import fixtures.
- Added generated CSV templates for four 1D material workflows and CSV/XLSX
  templates for 2D sheet and plate imports.
- Added repository validation and SHA-256 integrity checks.
