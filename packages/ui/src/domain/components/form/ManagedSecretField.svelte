<script lang="ts">
  import { onDestroy, tick } from "svelte";
  import { Eye, EyeOff, Save, SquarePen, X } from "@lucide/svelte";
  import { Button } from "@lapismd/design-core/shadcn/button";
  import * as ButtonGroup from "@lapismd/design-core/shadcn/button-group";
  import * as InputGroup from "@lapismd/design-core/shadcn/input-group";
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
  let revealed = $state(false);
  let saving = $state(false);
  let draft = $state("");
  let error = $state("");
  let input = $state<HTMLInputElement | null>(null);
  let editButton = $state<HTMLButtonElement | null>(null);
  const visibilityAction = $derived(
    revealed ? "Hide key value" : "Show key value",
  );

  async function startEditing() {
    editing = true;
    await tick();
    input?.focus();
  }

  async function closeEditor() {
    draft = "";
    revealed = false;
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

<div class="managed-secret-field w-full min-w-0">
  <InputGroup.Root aria-label={ariaLabel} class="min-w-0">
    {#if editing}
      <InputGroup.Input
        bind:ref={input}
        bind:value={draft}
        class="min-w-0 flex-1"
        type={revealed ? "text" : "password"}
        aria-label="Key value"
        aria-invalid={Boolean(error)}
        placeholder={configured ? "Enter new key" : "Enter key"}
        autocomplete="new-password"
        autocapitalize="off"
        spellcheck={false}
        disabled={saving || disabled}
        onkeydown={handleInputKey}
      />
      <InputGroup.Addon
        align="inline-end"
        class="key-field-actions ml-auto shrink-0"
      >
        <ButtonGroup.Root aria-label="Key edit actions">
          <Button
            type="button"
            variant="secondary"
            size="icon-sm"
            aria-label={visibilityAction}
            title={visibilityAction}
            disabled={saving || disabled}
            onclick={() => (revealed = !revealed)}
          >
            {#if revealed}<EyeOff aria-hidden="true" />{:else}<Eye
                aria-hidden="true"
              />{/if}
          </Button>
          <ButtonGroup.Separator />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={saving || disabled}
            onclick={save}
          >
            <Save data-icon="inline-start" aria-hidden="true" />
            {saving ? "Saving…" : "Save"}
          </Button>
          <ButtonGroup.Separator />
          <Button
            type="button"
            variant="secondary"
            size="icon-sm"
            aria-label="Cancel key edit"
            title="Cancel key edit"
            disabled={saving}
            onclick={closeEditor}
          >
            <X aria-hidden="true" />
          </Button>
        </ButtonGroup.Root>
      </InputGroup.Addon>
    {:else}
      <span class="min-w-0 flex-1 truncate pl-3 text-sm text-muted-foreground">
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
        <InputGroup.Addon
          align="inline-end"
          class="key-field-actions ml-auto shrink-0"
        >
          <Button
            bind:ref={editButton}
            type="button"
            variant="secondary"
            size="sm"
            aria-label={`${action} (${ariaLabel})`}
            {disabled}
            onclick={startEditing}
          >
            <SquarePen data-icon="inline-start" aria-hidden="true" />
            {action}
          </Button>
        </InputGroup.Addon>
      {/if}
    {/if}
  </InputGroup.Root>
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
  .managed-secret-field :global(.key-field-actions) {
    align-self: stretch;
    align-items: stretch;
    margin-inline-end: 0;
    padding: 0;
  }

  .managed-secret-field :global(.key-field-actions button) {
    height: auto;
    border: 0;
  }

  .managed-secret-field :global(.key-field-actions button:first-child) {
    border-start-start-radius: 0;
    border-end-start-radius: 0;
  }

  .managed-secret-field
    :global(.key-field-actions [data-slot="button-group-separator"]) {
    margin-block: 0;
  }
</style>
