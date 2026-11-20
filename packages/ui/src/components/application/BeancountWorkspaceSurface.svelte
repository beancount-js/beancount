<script lang="ts">
  import { type Snippet, onMount, untrack } from "svelte";
  import { Button } from "@lapismd/design-core/shadcn/button";
  import type { BeancountController } from "../../controller";
  import FinancialDashboard from "../../domain/components/FinancialDashboard.svelte";
  import type { EmbeddedLedgerSource } from "./embedded";
  import { provideStudioPresentation } from "./presentation";

  let {
    controller,
    editor,
  }: {
    controller: BeancountController;
    editor: Snippet<[EmbeddedLedgerSource]>;
  } = $props();

  provideStudioPresentation(untrack(() => controller));
  const routes = [
    { path: "/dashboard", label: "Dashboard" },
    { path: "/editor", label: "Ledger source" },
  ];
  const noAccountLink = () => undefined;
  const isEditor = $derived(controller.state.route.path === "/editor");
  const file = $derived.by((): EmbeddedLedgerSource | undefined => {
    const { snapshot, activeFile } = controller.state;
    const source = snapshot?.ledgerFiles.find(
      ({ path }) => path === activeFile,
    );
    const revision = snapshot?.revisions.find(
      ({ path }) => path === activeFile,
    );
    if (!source || !revision) return;
    return {
      path: source.path,
      contents: source.contents,
      revision: revision.revision,
      save: (contents, expectedRevision) =>
        controller.actions.saveFile(source.path, contents, expectedRevision),
    };
  });

  onMount(() => {
    void controller.initialize().catch(() => {});
  });
</script>

<section class="beancount beancount-embedded" aria-label="Beancount Studio">
  <nav aria-label="Ledger views">
    {#each routes as route (route.path)}
      <Button
        variant="ghost"
        size="sm"
        aria-current={controller.state.route.path === route.path
          ? "page"
          : undefined}
        onclick={() => controller.actions.navigate(route.path)}
        >{route.label}</Button
      >
    {/each}
  </nav>
  <div class="surface">
    {#if !controller.state.snapshot}
      {#if controller.state.error}
        <p role="alert">{controller.state.error}</p>
        <Button onclick={() => controller.actions.retry().catch(() => {})}
          >Retry</Button
        >
      {:else if controller.state.status === "empty"}
        <p>No ledger files</p>
      {:else}
        <p role="status">Loading ledger…</p>
      {/if}
    {:else if isEditor}
      {#if file}
        {#key file.path}
          {@render editor(file)}
        {/key}
      {:else}
        <p role="status">No editable ledger source</p>
      {/if}
    {:else}
      <FinancialDashboard accountHref={noAccountLink} />
    {/if}
  </div>
</section>

<style>
  section,
  .surface {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    overflow: hidden;
  }
  nav {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
    padding: 0.375rem 0.5rem;
    border-bottom: 1px solid var(--border);
  }
  nav :global([aria-current="page"]) {
    background-color: var(--muted);
  }
</style>
