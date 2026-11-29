import type { Extension, Text } from "@codemirror/state";
import { ViewPlugin } from "@codemirror/view";
import { LedgerSource } from "../../core/ledger";
import { ledgerSetup, ledgerWidgets } from "./setup";

/** Add Studio's ledger controls to one host-owned CodeMirror editor. */
export function createLedgerEditorExtensions(): Extension {
  let document: Text | undefined;
  let parsed: { document: Text | undefined; ledger: LedgerSource } | undefined;

  return [
    ViewPlugin.define((view) => {
      document = view.state.doc;
      return {
        update({ state }) {
          document = state.doc;
        },
      };
    }),
    ledgerWidgets,
    ledgerSetup(() => {
      if (!parsed || parsed.document !== document) {
        parsed = {
          document,
          ledger: new LedgerSource(document?.toString() ?? "", {}),
        };
      }
      return parsed.ledger;
    }),
  ];
}
