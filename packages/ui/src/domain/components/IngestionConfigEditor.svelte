<script lang="ts">
  import {
    FormAddButton,
    FormField,
    FormSectionHeader,
    YamlBackedForm,
    type FormValidationIssue,
  } from "@lapismd/design-core/forms";
  import { FileCode2 } from "@lucide/svelte";
  import { Plus } from "@lucide/svelte";
  import { onDestroy } from "svelte";
  import * as Alert from "@lapismd/design-core/shadcn/alert";
  import * as Empty from "@lapismd/design-core/shadcn/empty";
  import { Input } from "@lapismd/design-core/shadcn/input";
  import { useNavigation } from "../router/router";
  import { useIngestionHeaderActions } from "../studio/ingestion-header-actions";
  const ingestionHeaderActions = useIngestionHeaderActions();
  import { useStudioWorkspace } from "../studio/workspace";
  import { useIngestionApi, ingestionPath } from "../ingestion/api";
  const { ingestionJson, storeCredential } = useIngestionApi();
  import { ingestionSamples, type IngestionSample } from "../ingestion/samples";
  import { isGroupedSource, sourceSecretRef } from "../ingestion/connectors";
  import { isSecretConfigured } from "../ingestion/secret-ref";
  import {
    duplicateIngestionSource,
    editableIngestionConfig,
    newIngestionSource,
    managedCredentialIssues,
    withSourceSecretRef,
    parseEditableIngestionYaml,
    serializeEditableIngestionYaml,
    sourceFromSample,
    sourceIdForNewSource,
    validateEditableIngestionConfig,
    type EditableIngestionConfig,
    type EditableIngestionSource,
  } from "../ingestion/source-form";
  import { useIngestionSync } from "../ingestion/sync";
  const { latestIngestionSyncJob } = useIngestionSync();
  import { useSyncStatus } from "../studio/sync-status";
  const { beginIngestionSync } = useSyncStatus();
  import type {
    IngestionConfigResponse,
    IngestionCredentialTarget,
  } from "../ingestion/types";
  import SourcesPageSkeleton from "./skeletons/SourcesPageSkeleton.svelte";
  import IngestionSourceForm, {
    sourceFormSectionIds,
  } from "./IngestionSourceForm.svelte";
  import IngestionSourcesPreview from "./IngestionSourcesPreview.svelte";

  const { snapshot, activeFile } = useStudioWorkspace();
  const { router } = useNavigation();
  const isWeb = import.meta.env.VITE_BEANCOUNT_STUDIO_RUNTIME === "web";

  type EditorMode = "form" | "yaml";
  type SaveState = "idle" | "dirty" | "saving" | "saved" | "error";
  type ConnectionMerchant = {
    merchantId: string;
    canonicalName: string;
    logoUrl?: string;
  };

  let config = $state<EditableIngestionConfig | undefined>(undefined);
  let loadedConfig = $state<IngestionConfigResponse | undefined>(undefined);
  let yamlText = $state("");
  let yamlError = $state("");
  let status = $state("");
  let mode = $state<EditorMode>("form");
  let previewMode = $state(true);
  let loadedProjectId = $state("");
  let saving = $state(false);
  let syncAllBusy = $state(false);
  let saveState = $state<SaveState>("idle");
  let saveTimer: number | null = null;
  let syncJobsBySourceId = $state<
    Record<string, Awaited<ReturnType<typeof latestIngestionSyncJob>>>
  >({});
  let merchantsById = $state<Record<string, ConnectionMerchant>>({});
  /** Open section ids keyed by source index. Missing key = fully expanded. */
  let openBySourceIndex = $state<Record<number, string[]>>({});

  const credentialOptions = $derived(loadedConfig?.credentialOptions);
  const validationIssues = $derived(
    config ? validateEditableIngestionConfig(config, credentialOptions) : [],
  );
  const sectionsCollapsedAll = $derived(
    config
      ? config.sources.some((source, index) => {
          const expected = sourceFormSectionIds(isGroupedSource(source));
          const open = openBySourceIndex[index] ?? expected;
          return open.length !== expected.length;
        })
      : false,
  );
  const saveHint = $derived(
    saveState === "dirty"
      ? "Unsaved changes…"
      : saveState === "saving"
        ? "Saving…"
        : saveState === "saved"
          ? "Saved"
          : saveState === "error"
            ? "Save failed"
            : "",
  );
  const connectionStatuses = $derived.by(() => {
    const statuses: Record<
      string,
      {
        connected: boolean;
        lastSyncedAt?: string;
        syncing?: boolean;
        failed?: boolean;
      }
    > = {};
    for (const source of config?.sources ?? []) {
      const persisted = loadedConfig?.sources.find(
        (item) => item.id === source.id,
      );
      const job = syncJobsBySourceId[source.id];
      statuses[source.id] = {
        connected:
          persisted?.credentialAvailable ??
          isSecretConfigured(sourceSecretRef(source)),
        lastSyncedAt: job?.completedAt,
        syncing: job?.status === "queued" || job?.status === "running",
        failed: job?.status === "failed",
      };
    }
    return statuses;
  });
  const syncableSources = $derived(
    (config?.sources ?? []).filter(
      (source) => connectionStatuses[source.id]?.connected,
    ),
  );

  async function storeProjectCredential(
    target: IngestionCredentialTarget,
    secret: string,
    signal: AbortSignal,
  ) {
    const projectId = $snapshot?.project.id;
    if (!projectId || !loadedConfig?.credentialStorage) {
      throw new Error("Secret storage is unavailable.");
    }
    const option = await storeCredential(projectId, target, secret, signal);
    signal.throwIfAborted();
    if ($snapshot?.project.id !== projectId || !loadedConfig) {
      throw new Error("The active project changed.");
    }
    loadedConfig = {
      ...loadedConfig,
      credentialOptions: [
        ...(loadedConfig.credentialOptions ?? []).filter(
          ({ value }) => value !== option.value,
        ),
        option,
      ],
    };
    return option;
  }

  async function load() {
    if (!$snapshot || isWeb) return;
    try {
      const response = await ingestionJson<IngestionConfigResponse>(
        ingestionPath($snapshot.project.id),
      );
      const draft = editableIngestionConfig(response);
      loadedConfig = response;
      config = draft;
      yamlText = serializeEditableIngestionYaml(draft);
      expandAllSections(draft.sources);
      loadedProjectId = $snapshot.project.id;
      yamlError = "";
      saveState = "idle";
      status = "";
      void loadSyncJobs($snapshot.project.id, draft.sources);
      void loadMerchants($snapshot.project.id);
    } catch (error) {
      status = error instanceof Error ? error.message : String(error);
      saveState = "error";
    }
  }

  async function loadMerchants(projectId: string) {
    try {
      const merchants = await ingestionJson<ConnectionMerchant[]>(
        ingestionPath(projectId, "/merchants"),
      );
      if ($snapshot?.project.id !== projectId) return;
      merchantsById = Object.fromEntries(
        merchants.map((merchant) => [merchant.merchantId, merchant]),
      );
    } catch {
      if ($snapshot?.project.id === projectId) merchantsById = {};
    }
  }

  function expandAllSections(sources: EditableIngestionSource[]) {
    const next: Record<number, string[]> = {};
    sources.forEach((source, index) => {
      next[index] = sourceFormSectionIds(isGroupedSource(source));
    });
    openBySourceIndex = next;
  }

  function collapseAllSections() {
    if (!config) return;
    const next: Record<number, string[]> = {};
    config.sources.forEach((_, index) => {
      next[index] = [];
    });
    openBySourceIndex = next;
  }

  function openSectionsFor(index: number, grouped = false) {
    return openBySourceIndex[index] ?? sourceFormSectionIds(grouped);
  }

  function setOpenSectionsFor(index: number, sections: string[]) {
    openBySourceIndex = { ...openBySourceIndex, [index]: sections };
  }

  function remapOpenSectionsAfterRemove(removedIndex: number) {
    const next: Record<number, string[]> = {};
    for (const [key, value] of Object.entries(openBySourceIndex)) {
      const index = Number(key);
      if (!Number.isInteger(index)) continue;
      if (index < removedIndex) next[index] = value;
      else if (index > removedIndex) next[index - 1] = value;
    }
    openBySourceIndex = next;
  }

  function updateSource(index: number, next: EditableIngestionSource) {
    if (!config) return;
    config = {
      ...config,
      sources: config.sources.map((source, sourceIndex) =>
        sourceIndex === index
          ? credentialOptions && source.id !== next.id
            ? withSourceSecretRef(next, "")
            : next
          : source,
      ),
    };
    scheduleSave();
  }

  function updateReconciliation(
    field: "duplicateWindowDays" | "transferWindowDays" | "fxRateTolerance",
    value: string,
  ) {
    if (!config) return;
    const clean = value.trim();
    const parsed = clean ? Number(clean) : undefined;
    const reconciliation = { ...config.reconciliation, [field]: parsed };
    const compact = Object.fromEntries(
      Object.entries(reconciliation).filter(([, item]) => item !== undefined),
    );
    config = {
      ...config,
      reconciliation: Object.keys(compact).length ? compact : undefined,
    };
    scheduleSave();
  }

  function addSource() {
    if (!config) return;
    const source = newIngestionSource(config.sources);
    const index = config.sources.length;
    config = { ...config, sources: [...config.sources, source] };
    mode = "form";
    setOpenSectionsFor(index, sourceFormSectionIds(isGroupedSource(source)));
    scheduleSave();
  }

  function connectSampleDirect(sample: IngestionSample) {
    if (!config) return;
    const source = sourceFromSample(sample.template, config.sources);
    appendConnectedSource(
      credentialOptions ? withSourceSecretRef(source, "") : source,
    );
  }

  function appendConnectedSource(source: EditableIngestionSource) {
    if (!config) return;
    let next = source;
    const taken = new Set(config.sources.map((item) => item.id));
    if (!next.id || taken.has(next.id)) {
      next = { ...next, id: sourceIdForNewSource(config.sources) };
    }
    const index = config.sources.length;
    config = { ...config, sources: [...config.sources, next] };
    setOpenSectionsFor(index, sourceFormSectionIds(isGroupedSource(next)));
    scheduleSave();
  }

  function duplicateSource(index: number) {
    if (!config) return;
    const current = config.sources[index];
    if (!current) return;
    const source = duplicateIngestionSource(current, config.sources);
    const nextIndex = config.sources.length;
    config = {
      ...config,
      sources: [
        ...config.sources,
        credentialOptions ? withSourceSecretRef(source, "") : source,
      ],
    };
    mode = "form";
    setOpenSectionsFor(
      nextIndex,
      sourceFormSectionIds(isGroupedSource(source)),
    );
    scheduleSave();
  }

  function removeSource(index: number) {
    if (!config) return;
    const current = config.sources[index];
    if (!current) return;
    if (!confirm(`Remove ${current.name}?`)) return;
    config = {
      ...config,
      sources: config.sources.filter((_, sourceIndex) => sourceIndex !== index),
    };
    remapOpenSectionsAfterRemove(index);
    scheduleSave();
  }

  function setYamlMode(pressed: boolean) {
    if (pressed) {
      if (!config) return;
      yamlText = serializeEditableIngestionYaml(config);
      yamlError = "";
      mode = "yaml";
      return;
    }
    if (applyYaml()) mode = "form";
  }

  function togglePreviewMode() {
    previewMode = !previewMode;
    if (previewMode) mode = "form"; // leave yaml when entering preview
  }

  function applyYaml(options?: { schedule?: boolean }) {
    try {
      const next = parseEditableIngestionYaml(yamlText);
      if (
        credentialOptions &&
        managedCredentialIssues(next, credentialOptions).length
      ) {
        throw new Error(
          "Set keys in the connection settings before applying YAML.",
        );
      }
      config = next;
      expandAllSections(next.sources);
      yamlError = "";
      if (options?.schedule !== false) {
        status = "YAML applied. Changes save automatically.";
        scheduleSave();
      }
      return true;
    } catch (error) {
      yamlError = error instanceof Error ? error.message : String(error);
      return false;
    }
  }

  function resetYaml() {
    if (!config) return;
    yamlText = serializeEditableIngestionYaml(config);
    yamlError = "";
  }

  function toggleAllSections() {
    if (!config) return;
    if (sectionsCollapsedAll) expandAllSections(config.sources);
    else collapseAllSections();
  }

  function firstInvalidSource(issues: FormValidationIssue[]) {
    const path = issues.find((issue) => issue.path)?.path;
    const match = path?.match(/^sources\.(\d+)\./);
    const index = match ? Number(match[1]) : Number.NaN;
    return Number.isInteger(index) ? index : undefined;
  }

  function issuesForSource(index: number) {
    return validationIssues.filter((issue) =>
      issue.path?.startsWith(`sources.${index}.`),
    );
  }

  function serverSourceFor(source: EditableIngestionSource) {
    return loadedConfig?.sources.find((item) => item.id === source.id);
  }

  function openReviewImports() {
    router.push("/records");
  }

  function openManageAccounts() {
    router.push("/import/accounts");
  }

  async function loadSyncJobs(
    projectId: string,
    sources: readonly { id: string }[],
  ) {
    const entries = await Promise.all(
      sources.map(async (source) => {
        try {
          return [
            source.id,
            await latestIngestionSyncJob(projectId, source.id),
          ] as const;
        } catch {
          return [source.id, null] as const;
        }
      }),
    );
    if (loadedProjectId === projectId) {
      syncJobsBySourceId = Object.fromEntries(entries);
    }
  }

  function setSyncJob(
    sourceId: string,
    job: NonNullable<Awaited<ReturnType<typeof latestIngestionSyncJob>>>,
  ) {
    syncJobsBySourceId = { ...syncJobsBySourceId, [sourceId]: job };
  }

  async function syncSource(source: EditableIngestionSource) {
    if (!$snapshot || !connectionStatuses[source.id]?.connected) return;
    const job = await beginIngestionSync({
      projectId: $snapshot.project.id,
      sourceId: source.id,
      sourceName: source.name || source.id,
      onUpdate: (next) => setSyncJob(source.id, next),
    });
    setSyncJob(source.id, job);
  }

  function syncSingle(source: EditableIngestionSource) {
    status = "";
    void syncSource(source).catch((error) => {
      status = error instanceof Error ? error.message : String(error);
    });
  }

  async function syncAll() {
    if (syncAllBusy || !syncableSources.length) return;
    syncAllBusy = true;
    status = "";
    try {
      for (const source of syncableSources) {
        await syncSource(source);
      }
      status = "All configured connections synced.";
    } catch (error) {
      status = error instanceof Error ? error.message : String(error);
    } finally {
      syncAllBusy = false;
    }
  }

  function scheduleSave() {
    if (isWeb || !$snapshot || !config) return;
    saveState = "dirty";
    if (saveTimer) window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => {
      void saveNow();
    }, 1200);
  }

  async function saveNow() {
    if (!$snapshot || !config || isWeb) return;
    if (saveTimer) {
      window.clearTimeout(saveTimer);
      saveTimer = null;
    }
    if (mode === "yaml" && !applyYaml({ schedule: false })) return;
    const issues = validateEditableIngestionConfig(config, credentialOptions);
    if (issues.length) {
      const invalidIndex = firstInvalidSource(issues);
      if (invalidIndex !== undefined) {
        const invalid = config.sources[invalidIndex];
        setOpenSectionsFor(
          invalidIndex,
          sourceFormSectionIds(invalid ? isGroupedSource(invalid) : false),
        );
      }
      mode = "form";
      status =
        "Resolve the highlighted source validation errors before saving.";
      saveState = "error";
      return;
    }

    saving = true;
    saveState = "saving";
    status = "Saving…";
    try {
      await ingestionJson(ingestionPath($snapshot.project.id), {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(config),
      });
      const response = await ingestionJson<IngestionConfigResponse>(
        ingestionPath($snapshot.project.id),
      );
      loadedConfig = response;
      void loadSyncJobs($snapshot.project.id, response.sources);
      status = "Saved.";
      saveState = "saved";
    } catch (error) {
      status = error instanceof Error ? error.message : String(error);
      saveState = "error";
    } finally {
      saving = false;
    }
  }

  $effect(() => {
    const project = $snapshot;
    if (project && !isWeb && loadedProjectId !== project.project.id) {
      void load();
    }
  });

  $effect(() => {
    if (isWeb) return;
    ingestionHeaderActions.set({
      kind: "editor",
      saveHint,
      configReady: Boolean(config),
      sectionsCollapsedAll,
      yamlMode: mode === "yaml",
      previewMode,
      canSyncAll: syncableSources.length > 0,
      syncAllBusy,
      onToggleCollapse: toggleAllSections,
      onYamlMode: setYamlMode,
      onTogglePreview: togglePreviewMode,
      onSyncAll: () => void syncAll(),
      onReviewImports: openReviewImports,
    });
  });

  onDestroy(() => {
    ingestionHeaderActions.set(null);
    if (saveTimer) window.clearTimeout(saveTimer);
    if (saveState === "dirty") void saveNow();
  });
</script>

<section
  class={previewMode
    ? "h-full overflow-y-auto p-4 sm:p-6"
    : "h-full overflow-y-auto p-6 sm:p-8 lg:p-10"}
  data-ingestion-sources-editor
>
  <div class="mx-auto flex w-full max-w-3xl flex-col gap-5">
    {#if isWeb}
      <Alert.Root>
        <FileCode2 />
        <Alert.Title>Local server required</Alert.Title>
        <Alert.Description
          >Remote ingestion settings are available only through the local
          server.</Alert.Description
        >
      </Alert.Root>
    {:else if !config}
      <SourcesPageSkeleton />
    {:else}
      <div class="flex min-w-0 flex-col gap-6">
        {#if mode === "yaml"}
          <YamlBackedForm
            yamlMode={mode === "yaml"}
            {yamlText}
            {yamlError}
            yamlLabel="Ingestion sources YAML editor"
            yamlApplyLabel="Apply YAML"
            onYamlChange={(value) => {
              yamlText = value;
            }}
            onYamlApply={() => {
              void applyYaml();
            }}
            onYamlReset={resetYaml}
          />
        {:else}
          <div class="flex min-w-0 flex-col gap-8">
            {#if previewMode}
              <IngestionSourcesPreview
                sources={config.sources}
                {merchantsById}
                samples={ingestionSamples}
                envKeys={$snapshot?.envKeys ?? []}
                {connectionStatuses}
                {credentialOptions}
                credentialStorage={loadedConfig?.credentialStorage}
                storeCredential={storeProjectCredential}
                {saving}
                onChange={(index, next) => updateSource(index, next)}
                onConnectSample={connectSampleDirect}
                onManageAccounts={openManageAccounts}
                onSync={syncSingle}
                onSave={() => void saveNow()}
              />
            {:else}
              <section>
                <FormSectionHeader
                  index={0}
                  total={1}
                  title="Reconciliation"
                  editable={false}
                  movable={false}
                  removable={false}
                />
                <div class="mt-3 grid gap-3 pl-6">
                  <div class="beancount-structured-form">
                    <FormField
                      label="Duplicate window (days)"
                      as="div"
                      align="center"
                    >
                      <Input
                        id="reconciliation-duplicate-window"
                        type="number"
                        min="0"
                        max="31"
                        step="1"
                        value={config.reconciliation?.duplicateWindowDays ===
                        undefined
                          ? ""
                          : String(config.reconciliation.duplicateWindowDays)}
                        placeholder="5"
                        oninput={(event) =>
                          updateReconciliation(
                            "duplicateWindowDays",
                            event.currentTarget.value,
                          )}
                      />
                    </FormField>
                    <FormField
                      label="Transfer window (days)"
                      as="div"
                      align="center"
                    >
                      <Input
                        id="reconciliation-transfer-window"
                        type="number"
                        min="0"
                        max="31"
                        step="1"
                        value={config.reconciliation?.transferWindowDays ===
                        undefined
                          ? ""
                          : String(config.reconciliation.transferWindowDays)}
                        placeholder="4"
                        oninput={(event) =>
                          updateReconciliation(
                            "transferWindowDays",
                            event.currentTarget.value,
                          )}
                      />
                    </FormField>
                    <FormField
                      label="FX rate tolerance"
                      as="div"
                      align="center"
                    >
                      <Input
                        id="reconciliation-fx-rate-tolerance"
                        type="number"
                        min="0"
                        max="1"
                        step="0.001"
                        value={config.reconciliation?.fxRateTolerance ===
                        undefined
                          ? ""
                          : String(config.reconciliation.fxRateTolerance)}
                        placeholder="0.02"
                        oninput={(event) =>
                          updateReconciliation(
                            "fxRateTolerance",
                            event.currentTarget.value,
                          )}
                      />
                    </FormField>
                  </div>
                </div>
              </section>
              {#each config.sources as source, index (source.id || index)}
                {@const serverSource = serverSourceFor(source)}
                <IngestionSourceForm
                  {source}
                  accounts={loadedConfig?.accounts ?? []}
                  categoryAccounts={serverSource?.allowedAccounts ??
                    loadedConfig?.accounts ??
                    []}
                  issues={issuesForSource(index)}
                  {credentialOptions}
                  credentialStorage={loadedConfig?.credentialStorage}
                  storeCredential={storeProjectCredential}
                  credentialAvailable={serverSource?.credentialAvailable}
                  merchantCredentialAvailable={serverSource?.merchantCredentialAvailable}
                  envKeys={$snapshot?.envKeys ?? []}
                  projectId={$snapshot?.project.id}
                  openSections={openSectionsFor(index, isGroupedSource(source))}
                  onOpenSectionsChange={(sections) =>
                    setOpenSectionsFor(index, sections)}
                  onChange={(next) => updateSource(index, next)}
                  onDuplicate={() => duplicateSource(index)}
                  onRemove={() => removeSource(index)}
                />
              {:else}
                <Empty.Root class="min-h-48 border">
                  <Empty.Header>
                    <Empty.Media variant="icon">
                      <button
                        type="button"
                        class="inline-flex size-full items-center justify-center"
                        aria-label="Add source"
                        onclick={addSource}
                      >
                        <Plus />
                      </button>
                    </Empty.Media>
                    <Empty.Title>No sources yet</Empty.Title>
                    <Empty.Description
                      >Add a source to get started.</Empty.Description
                    >
                  </Empty.Header>
                </Empty.Root>
              {/each}

              {#if config.sources.length}
                <div class="flex justify-end">
                  <FormAddButton label="Add source" onclick={addSource} />
                </div>
              {/if}
            {/if}
          </div>
        {/if}
      </div>
    {/if}

    {#if status}
      <p class="text-sm text-muted-foreground" role="status">{status}</p>
    {/if}
  </div>
</section>
