<script lang="ts">
  import FilterCommandPicker from "../../../../components/forms/FilterCommandPicker.svelte";
  import { Pencil } from "@lucide/svelte";
  import { readable } from "svelte/store";
  import { untrack } from "svelte";
  import { useContext } from "../../../context";
  import { useBeancountController } from "../../../../controller/context";
  import {
    accountAppearanceStore,
    merchantLogosForController,
    type AccountAppearance,
  } from "../../../lib/account-appearance";

  let {
    class: klass,
    items,
    value = "",
    nodeName,
    onValueChange,
  }: {
    class?: string;
    items:
      | Array<{ label: string; value: string }>
      | (() => Array<{ label: string; value: string }>);
    value: string;
    nodeName: string;
    onValueChange: (value: string) => void;
  } = $props();
  const isAccount = $derived(nodeName === "AccountName");
  let pickerReady = $state(false);
  const choices = $derived(
    !isAccount || pickerReady ? (Array.isArray(items) ? items : items()) : [],
  );
  const app = useContext();
  const controller = useBeancountController();
  const appearances = app
    ? accountAppearanceStore(app.ledgerData)
    : readable(new Map<string, AccountAppearance>());
  let logos = $state(new Map<string, string>());
  const options = $derived(
    choices.map((option) => {
      const appearance = isAccount ? $appearances.get(option.value) : undefined;
      return appearance
        ? {
            ...option,
            accent: appearance.color,
            imageUrl: appearance.merchantId
              ? logos.get(appearance.merchantId)
              : undefined,
          }
        : option;
    }),
  );
  $effect(() => {
    const projectId = controller?.state.snapshot?.project.id;
    logos = new Map();
    let current = true;
    if (
      isAccount &&
      pickerReady &&
      controller &&
      projectId &&
      [...$appearances.values()].some((appearance) => appearance.merchantId)
    )
      untrack(() => {
        void merchantLogosForController(controller, projectId).then((next) => {
          if (current) logos = next;
        });
      });
    return () => {
      current = false;
    };
  });
</script>

<span
  class={klass}
  class:cm-inline-account={isAccount}
  data-inline-account={isAccount ? value : undefined}
  role="presentation"
  onfocusin={() => (pickerReady = true)}
  onpointerdown={() => (pickerReady = true)}
>
  {#if isAccount}
    <span class="cm-inline-account__pencil" aria-hidden="true">
      <Pencil size={12} />
    </span>
  {/if}
  <FilterCommandPicker
    label="Account"
    ariaLabel={isAccount ? "Edit account" : "Account"}
    {options}
    {value}
    allowCustom
    onChange={onValueChange}
  />
</span>

<style>
  /* Reuse posting whitespace and reserve any extra width the button needs. */
  :global(.cm-account-combo-host[data-node-name="AccountName"]) {
    --inline-account-target: 1.5rem;
    position: relative;
    z-index: 1;
    display: inline-flex;
    width: var(--inline-account-target);
    margin-inline-start: 0.125rem;
    margin-inline-end: calc(
      -1 * min(var(--inline-account-gap), var(--inline-account-target) +
            0.125rem)
    );
    vertical-align: middle;
  }
  .cm-inline-account {
    position: relative;
    display: inline-flex;
    width: var(--inline-account-target);
    height: 1rem;
  }
  .cm-inline-account__pencil {
    position: absolute;
    display: grid;
    place-items: center;
    z-index: 1;
    inset: 0;
    color: var(--muted-foreground);
    pointer-events: none;
  }
  .cm-inline-account :global(.ui-filter-command-picker__trigger) {
    position: absolute;
    inset-inline-start: 0;
    inset-block-start: 50%;
    translate: 0 -50%;
    width: var(--inline-account-target);
    height: var(--inline-account-target);
    min-height: 0;
    padding: 0;
    border: 0;
    border-radius: 0.25rem;
    background: transparent;
    box-shadow: none;
  }
  .cm-inline-account :global(.ui-filter-command-picker__trigger:hover) {
    background: var(--accent);
  }
  .cm-inline-account :global(.ui-filter-command-picker__trigger:focus-visible) {
    outline: 2px solid var(--ring);
    outline-offset: 2px;
  }
  .cm-inline-account :global(.ui-filter-command-picker__label),
  .cm-inline-account :global(.ui-filter-command-picker__image),
  .cm-inline-account :global(.ui-filter-command-picker__swatch),
  .cm-inline-account :global(.ui-filter-command-picker__trigger > svg) {
    display: none;
  }
</style>
