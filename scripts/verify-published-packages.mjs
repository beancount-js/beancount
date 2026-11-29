import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export const DEFAULT_ATTEMPTS = 31;
export const DEFAULT_DELAY_MS = 10_000;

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

const sleep = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

export async function verifyPublishedPackage(
  manifest,
  {
    attempts = DEFAULT_ATTEMPTS,
    delayMs = DEFAULT_DELAY_MS,
    fetchImpl = globalThis.fetch,
    sleepImpl = sleep,
    warn = console.warn,
  } = {},
) {
  if (!Number.isInteger(attempts) || attempts < 1)
    throw new Error("attempts must be a positive integer");

  const coordinate = `${manifest.name}@${manifest.version}`;
  const url = `https://registry.npmjs.org/${encodeURIComponent(manifest.name)}/${manifest.version}`;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetchImpl(url, {
        headers: { "Cache-Control": "no-cache" },
      });
      if (!response.ok)
        throw new Error(`registry returned HTTP ${response.status}`);

      const published = await response.json();
      if (
        published.name !== manifest.name ||
        published.version !== manifest.version ||
        !/^sha512-/.test(published.dist?.integrity ?? "")
      ) {
        throw new Error(
          "published metadata did not match the package manifest",
        );
      }

      return published;
    } catch (error) {
      if (attempt === attempts) {
        throw new Error(
          `Unable to verify ${coordinate} after ${attempts} attempts: ${error.message}`,
          { cause: error },
        );
      }

      warn(
        `${coordinate} is not visible with a valid integrity receipt yet ` +
          `(attempt ${attempt}/${attempts}); retrying in ${delayMs}ms`,
      );
      await sleepImpl(delayMs);
    }
  }
}

export async function verifyPublishedClosure() {
  for (const directory of packages) {
    const manifest = JSON.parse(
      await readFile(
        new URL(`../packages/${directory}/package.json`, import.meta.url),
        "utf8",
      ),
    );
    await verifyPublishedPackage(manifest);
    console.log(`Verified ${manifest.name}@${manifest.version}`);
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  await verifyPublishedClosure();
}
