<script lang="ts">
  import {
    SecretField,
    type FormFieldRenderArgs,
  } from "@lapismd/design-core/forms";
  import type { SourceFormContext } from "../../ingestion/source-form-config";
  import ManagedSecretField from "./ManagedSecretField.svelte";

  let {
    value,
    field,
    context,
    readonly = false,
    update,
    envPlaceholder,
  }: FormFieldRenderArgs<unknown, SourceFormContext, string> & {
    envPlaceholder?: string;
  } = $props();
</script>

{#if context?.credentialOptions}
  <ManagedSecretField
    {value}
    options={context.credentialOptions}
    storage={context.credentialStorage}
    storeCredential={context.storeCredential}
    target={context.credentialTarget}
    ariaLabel={field.ariaLabel ?? field.label}
    disabled={readonly}
    onChange={update}
  />
{:else}
  <SecretField
    {value}
    label={field.label}
    ariaLabel={`${field.ariaLabel ?? field.label}: ${value.startsWith("env:") ? value.slice(4) || envPlaceholder || field.label : field.label}`}
    environmentKeys={context?.envKeys}
    environmentPlaceholder={envPlaceholder}
    readOnly={readonly}
    onChange={update}
  />
{/if}
