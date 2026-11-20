/** The host keeps a draft and submits it with the revision it originally read. */
export interface EmbeddedLedgerSource {
  readonly path: string;
  readonly contents: string;
  readonly revision: string;
  save(contents: string, expectedRevision: string): Promise<void>;
}

export { default as BeancountWorkspaceSurface } from "./BeancountWorkspaceSurface.svelte";
