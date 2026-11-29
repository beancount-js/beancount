<script lang="ts">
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
  <BeancountNavigation
    {controller}
    {onNavigate}
    ledgerLabel="Workspace ledger"
    onOpenSettings={() => {
      controller.actions.openSettings();
      onNavigate();
    }}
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
</style>
