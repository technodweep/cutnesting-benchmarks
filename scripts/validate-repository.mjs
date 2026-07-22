import { createHash } from "node:crypto";
import { readFile, readdir, stat } from "node:fs/promises";
import { extname, join, normalize, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const failures = [];
let checks = 0;

function check(condition, message) {
  checks += 1;
  if (!condition) failures.push(message);
}

async function readJson(path) {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch (error) {
    failures.push(
      `${relative(root, path)} is not valid JSON: ${error.message}`,
    );
    return null;
  }
}

function safeChild(parent, child) {
  const candidate = resolve(parent, normalize(child));
  const separator = process.platform === "win32" ? "\\" : "/";
  const prefix = `${resolve(parent)}${separator}`;
  return candidate.startsWith(prefix) ? candidate : null;
}

async function validateCases() {
  const suiteDir = join(root, "datasets", "1d", "v1");
  const manifest = await readJson(join(suiteDir, "manifest.json"));
  if (!manifest) return;

  check(
    manifest.schemaVersion === "cutnesting.benchmark.manifest.v1",
    "Unexpected suite schemaVersion.",
  );
  check(
    manifest.suiteVersion === "1.0.0",
    "The v1 directory must contain suite version 1.0.0.",
  );
  check(
    manifest.dimension === "1d",
    "The current manifest must declare dimension 1d.",
  );
  check(
    Array.isArray(manifest.cases) && manifest.cases.length >= 12,
    "The 1D suite must contain at least 12 cases.",
  );

  const ids = new Set();
  for (const entry of manifest.cases ?? []) {
    check(
      typeof entry.id === "string" && /^1d-[a-z0-9-]+$/.test(entry.id),
      `Invalid case id: ${entry.id}`,
    );
    check(!ids.has(entry.id), `Duplicate case id: ${entry.id}`);
    ids.add(entry.id);

    const casePath = safeChild(suiteDir, entry.file);
    check(Boolean(casePath), `${entry.id} has an unsafe file path.`);
    if (!casePath) continue;
    const data = await readJson(casePath);
    if (!data) continue;

    check(data.id === entry.id, `${entry.id} does not match its case file id.`);
    check(
      data.schemaVersion === "cutnesting.benchmark.case.1d.v1",
      `${entry.id} has the wrong schemaVersion.`,
    );
    check(
      data.source === "synthetic",
      `${entry.id} must declare synthetic source data.`,
    );
    check(data.license === "CC-BY-4.0", `${entry.id} must declare CC-BY-4.0.`);
    check(
      typeof data.provenance === "string" && data.provenance.length >= 20,
      `${entry.id} needs meaningful provenance.`,
    );
    check(
      data.input?.runtimeHost === "localhost",
      `${entry.id} must use localhost for the benchmark request.`,
    );
    check(
      Array.isArray(data.input?.stock) && data.input.stock.length > 0,
      `${entry.id} needs stock definitions.`,
    );
    check(
      Array.isArray(data.input?.cuts) && data.input.cuts.length > 0,
      `${entry.id} needs cut definitions.`,
    );

    for (const stock of data.input?.stock ?? []) {
      check(
        Number.isFinite(stock.length) && stock.length > 0,
        `${entry.id} contains invalid stock length.`,
      );
      check(
        stock.quantity === null ||
          (Number.isInteger(stock.quantity) && stock.quantity > 0),
        `${entry.id} contains invalid stock quantity.`,
      );
    }
    for (const cut of data.input?.cuts ?? []) {
      check(
        Number.isFinite(cut.length) && cut.length > 0,
        `${entry.id} contains invalid cut length.`,
      );
      check(
        Number.isInteger(cut.quantity) && cut.quantity > 0,
        `${entry.id} contains invalid cut quantity.`,
      );
    }
    check(
      entry.expected.minimumUnplacedParts <=
        entry.expected.maximumUnplacedParts,
      `${entry.id} has an inverted unplaced range.`,
    );
  }

  const caseFiles = (await readdir(join(suiteDir, "cases"))).filter((name) =>
    name.endsWith(".json"),
  );
  check(
    caseFiles.length === ids.size,
    "The cases directory and manifest must contain the same number of JSON cases.",
  );
}

async function validate2dCases() {
  const suiteDir = join(root, "datasets", "2d", "v1");
  const manifest = await readJson(join(suiteDir, "manifest.json"));
  if (!manifest) return;

  check(
    manifest.schemaVersion === "cutnesting.benchmark.manifest.2d.v1",
    "Unexpected 2D suite schemaVersion.",
  );
  check(
    manifest.suiteVersion === "1.0.0",
    "The 2D v1 directory must contain suite version 1.0.0.",
  );
  check(
    manifest.dimension === "2d",
    "The 2D manifest must declare dimension 2d.",
  );
  check(
    Array.isArray(manifest.cases) && manifest.cases.length >= 5,
    "The 2D suite must contain at least five cases.",
  );

  const ids = new Set();
  for (const entry of manifest.cases ?? []) {
    check(
      typeof entry.id === "string" && /^2d-[a-z0-9-]+$/.test(entry.id),
      `Invalid 2D case id: ${entry.id}`,
    );
    check(!ids.has(entry.id), `Duplicate 2D case id: ${entry.id}`);
    ids.add(entry.id);

    const casePath = safeChild(suiteDir, entry.file);
    check(Boolean(casePath), `${entry.id} has an unsafe file path.`);
    if (!casePath) continue;
    const data = await readJson(casePath);
    if (!data) continue;

    check(data.id === entry.id, `${entry.id} does not match its case file id.`);
    check(
      data.schemaVersion === "cutnesting.benchmark.case.2d.v1",
      `${entry.id} has the wrong schemaVersion.`,
    );
    check(
      data.source === "synthetic",
      `${entry.id} must declare synthetic source data.`,
    );
    check(data.license === "CC-BY-4.0", `${entry.id} must declare CC-BY-4.0.`);
    check(
      typeof data.provenance === "string" && data.provenance.length >= 20,
      `${entry.id} needs meaningful provenance.`,
    );
    check(
      data.input?.runtimeHost === "localhost",
      `${entry.id} must use localhost for the benchmark request.`,
    );
    check(
      Number.isInteger(data.input?.deterministicSeed),
      `${entry.id} must declare an integer deterministic seed.`,
    );
    check(
      Array.isArray(data.input?.lockedPlacements) &&
        data.input.lockedPlacements.length === 0,
      `${entry.id} must not depend on locked placements.`,
    );
    check(
      Array.isArray(data.input?.parts) && data.input.parts.length > 0,
      `${entry.id} needs part definitions.`,
    );
    check(
      Array.isArray(data.input?.sheets) && data.input.sheets.length > 0,
      `${entry.id} needs sheet definitions.`,
    );

    let requestedParts = 0;
    for (const part of data.input?.parts ?? []) {
      check(
        Number.isInteger(part.quantity) && part.quantity > 0,
        `${entry.id} contains invalid part quantity.`,
      );
      requestedParts += Number.isInteger(part.quantity) ? part.quantity : 0;
      checkGeometry(part.geometry, `${entry.id} part ${part.id}`);
      check(
        Array.isArray(part.allowedRotations) &&
          part.allowedRotations.length > 0,
        `${entry.id} part ${part.id} needs allowed rotations.`,
      );
    }
    for (const sheet of data.input?.sheets ?? []) {
      check(
        Number.isInteger(sheet.quantity) && sheet.quantity > 0,
        `${entry.id} contains invalid sheet quantity.`,
      );
      checkGeometry(sheet.geometry, `${entry.id} sheet ${sheet.id}`);
    }
    check(
      Number.isInteger(entry.expected?.minimumPlacedParts) &&
        entry.expected.minimumPlacedParts >= 0 &&
        entry.expected.minimumPlacedParts <= requestedParts,
      `${entry.id} has an invalid minimum placed count.`,
    );
    check(
      Number.isInteger(entry.expected?.maximumUnplacedParts) &&
        entry.expected.maximumUnplacedParts >= 0 &&
        entry.expected.maximumUnplacedParts <= requestedParts,
      `${entry.id} has an invalid maximum unplaced count.`,
    );
    check(
      Array.isArray(entry.expected?.allowedSolverStatuses) &&
        entry.expected.allowedSolverStatuses.length > 0,
      `${entry.id} needs an allowed solver status.`,
    );
  }

  const caseFiles = (await readdir(join(suiteDir, "cases"))).filter((name) =>
    name.endsWith(".json"),
  );
  check(
    caseFiles.length === ids.size,
    "The 2D cases directory and manifest must contain the same number of JSON cases.",
  );
}

function checkGeometry(geometry, label) {
  const outerArea = ringArea(geometry?.outer);
  const holeArea = (geometry?.holes ?? []).reduce(
    (total, ring) => total + ringArea(ring),
    0,
  );
  check(
    Number.isFinite(outerArea) && outerArea > 0,
    `${label} needs a valid outer polygon.`,
  );
  check(
    Number.isFinite(holeArea) && holeArea >= 0 && outerArea > holeArea,
    `${label} has invalid hole area.`,
  );
}

function ringArea(points) {
  if (!Array.isArray(points) || points.length < 3) return Number.NaN;
  let twiceArea = 0;
  for (let index = 0; index < points.length; index += 1) {
    const current = points[index];
    const next = points[(index + 1) % points.length];
    if (![current?.x, current?.y, next?.x, next?.y].every(Number.isFinite)) {
      return Number.NaN;
    }
    twiceArea += current.x * next.y - next.x * current.y;
  }
  return Math.abs(twiceArea / 2);
}

async function validateSamples() {
  const sampleDir = join(root, "samples");
  const manifest = await readJson(join(sampleDir, "manifest.json"));
  if (!manifest) return;
  check(
    manifest.source === "synthetic",
    "Sample manifest must declare synthetic source data.",
  );
  check(
    manifest.license === "CC-BY-4.0",
    "Sample manifest must declare CC-BY-4.0.",
  );
  check(
    Array.isArray(manifest.fixtures) && manifest.fixtures.length >= 8,
    "Expected at least eight geometry fixtures.",
  );

  const ids = new Set();
  for (const fixture of manifest.fixtures ?? []) {
    check(!ids.has(fixture.id), `Duplicate fixture id: ${fixture.id}`);
    ids.add(fixture.id);
    const fixturePath = safeChild(sampleDir, fixture.path);
    check(Boolean(fixturePath), `${fixture.id} has an unsafe path.`);
    if (!fixturePath) continue;
    try {
      const info = await stat(fixturePath);
      check(
        info.isFile() && info.size > 0,
        `${fixture.id} must reference a non-empty file.`,
      );
    } catch {
      failures.push(`${fixture.id} references a missing file: ${fixture.path}`);
    }
    check(
      extname(fixture.path).slice(1) === fixture.format,
      `${fixture.id} format does not match its extension.`,
    );
  }
}

async function validateTemplates() {
  const templateDir = join(root, "templates");
  const names = (await readdir(templateDir)).filter((name) =>
    name.endsWith(".csv"),
  );
  check(names.length >= 5, "Expected four 1D CSVs and one 2D CSV.");
  for (const name of names) {
    const [header, ...rows] = (await readFile(join(templateDir, name), "utf8"))
      .trim()
      .split(/\r?\n/);
    check(rows.length > 0, `${name} must contain sample rows.`);
    if (name.startsWith("1d-")) {
      check(
        header === "type,label,length_mm,quantity,cost,priority",
        `${name} has an incompatible 1D header.`,
      );
      check(
        rows.some((row) => row.startsWith("stock,")),
        `${name} needs a stock row.`,
      );
      check(
        rows.some((row) => row.startsWith("cut,")),
        `${name} needs a cut row.`,
      );
    } else {
      check(
        header ===
          "type,name,width,height,quantity,unit,material,grade,thickness,cost,is_remnant,grain,rotation,priority",
        `${name} has an incompatible 2D header.`,
      );
      check(
        rows.some((row) => row.startsWith("part,")),
        `${name} needs a part row.`,
      );
      check(
        rows.some((row) => row.startsWith("stock,")),
        `${name} needs a stock row.`,
      );
    }
  }
}

async function validateResults() {
  const resultDir = join(root, "results", "1d", "v1.0.1");
  const resultPath = join(resultDir, "reference-windows-x64-i5-9400f.json");
  const summaryPath = join(
    resultDir,
    "reference-windows-x64-i5-9400f.summary.csv",
  );
  const report = await readJson(resultPath);
  const manifest = await readJson(
    join(root, "datasets", "1d", "v1", "manifest.json"),
  );
  if (!report || !manifest) return;

  check(
    report.schemaVersion === "cutnesting.benchmark.run.1d.v1",
    "The published 1D result has the wrong schemaVersion.",
  );
  check(
    report.suiteVersion === manifest.suiteVersion,
    "Result and suite versions differ.",
  );
  check(
    report.methodologyVersion === manifest.methodologyVersion,
    "Result and methodology versions differ.",
  );
  check(
    report.engine?.executionTarget === "native-rust",
    "The reference result must declare native-rust.",
  );
  check(
    report.timingPolicy?.warmupRuns === 3,
    "The reference result must contain three warmups.",
  );
  check(
    report.timingPolicy?.measuredRuns === 30,
    "The reference result must contain 30 measured runs.",
  );
  check(
    report.source?.dirty === false,
    "The reference engine worktree must be clean.",
  );
  check(
    report.source?.commit === "9f3b06fb90b8ff83742caed3bc796da109751896",
    "The reference engine commit changed unexpectedly.",
  );
  check(
    report.datasetSource?.dirty === false,
    "The reference dataset worktree must be clean.",
  );
  check(
    report.datasetSource?.ref === "v1.0.1",
    "The reference result must name dataset tag v1.0.1.",
  );
  check(
    report.datasetSource?.commit === "10af572d9e680a9079f59772d5f7693315aee7fa",
    "The reference dataset commit changed unexpectedly.",
  );
  check(
    Array.isArray(report.cases) &&
      report.cases.length === manifest.cases.length,
    "The reference result must contain every suite case.",
  );

  const expectedIds = new Set(manifest.cases.map((entry) => entry.id));
  const resultIds = new Set();
  for (const result of report.cases ?? []) {
    resultIds.add(result.caseId);
    check(
      expectedIds.has(result.caseId),
      `Unknown result case: ${result.caseId}`,
    );
    check(
      result.validation?.valid === true,
      `${result.caseId} did not pass independent validation.`,
    );
    check(
      result.validation?.errors?.length === 0,
      `${result.caseId} contains validation errors.`,
    );
    check(
      result.timing?.rawSolveTimeMs?.length ===
        report.timingPolicy.measuredRuns,
      `${result.caseId} has an incomplete timing series.`,
    );
    check(
      result.timing?.rawSolveTimeMs?.every(
        (value) => Number.isFinite(value) && value >= 0,
      ),
      `${result.caseId} contains an invalid timing sample.`,
    );

    const metric = result.metrics ?? {};
    const balancedLength =
      metric.finishedPartLength +
      metric.kerfLossLength +
      metric.trimLossLength +
      metric.reusableRemnantLength +
      metric.scrapLeftoverLength;
    check(
      Math.abs(metric.stockInputLength - balancedLength) <= 0.001,
      `${result.caseId} does not satisfy the material balance.`,
    );
    check(
      Math.abs(
        metric.disposableMaterialLength -
          (metric.kerfLossLength +
            metric.trimLossLength +
            metric.scrapLeftoverLength),
      ) <= 0.001,
      `${result.caseId} has inconsistent disposable material.`,
    );
  }
  check(
    resultIds.size === expectedIds.size,
    "The reference result contains duplicate or missing cases.",
  );

  const artifactGroups = [
    [report.artifacts?.manifest],
    report.artifacts?.cases,
    report.artifacts?.schemas,
  ];
  for (const artifact of artifactGroups.flat().filter(Boolean)) {
    const artifactPath = safeChild(root, artifact.path);
    check(
      Boolean(artifactPath),
      `Result artifact has an unsafe path: ${artifact.path}`,
    );
    if (!artifactPath) continue;
    const content = await readFile(artifactPath);
    const sha256 = createHash("sha256").update(content).digest("hex");
    check(
      content.length === artifact.bytes,
      `Result artifact byte count changed: ${artifact.path}`,
    );
    check(
      sha256 === artifact.sha256,
      `Result artifact hash changed: ${artifact.path}`,
    );
  }

  const summaryLines = (await readFile(summaryPath, "utf8"))
    .trim()
    .split(/\r?\n/u);
  check(
    summaryLines.length === manifest.cases.length + 1,
    "The result summary has the wrong row count.",
  );
  const summaryIds = new Set(
    summaryLines.slice(1).map((line) => line.split(",", 1)[0]),
  );
  check(
    summaryIds.size === expectedIds.size &&
      [...expectedIds].every((id) => summaryIds.has(id)),
    "The result summary must contain every suite case exactly once.",
  );
}

async function validate2dResults() {
  const resultDir = join(root, "results", "2d", "v1.1.0");
  const resultPath = join(resultDir, "reference-windows-x64-i5-9400f.json");
  const summaryPath = join(
    resultDir,
    "reference-windows-x64-i5-9400f.summary.csv",
  );
  const report = await readJson(resultPath);
  const manifest = await readJson(
    join(root, "datasets", "2d", "v1", "manifest.json"),
  );
  if (!report || !manifest) return;

  check(
    report.schemaVersion === "cutnesting.benchmark.run.2d.v1",
    "The published 2D result has the wrong schemaVersion.",
  );
  check(
    report.suiteVersion === manifest.suiteVersion,
    "2D result and suite versions differ.",
  );
  check(
    report.methodologyVersion === manifest.methodologyVersion,
    "2D result and methodology versions differ.",
  );
  check(
    report.engine?.executionTarget === "native-rust",
    "The 2D reference result must declare native-rust.",
  );
  check(
    report.timingPolicy?.warmupRuns === 3,
    "The 2D reference result must contain three warmups.",
  );
  check(
    report.timingPolicy?.measuredRuns === 30,
    "The 2D reference result must contain 30 measured runs.",
  );
  check(
    report.source?.dirty === false,
    "The 2D reference engine worktree must be clean.",
  );
  check(
    report.source?.commit === "b974023d6c66aa19959dd8d9f2dc1e88fb56cefb",
    "The 2D reference engine commit changed unexpectedly.",
  );
  check(
    report.datasetSource?.dirty === false,
    "The 2D reference dataset worktree must be clean.",
  );
  check(
    report.datasetSource?.ref === "v1.1.0",
    "The 2D reference result must name dataset tag v1.1.0.",
  );
  check(
    report.datasetSource?.commit === "403f9c4eaea7757d2ba6106e917d4d7657675c72",
    "The 2D reference dataset commit changed unexpectedly.",
  );
  check(
    report.interpretation?.limitation?.includes(
      "not disposable manufacturing waste",
    ),
    "The 2D result must preserve the unused-area limitation.",
  );
  check(
    Array.isArray(report.cases) &&
      report.cases.length === manifest.cases.length,
    "The 2D reference result must contain every suite case.",
  );

  const expectedIds = new Set(manifest.cases.map((entry) => entry.id));
  const resultIds = new Set();
  for (const result of report.cases ?? []) {
    resultIds.add(result.caseId);
    check(
      expectedIds.has(result.caseId),
      `Unknown 2D result case: ${result.caseId}`,
    );
    check(
      result.validation?.valid === true,
      `${result.caseId} did not pass independent 2D validation.`,
    );
    check(
      result.validation?.errors?.length === 0,
      `${result.caseId} contains 2D validation errors.`,
    );
    check(
      result.validation?.areaAccountingValid === true,
      `${result.caseId} did not pass area accounting.`,
    );
    check(
      result.validation?.solverInvariantsValid === true,
      `${result.caseId} did not pass production solver invariants.`,
    );
    check(
      result.timing?.rawSolveTimeMs?.length ===
        report.timingPolicy.measuredRuns,
      `${result.caseId} has an incomplete 2D timing series.`,
    );
    check(
      result.timing?.rawSolveTimeMs?.every(
        (value) => Number.isFinite(value) && value >= 0,
      ),
      `${result.caseId} contains an invalid 2D timing sample.`,
    );

    const metric = result.metrics ?? {};
    check(
      Math.abs(
        metric.totalSheetArea -
          (metric.placedPartArea + metric.estimatedUnusedArea),
      ) <= 0.01,
      `${result.caseId} does not satisfy 2D area balance.`,
    );
    check(
      Math.abs(
        metric.utilizationPercent + metric.estimatedUnusedAreaPercent - 100,
      ) <= 0.001,
      `${result.caseId} has inconsistent utilization percentages.`,
    );
    check(
      metric.placedParts + metric.unplacedParts === metric.totalParts,
      `${result.caseId} has inconsistent part counts.`,
    );
  }
  check(
    resultIds.size === expectedIds.size,
    "The 2D reference result contains duplicate or missing cases.",
  );

  const artifactGroups = [
    [report.artifacts?.manifest],
    report.artifacts?.cases,
    report.artifacts?.schemas,
  ];
  for (const artifact of artifactGroups.flat().filter(Boolean)) {
    const artifactPath = safeChild(root, artifact.path);
    check(
      Boolean(artifactPath),
      `2D result artifact has an unsafe path: ${artifact.path}`,
    );
    if (!artifactPath) continue;
    const content = await readFile(artifactPath);
    const sha256 = createHash("sha256").update(content).digest("hex");
    check(
      content.length === artifact.bytes,
      `2D result artifact byte count changed: ${artifact.path}`,
    );
    check(
      sha256 === artifact.sha256,
      `2D result artifact hash changed: ${artifact.path}`,
    );
  }

  const summaryLines = (await readFile(summaryPath, "utf8"))
    .trim()
    .split(/\r?\n/u);
  check(
    summaryLines.length === manifest.cases.length + 1,
    "The 2D result summary has the wrong row count.",
  );
  const summaryIds = new Set(
    summaryLines.slice(1).map((line) => line.split(",", 1)[0]),
  );
  check(
    summaryIds.size === expectedIds.size &&
      [...expectedIds].every((id) => summaryIds.has(id)),
    "The 2D result summary must contain every suite case exactly once.",
  );
}

await validateCases();
await validate2dCases();
await validateSamples();
await validateTemplates();
await validateResults();
await validate2dResults();

if (failures.length > 0) {
  console.error(
    `Repository validation failed with ${failures.length} issue(s):`,
  );
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exitCode = 1;
} else {
  console.log(`Repository validation passed (${checks} checks).`);
}
