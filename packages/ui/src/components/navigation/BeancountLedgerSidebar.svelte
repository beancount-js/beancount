<script lang="ts">
  import { Settings } from "@lucide/svelte";
  import { Button } from "@lapismd/design-core/shadcn/button";
  import { untrack } from "svelte";
  import type { BeancountController } from "../../controller";
  import { provideStudioPresentation } from "../application/presentation";
  import BeancountNavigation from "./BeancountNavigation.svelte";

  let {
    controller,
    onNavigate,
  }: { controller: BeancountController; onNavigate: () => void } = $props();
  provideStudioPresentation(untrack(() => controller));
</script>

<section
  class="beancount beancount-ledger-sidebar"
  aria-label="Beancount ledger"
>
  <header>
    <span>{controller.state.snapshot?.project.name ?? "Beancount"}</span>
    <Button
      variant="ghost"
      size="icon-sm"
      class="beancount-ledger-settings"
      aria-label="Open ledger settings"
      onclick={() => {
        controller.actions.openSettings();
        onNavigate();
      }}><Settings /></Button
    >
  </header>
  <BeancountNavigation
    {controller}
    {onNavigate}
    ledgerLabel="Workspace ledger"
  />
</section>

<style>
  section {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
    overflow: hidden;
  }
  header {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.125rem 0.5rem;
    border-bottom: 1px solid var(--sidebar-border, var(--border));
    color: var(--muted-foreground);
    font-size: 0.75rem;
    font-weight: 500;
  }
  header :global(.beancount-ledger-settings) {
    width: 1.5rem;
    height: 1.5rem;
    min-height: 0;
    padding: 0;
  }
  header span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
