import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const checksumPath = join(root, "SHA256SUMS");
const write = process.argv.includes("--write");
const ignoredDirectories = new Set([".git", "node_modules", "tmp"]);
const files = await walk(root);
const lines = [];

for (const path of files) {
  if (path === checksumPath) continue;
  const content = await readFile(path);
  const hash = createHash("sha256").update(content).digest("hex");
  const repositoryPath = relative(root, path).split(sep).join("/");
  lines.push(`${hash}  ${repositoryPath}`);
}

const expected = `${lines.sort().join("\n")}\n`;
if (write) {
  await writeFile(checksumPath, expected, "utf8");
  console.log(`Wrote SHA256SUMS for ${lines.length} files.`);
} else {
  let actual = "";
  try {
    actual = await readFile(checksumPath, "utf8");
  } catch {
    // Report the same actionable drift message for a missing checksum file.
  }
  if (actual !== expected) {
    console.error("SHA256SUMS is missing or stale.");
    reportDifference(actual, expected);
    console.error("Run npm run generate:checksums and commit the result.");
    process.exitCode = 1;
  } else {
    console.log(`Checksum verification passed (${lines.length} files).`);
  }
}

function reportDifference(actual, expected) {
  const actualLines = new Set(actual.split(/\r?\n/u).filter(Boolean));
  const expectedLines = new Set(expected.split(/\r?\n/u).filter(Boolean));
  const missing = [...expectedLines].filter((line) => !actualLines.has(line));
  const stale = [...actualLines].filter((line) => !expectedLines.has(line));

  for (const line of missing) console.error(`Expected: ${line}`);
  for (const line of stale) console.error(`Found:    ${line}`);
}

async function walk(directory) {
  const output = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name === ".git") continue;
    if (entry.isDirectory() && ignoredDirectories.has(entry.name)) continue;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) output.push(...(await walk(path)));
    else if (entry.isFile()) output.push(path);
  }
  return output;
}
