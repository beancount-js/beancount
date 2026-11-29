import { readFile } from "node:fs/promises";

const packages = [
  "beancount",
  "beangulp",
  "beanquery",
  "codemirror-lang-beancount",
  "connector-lunchflow",
  "connector-monzo",
  "connector-starling",
  "filters",
  "parser",
  "server",
  "ui",
  "web",
  "workspace",
];

for (const directory of packages) {
  const manifest = JSON.parse(
    await readFile(
      new URL(`../packages/${directory}/package.json`, import.meta.url),
      "utf8",
    ),
  );
  const response = await fetch(
    `https://registry.npmjs.org/${encodeURIComponent(manifest.name)}/${manifest.version}`,
    { headers: { "Cache-Control": "no-cache" } },
  );
  if (!response.ok)
    throw new Error(`${manifest.name}@${manifest.version} is not published`);
  const published = await response.json();
  if (
    published.name !== manifest.name ||
    published.version !== manifest.version ||
    !/^sha512-/.test(published.dist?.integrity ?? "")
  ) {
    throw new Error(`Published metadata mismatch for ${manifest.name}`);
  }
  console.log(`Verified ${manifest.name}@${manifest.version}`);
}
