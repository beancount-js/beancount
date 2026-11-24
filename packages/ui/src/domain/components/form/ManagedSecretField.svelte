<script lang="ts">
  import { onDestroy } from "svelte";
  import { Button } from "@lapismd/design-core/shadcn/button";
  import { Input } from "@lapismd/design-core/shadcn/input";
  import * as Dialog from "@lapismd/design-core/shadcn/dialog";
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
  let open = $state(false);
  let saving = $state(false);
  let error = $state("");

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (!storeCredential || !target || saving) return;
    const form = event.currentTarget as HTMLFormElement;
    const data = new FormData(form);
    const secret = String(data.get("secret") ?? "");
    if (!secret.trim()) {
      error = "Enter the key value.";
      return;
    }
    saving = true;
    error = "";
    try {
      const option = await storeCredential(target, secret, lifetime.signal);
      if (open && !lifetime.signal.aborted) {
        form.reset();
        onChange(option.value);
        open = false;
      }
    } catch {
      if (open) error = "Could not save the secret. Try again.";
    } finally {
      saving = false;
    }
  }
</script>

<div class="flex min-w-0 flex-wrap items-center gap-2">
  <span class="text-sm text-muted-foreground">
    {configured ? "Key stored in Lapis" : "No key stored"}
  </span>
  {#if storage && storeCredential && target}
    <Dialog.Root
      bind:open
      onOpenChange={(next) => {
        if (next) error = "";
      }}
    >
      <Dialog.Trigger>
        {#snippet child({ props })}
          <Button
            {...props}
            type="button"
            variant="outline"
            aria-label={`${action} (${ariaLabel})`}
            {disabled}
          >
            {action}
          </Button>
        {/snippet}
      </Dialog.Trigger>
      <Dialog.Content data-beancount-portal>
        <Dialog.Header>
          <Dialog.Title>{action}</Dialog.Title>
          <Dialog.Description>
            {storage === "session"
              ? "Use a test key. This preview clears keys when it closes."
              : "Lapis stores the secret for this plugin."}
          </Dialog.Description>
        </Dialog.Header>
        <form onsubmit={submit} class="flex flex-col gap-4">
          <label class="flex flex-col gap-1.5">
            <span>Key value</span>
            <Input
              name="secret"
              type="password"
              required
              autocomplete="new-password"
              spellcheck={false}
            />
          </label>
          {#if error}<p role="alert" class="text-sm text-destructive">
              {error}
            </p>{/if}
          <Dialog.Footer>
            <Button type="submit" disabled={saving}
              >{saving ? "Saving…" : "Save key"}</Button
            >
          </Dialog.Footer>
        </form>
      </Dialog.Content>
    </Dialog.Root>
  {/if}
</div>
