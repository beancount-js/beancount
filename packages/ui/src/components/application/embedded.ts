export interface EmbeddedLedgerEditorCommands {
  onFormat(): void;
  onGotoLine(): void;
}

/** The host keeps a draft and submits it with the revision it originally read. */
export interface EmbeddedLedgerSource {
  readonly path: string;
  readonly contents: string;
  readonly revision: string;
  readonly line?: number;
  save(contents: string, expectedRevision: string): Promise<void>;
  /** Publish the host editor's commands and revision-aware save in the page toolbar. */
  registerSaveAction(
    onSave: () => void,
    disabled: boolean,
    commands?: EmbeddedLedgerEditorCommands,
  ): () => void;
}

export { default as BeancountApplication } from "./BeancountApplication.svelte";
export { default as BeancountLedgerSidebar } from "../navigation/BeancountLedgerSidebar.svelte";
export { createLedgerEditorExtensions } from "../../domain/codemirror/beancount/embedded";
export { formatLedger } from "../../domain/codemirror/beancount/format";
export { showGotoLine } from "../../domain/codemirror/extensions/gotoline";
