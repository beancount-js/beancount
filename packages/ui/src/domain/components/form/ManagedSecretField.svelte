<script lang="ts">
  import * as Select from "@lapismd/design-core/shadcn/select";
  import type { IngestionCredentialOption } from "../../ingestion/types";

  let {
    value,
    options,
    ariaLabel,
    disabled = false,
    onChange,
  }: {
    value: string;
    options: IngestionCredentialOption[];
    ariaLabel: string;
    disabled?: boolean;
    onChange: (value: string) => void;
  } = $props();

  const selected = $derived(options.find((option) => option.value === value));
</script>

<Select.Root
  type="single"
  value={selected?.value ?? ""}
  disabled={disabled || options.length === 0}
  onValueChange={(next) => {
    if (next && options.some(({ value }) => value === next)) onChange(next);
  }}
>
  <Select.Trigger aria-label={ariaLabel} class="w-full">
    {selected?.label ??
      (options.length ? "Choose a Lapis secret" : "No Lapis secrets available")}
  </Select.Trigger>
  <Select.Content aria-label="Lapis secrets" data-beancount-portal>
    <Select.Group>
      {#each options as { value: ref, label } (ref)}
        <Select.Item value={ref} {label}>{label}</Select.Item>
      {/each}
    </Select.Group>
  </Select.Content>
</Select.Root>
