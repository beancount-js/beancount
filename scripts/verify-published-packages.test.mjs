import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_ATTEMPTS,
  DEFAULT_DELAY_MS,
  verifyPublishedPackage,
} from "./verify-published-packages.mjs";

const manifest = {
  name: "@beancount-js/parser",
  version: "0.2.0",
};

const response = (status, body = {}) => ({
  ok: status >= 200 && status < 300,
  status,
  async json() {
    return body;
  },
});

test("allows five minutes for npm registry propagation", () => {
  assert.equal((DEFAULT_ATTEMPTS - 1) * DEFAULT_DELAY_MS, 300_000);
});

test("retries bounded registry propagation failures before accepting an integrity receipt", async () => {
  const responses = [
    response(404),
    response(404),
    response(200, {
      ...manifest,
      dist: { integrity: "sha512-receipt" },
    }),
  ];
  const delays = [];
  const warnings = [];

  const published = await verifyPublishedPackage(manifest, {
    attempts: 4,
    delayMs: 25,
    fetchImpl: async () => responses.shift(),
    sleepImpl: async (delay) => delays.push(delay),
    warn: (message) => warnings.push(message),
  });

  assert.equal(published.dist.integrity, "sha512-receipt");
  assert.deepEqual(delays, [25, 25]);
  assert.equal(warnings.length, 2);
  assert.match(warnings[0], /attempt 1\/4/);
});

test("retries incomplete metadata while the registry settles", async () => {
  let requestCount = 0;

  await verifyPublishedPackage(manifest, {
    attempts: 2,
    delayMs: 0,
    fetchImpl: async () => {
      requestCount += 1;
      return response(200, {
        ...manifest,
        dist: requestCount === 1 ? {} : { integrity: "sha512-receipt" },
      });
    },
    sleepImpl: async () => {},
    warn: () => {},
  });

  assert.equal(requestCount, 2);
});

test("fails with the final registry result after the retry budget", async () => {
  let requestCount = 0;
  let sleepCount = 0;

  await assert.rejects(
    verifyPublishedPackage(manifest, {
      attempts: 3,
      delayMs: 0,
      fetchImpl: async () => {
        requestCount += 1;
        return response(503);
      },
      sleepImpl: async () => {
        sleepCount += 1;
      },
      warn: () => {},
    }),
    /Unable to verify @beancount-js\/parser@0\.2\.0 after 3 attempts: registry returned HTTP 503/,
  );

  assert.equal(requestCount, 3);
  assert.equal(sleepCount, 2);
});
