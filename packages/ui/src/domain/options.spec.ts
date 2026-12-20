import { describe, expect, test } from "vitest";
import { importData } from "./import/schema";
import { ledgerOptionsSchema } from "./options";

describe("ledgerOptionsSchema", () => {
  test("coerces boolean strings and parses YAML plugin settings", () => {
    const result = ledgerOptionsSchema.strict().safeParse({
      dashboard_collapsed: "true",
      incognito: 0,
      plugins: "auto_accounts:\n  enabled: true\n",
    });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({
      dashboard_collapsed: true,
      incognito: false,
      plugins: { auto_accounts: { enabled: true } },
    });
  });

  test("reports an invalid boolean, invalid YAML and an unknown option", () => {
    const result = ledgerOptionsSchema.strict().safeParse({
      dashboard_collapsed: "maybe",
      incognito: false,
      plugins: "a: [",
      unknown_option: 1,
    });

    expect(result.success).toBe(false);
    const issues = result.error!.issues;
    expect(
      issues.find((issue) => issue.path[0] === "dashboard_collapsed")?.message,
    ).toBe("Invalid boolean value: maybe");
    expect(issues.some((issue) => issue.path[0] === "plugins")).toBe(true);
    expect(
      issues.find((issue) => issue.code === "unrecognized_keys"),
    ).toMatchObject({ keys: ["unknown_option"] });
  });
});

describe("importData", () => {
  test("accepts rows with free-form data and rejects unknown row keys", () => {
    const row = { data: { amount: 1, payee: "Shop" }, account: "Assets:Bank" };

    expect(
      importData.safeParse([{ filename: "a.csv", data: [row] }]).success,
    ).toBe(true);
    expect(
      importData.safeParse([
        { filename: "a.csv", data: [{ ...row, extra: true }] },
      ]).success,
    ).toBe(false);
  });
});
