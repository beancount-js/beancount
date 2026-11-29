import { readdir, readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const entries = await readdir(new URL("packages/", root), {
  withFileTypes: true,
});
const manifests = new Map();
for (const entry of entries) {
  if (!entry.isDirectory()) continue;
  try {
    const manifest = JSON.parse(
      await readFile(new URL(`packages/${entry.name}/package.json`, root), "utf8"),
    );
    manifests.set(manifest.name, { directory: entry.name, manifest });
  } catch {
    // Non-package directories are outside the publication graph.
  }
}

const closure = new Set();
const queue = ["@beancount-js/ui"];
while (queue.length) {
  const name = queue.shift();
  if (closure.has(name)) continue;
  const item = manifests.get(name);
  if (!item) throw new Error(`Missing Studio workspace package ${name}`);
  closure.add(name);
  for (const [dependency, range] of Object.entries({
    ...item.manifest.dependencies,
    ...item.manifest.optionalDependencies,
    ...item.manifest.peerDependencies,
  })) {
    if (dependency.startsWith("@beancount-js/") && range.startsWith("workspace:"))
      queue.push(dependency);
  }
}

const expected = new Set([
  "@beancount-js/beancount",
  "@beancount-js/beangulp",
  "@beancount-js/beanquery",
  "@beancount-js/codemirror-lang-beancount",
  "@beancount-js/connector-lunchflow",
  "@beancount-js/connector-monzo",
  "@beancount-js/connector-starling",
  "@beancount-js/filters",
  "@beancount-js/parser",
  "@beancount-js/server",
  "@beancount-js/ui",
  "@beancount-js/web",
  "@beancount-js/workspace",
]);
if (
  closure.size !== expected.size ||
  [...closure].some((name) => !expected.has(name))
) {
  throw new Error(`Unexpected published Studio closure: ${[...closure].sort().join(", ")}`);
}

for (const name of closure) {
  const { directory, manifest } = manifests.get(name);
  if (
    manifest.private ||
    manifest.publishConfig?.access !== "public" ||
    manifest.repository?.url !==
      "git+https://github.com/beancount-js/beancount.git" ||
    manifest.repository?.directory !== `packages/${directory}` ||
    !manifest.license
  ) {
    throw new Error(`Incomplete npm publication metadata for ${name}`);
  }
}

for (const host of ["@beancount-js/app", "@beancount-js/cli"]) {
  if (manifests.get(host)?.manifest.private !== true)
    throw new Error(`${host} must remain a private host package`);
}

console.log(`Release graph passed: ${closure.size} public packages, 2 private hosts.`);
