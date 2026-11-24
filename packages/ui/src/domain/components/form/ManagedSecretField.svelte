<script lang="ts">
  import { onDestroy, tick } from "svelte";
  import { Pencil, Save, X } from "@lucide/svelte";
  import { Button } from "@lapismd/design-core/shadcn/button";
  import { Input } from "@lapismd/design-core/shadcn/input";
  import type {
    StoreIngestionCredential,
    IngestionConfigResponse,
    IngestionCredentialOption,
    IngestionCredentialTarget,
  } from "../../ingestion/types";

  let {
    value,
    options,
    ariaLabel,
    storage,
    target,
    storeCredential,
    disabled = false,
    onChange,
  }: {
    value: string;
    options: IngestionCredentialOption[];
    ariaLabel: string;
    target?: IngestionCredentialTarget;
    storage?: IngestionConfigResponse["credentialStorage"];
    storeCredential?: StoreIngestionCredential;
    disabled?: boolean;
    onChange: (value: string) => void;
  } = $props();

  const configured = $derived(options.some((option) => option.value === value));
  const action = $derived(configured ? "Update key" : "Set key");
  const lifetime = new AbortController();
  onDestroy(() => lifetime.abort());
  let editing = $state(false);
  let saving = $state(false);
  let draft = $state("");
  let error = $state("");
  let input = $state<HTMLInputElement | null>(null);
  let editButton = $state<HTMLButtonElement | null>(null);

  async function startEditing() {
    editing = true;
    await tick();
    input?.focus();
  }

  async function closeEditor() {
    draft = "";
    error = "";
    editing = false;
    await tick();
    editButton?.focus();
  }

  async function save() {
    if (!storeCredential || !target || saving || disabled) return;
    if (!draft.trim()) {
      error = "Enter the key value.";
      input?.focus();
      return;
    }
    saving = true;
    error = "";
    try {
      const option = await storeCredential(target, draft, lifetime.signal);
      if (!lifetime.signal.aborted) {
        onChange(option.value);
        await closeEditor();
      }
    } catch {
      if (!lifetime.signal.aborted) {
        error = "Could not save the key. Try again.";
      }
    } finally {
      saving = false;
    }
    if (error) {
      await tick();
      input?.focus();
    }
  }

  function handleInputKey(event: KeyboardEvent) {
    if (event.key !== "Enter" && event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    if (saving) return;
    if (event.key === "Enter") void save();
    else void closeEditor();
  }
</script>

<div class="w-full min-w-0">
  <div
    role="group"
    aria-label={ariaLabel}
    class="key-field flex min-h-9 w-full min-w-0 items-center gap-2 rounded-md border border-input bg-background py-0.5 pl-3 pr-1 text-sm shadow-sm"
  >
    {#if editing}
      <Input
        bind:ref={input}
        bind:value={draft}
        class="min-w-0 flex-1"
        type="password"
        aria-label="Key value"
        aria-invalid={Boolean(error)}
        placeholder={configured ? "Enter new key" : "Enter key"}
        autocomplete="new-password"
        spellcheck={false}
        disabled={saving || disabled}
        onkeydown={handleInputKey}
      />
      <Button
        type="button"
        variant="ghost"
        size="sm"
        class="shrink-0"
        disabled={saving || disabled}
        onclick={save}
      >
        <Save data-icon="inline-start" aria-hidden="true" />
        {saving ? "Saving…" : "Save"}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        class="shrink-0"
        aria-label="Cancel key edit"
        title="Cancel key edit"
        disabled={saving}
        onclick={closeEditor}
      >
        <X aria-hidden="true" />
      </Button>
    {:else}
      <span class="min-w-0 flex-1 truncate text-muted-foreground">
        {#if configured}
          <span aria-hidden="true" data-key-mask class="tracking-wider"
            >••••••••</span
          >
          <span class="sr-only">Key stored in Lapis</span>
        {:else}
          No key stored
        {/if}
      </span>
      {#if storage && storeCredential && target}
        <Button
          bind:ref={editButton}
          type="button"
          variant="ghost"
          size="sm"
          class="shrink-0"
          aria-label={`${action} (${ariaLabel})`}
          {disabled}
          onclick={startEditing}
        >
          <Pencil data-icon="inline-start" aria-hidden="true" />
          {action}
        </Button>
      {/if}
    {/if}
  </div>
  {#if editing && storage === "session"}
    <p class="mt-1 text-xs text-muted-foreground">
      Use a test key. This preview clears keys when it closes.
    </p>
  {/if}
  {#if error}<p role="alert" class="mt-1 text-sm text-destructive">
      {error}
    </p>{/if}
</div>

<style>
  .key-field :global(input) {
    height: 2rem;
    padding: 0;
    border: 0;
    background: transparent;
    box-shadow: none;
  }

  .key-field:has(:global(input:focus-visible)) {
    outline: 2px solid var(--ring);
    outline-offset: 2px;
  }
</style>
