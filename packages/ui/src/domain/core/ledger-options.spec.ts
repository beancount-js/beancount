import { loadString } from "@beancount-js/beancount";
import { describe, expect, test } from "vitest";
import { parseFavaOptions, parseLedgerOptions } from "./ledger";

describe("ledger option directives", () => {
  test("reports an invalid fava-option against its directive", () => {
    const [directives] = loadString(`
      2026-01-01 custom "fava-option" "auto_reload" "maybe"
      2026-01-01 custom "fava-option" "not_an_option" "1"
    `);

    const [, errors] = parseFavaOptions(directives);

    expect(errors.map((error) => error.message)).toEqual(
      expect.arrayContaining([
        "auto_reload: Invalid boolean value: maybe",
        expect.stringMatching(/^not_an_option: /),
      ]),
    );
  });

  test("reports an invalid ledger-option against its directive", () => {
    const [directives] = loadString(`
      2026-01-01 custom "ledger-option" "incognito" "maybe"
    `);

    const [, errors] = parseLedgerOptions(directives);

    expect(errors.map((error) => error.message)).toContain(
      "incognito: Invalid boolean value: maybe",
    );
  });
});
