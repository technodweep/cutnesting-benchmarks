# CutNesting 1D reference result — dataset v1.0.1

This is the first public reference-machine run of the CutNesting production 1D
solver. It measures a named engine commit against the immutable public dataset;
it is not a comparison with another tool.

## Reproducibility record

- Generated: 2026-07-22T07:11:58.936Z
- Dataset: `v1.0.1` at commit `10af572d9e680a9079f59772d5f7693315aee7fa`
- Suite and methodology: `1.0.0`
- Engine: `optimizer-wasm` `0.1.0`, commit `9f3b06fb90b8ff83742caed3bc796da109751896`
- Production entry point: `optimize_cut_plan`
- Execution target: native Rust, not browser WebAssembly
- Timing: 3 warmups and 30 measured synchronous solver calls per case
- Reference machine: Intel Core i5-9400F, 6 logical cores, Windows x64
- Toolchain: Rust/Cargo 1.96.1 and Node.js 26.4.0
- Source and dataset worktrees: clean

The complete JSON retains every raw timing sample, production plan, validation
outcome, input hash and machine field. The CSV is a compact, analysis-friendly
view of the same per-case metrics.

## Industry-shaped cases

| Case | Solver status | Finished-part yield | Recovery-adjusted efficiency | Disposable material | p50 solve time |
| --- | --- | ---: | ---: | ---: | ---: |
| Wood furniture | heuristic | 80.417% | 94.931% | 5.069% | 0.847 ms |
| Steel fabrication | optimal | 83.389% | 98.144% | 1.856% | 1.199 ms |
| Pipe batch | heuristic | 81.846% | 98.877% | 1.123% | 0.509 ms |
| Aluminium profile | heuristic | 84.000% | 99.612% | 0.388% | 0.695 ms |
| High piece count (200 parts) | heuristic | 96.889% | 97.677% | 2.323% | 10.858 ms |

A reusable remnant is not counted as disposable material. Disposable material is
kerf plus trim plus leftover below the case's declared reusable threshold. That
is why finished-part yield and recovery-adjusted efficiency are both shown.

The oversized-cut and stock-exhausted cases intentionally leave one part
unplaced. They are feasibility boundaries, not efficiency claims. Only cases
with an `optimal` status carry a proof-bearing optimum claim; `heuristic` cases
report the production solver's measured result without claiming global
optimality.

## Files

- [`reference-windows-x64-i5-9400f.json`](reference-windows-x64-i5-9400f.json) — complete result and provenance
- [`reference-windows-x64-i5-9400f.summary.csv`](reference-windows-x64-i5-9400f.summary.csv) — compact result table
- [`../../../methodology/v1.md`](../../../methodology/v1.md) — metric, timing and validation rules
