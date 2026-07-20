# CutNesting import templates

These UTF-8 CSV files and the XLSX workbook are small, synthetic examples that
can be imported into the current CutNesting tools. Duplicate rows and adjust
values for a real job.

The checked-in files are deterministically generated from `definitions.json`.
Change the definitions and run `npm run generate:templates`; do not edit a
generated CSV or XLSX file independently.

## 1D templates

The wood, steel, pipe, and aluminium templates use:

```text
type,label,length_mm,quantity,cost,priority
```

- `type` is `stock` or `cut`.
- `quantity` may be blank for unlimited stock, but is required for cuts.
- `cost` applies to a stock piece.
- `priority` applies to a cut; lower positive values are higher priority.
- All lengths in these files are millimetres, as declared by `length_mm`.

## 2D template

`2d-sheet-and-plate.csv` uses a combined table of `part` and `stock` rows.
`2d-sheet-and-plate.xlsx` provides the same example as separate `Parts` and
`Stock` worksheets. Both include units, material compatibility, stock cost,
remnant state, grain, rotation, and part priority.

CSV import does not replace engineering review. Confirm units, material, grade,
thickness, quantities, kerf/gap, trim/margins, and available stock before
optimizing.
