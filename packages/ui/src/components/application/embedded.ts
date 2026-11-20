/** The host keeps a draft and submits it with the revision it originally read. */
export interface EmbeddedLedgerSource {
  readonly path: string;
  readonly contents: string;
  readonly revision: string;
  readonly line?: number;
  save(contents: string, expectedRevision: string): Promise<void>;
  /** Publish the editor's save action in the Studio page toolbar. */
  registerSaveAction(onSave: () => void, disabled: boolean): () => void;
}

export { default as BeancountApplication } from "./BeancountApplication.svelte";
export { default as BeancountLedgerSidebar } from "../navigation/BeancountLedgerSidebar.svelte";
export { createLedgerEditorExtensions } from "../../domain/codemirror/beancount/embedded";
