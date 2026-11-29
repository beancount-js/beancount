<script lang="ts">
  import { ChevronLeft, ChevronRight, Settings } from "@lucide/svelte";
  import {
    AppShell,
    type AppShellController,
    type AppShellDisplayMode,
  } from "@lapismd/design-core/shell";
  import { Button } from "@lapismd/design-core/shadcn/button";
  import { tick, type Snippet } from "svelte";
  let {
    controller,
    displayMode = "auto",
    embedded = false,
    canNavigateBack = false,
    canNavigateForward = false,
    onBack,
    onForward,
    documentPath,
    navigation,
    content,
    details,
    detailsLabel = "Details",
    detailsTitle = "Details",
    detailsMobileLabel = "Details",
    title = "Beancount Studio",
    projectName = "Beancount Studio",
    onOpenSettings,
    toolbar,
    toolbarLeading,
  }: {
    controller: AppShellController;
    displayMode?: AppShellDisplayMode;
    embedded?: boolean;
    canNavigateBack?: boolean;
    canNavigateForward?: boolean;
    onBack?: () => void;
    onForward?: () => void;
    documentPath?: string;
    navigation?: Snippet;
    content?: Snippet;
    details?: Snippet;
    detailsLabel?: string;
    detailsTitle?: string;
    detailsMobileLabel?: string;
    title?: string;
    projectName?: string;
    onOpenSettings?: () => void;
    toolbar?: Snippet;
    toolbarLeading?: Snippet;
  } = $props();
</script>

<div
  class="beancount-shell"
  data-embedded={embedded || undefined}
  data-mobile={controller.mobile.resolvedMode === "mobile"}
>
  <nav aria-label="Application navigation" class="beancount-shell__header">
    <AppShell.Sidebar.Toggle shellController={controller} side="left" />
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label="Back"
      disabled={!canNavigateBack}
      onclick={onBack}><ChevronLeft aria-hidden="true" /></Button
    >
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label="Forward"
      disabled={!canNavigateForward}
      onclick={onForward}><ChevronRight aria-hidden="true" /></Button
    >
    {#if documentPath}
      <span class="beancount-shell__document" title={documentPath}>
        {documentPath.split("/").at(-1)}
      </span>
    {/if}
    {#if details}<AppShell.Sidebar.Toggle
        shellController={controller}
        side="right"
        label={`Toggle ${detailsLabel.toLocaleLowerCase()} panel`}
        class="beancount-shell__details-toggle"
        onclick={async (event) => {
          const opening =
            event.currentTarget.getAttribute("aria-expanded") !== "true";
          // A closed panel's constraints resolve after the shared toggle opens it.
          await tick();
          if (
            opening &&
            controller.mobile.resolvedMode !== "mobile" &&
            controller.isPanelConstrained("right")
          )
            controller.setPanelDesktopPreviewed("right", true);
        }}
      />{/if}
  </nav>
  <div class="beancount-shell__stage">
    <AppShell.Root
      class="beancount-shell__surface"
      {controller}
      {displayMode}
      mobileBreakpoint={1024}
      desktopMinMainWidth={360}
    >
      <AppShell.Sidebar
        side="left"
        label="Ledger navigation"
        resizable
        mobileLabel="Navigation"
        >{#if controller.mobile.resolvedMode !== "mobile" && controller.left.collapsed && !controller.left.previewed}
          <Button
            variant="ghost"
            class="beancount-shell__project-rail"
            aria-label={`Expand project rail: ${projectName}`}
            title={projectName}
            onclick={() => controller.left.expand()}
            ><span>{projectName}</span></Button
          >
        {:else}
          {#if !embedded || onOpenSettings}<AppShell.Sidebar.Header
              ><div class="beancount-project-banner" data-project-banner>
                {#if !embedded}
                  <div
                    class="beancount-project-banner__mark"
                    aria-hidden="true"
                  >
                    B
                  </div>
                {/if}
                <div class="beancount-project-banner__identity">
                  {#if !embedded}<p>Beancount Studio</p>{/if}
                  <span data-project-name>{projectName}</span>
                </div>
                {#if onOpenSettings}<Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Project settings"
                    title="Ledger settings"
                    onclick={onOpenSettings}><Settings /></Button
                  >{/if}
              </div></AppShell.Sidebar.Header
            >{/if}
          <AppShell.Sidebar.Body scrollable={false}
            >{@render navigation?.()}</AppShell.Sidebar.Body
          >
        {/if}
      </AppShell.Sidebar>
      <AppShell.Main
        ><AppShell.Toolbar label="Page toolbar"
          ><div
            class="beancount-shell__toolbar-leading"
            data-page-toolbar-leading
          >
            <strong class="beancount-shell__page-title">{title}</strong>
            {@render toolbarLeading?.()}
          </div>
          <div
            class="beancount-shell__toolbar-actions"
            data-page-toolbar-actions
          >
            {@render toolbar?.()}
          </div></AppShell.Toolbar
        ><AppShell.Body layout="regions" element={embedded ? "div" : "main"}
          ><AppShell.Body.Content class="beancount-shell__content"
            >{@render content?.()}</AppShell.Body.Content
          ></AppShell.Body
        ></AppShell.Main
      >
      {#if details}<AppShell.Sidebar
          side="right"
          label={detailsLabel}
          closeable
          resizable
          mobileLabel={detailsMobileLabel}
          ><AppShell.Sidebar.Header
            ><strong>{detailsTitle}</strong><AppShell.Sidebar.Close
            /></AppShell.Sidebar.Header
          ><AppShell.Sidebar.Body>{@render details()}</AppShell.Sidebar.Body
          ></AppShell.Sidebar
        >{/if}
    </AppShell.Root>
  </div>
</div>

<style>
  .beancount-shell {
    height: 100%;
    min-height: 0;
    display: grid;
    grid-template-rows: 2.5rem minmax(0, 1fr);
    overflow: hidden;
  }
  .beancount-shell__header {
    display: flex;
    gap: 0.125rem;
    align-items: center;
    padding: 0.25rem 0.5rem;
    background: var(--sidebar, var(--muted));
  }
  .beancount-shell__document {
    min-width: 0;
    overflow: hidden;
    margin-inline-start: 0.375rem;
    color: var(--muted-foreground);
    font-size: 0.75rem;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .beancount-project-banner {
    display: flex;
    min-width: 0;
    flex: 1;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem;
  }
  .beancount-shell[data-embedded] .beancount-project-banner {
    padding-block: 0;
  }
  .beancount-shell[data-embedded] :global(.beancount-shell__surface),
  .beancount-shell[data-embedded]
    :global(
      .beancount-shell__surface [data-ui-part="mobile-lane"][data-side="left"]
    ),
  .beancount-shell[data-embedded]
    :global(
      .beancount-shell__surface [data-ui-part="sidebar"][data-side="left"]
    ) {
    background: transparent;
  }
  .beancount-project-banner__mark {
    display: grid;
    flex: none;
    width: 2rem;
    height: 2rem;
    place-items: center;
    border-radius: 0.375rem;
    background: var(--primary);
    color: var(--primary-foreground);
    font-weight: 600;
  }
  .beancount-project-banner__identity {
    flex: 1;
    min-width: 0;
  }
  .beancount-project-banner__identity p {
    font-size: 0.875rem;
    font-weight: 600;
    line-height: 1.25;
  }
  .beancount-project-banner__identity span {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 0.75rem;
    color: var(--muted-foreground);
  }
  :global(.beancount-shell__surface [data-ui-part="toolbar"]) {
    padding-inline: 1rem;
    gap: 0.5rem;
  }
  .beancount-shell__toolbar-leading {
    display: flex;
    flex: 1;
    min-width: 0;
    align-items: center;
    gap: 0.5rem;
  }
  .beancount-shell__page-title {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .beancount-shell__toolbar-actions {
    display: flex;
    flex: none;
    min-width: 0;
    align-items: center;
    gap: 0.5rem;
    margin-inline-start: auto;
  }
  :global(
      .beancount-shell__surface
        [data-ui-part="toolbar"]
        [data-ui-component="button"]
    ) {
    height: 2rem;
    min-height: 0;
    padding-block: 0;
    padding-inline: 0.625rem;
  }
  :global(
      .beancount-shell__surface
        [data-ui-part="toolbar"]
        [data-ui-component="button"][data-size^="icon"]
    ) {
    width: 2rem;
    padding: 0;
  }
  :global(.beancount-shell__content) {
    padding: 0;
  }
  .beancount-shell__stage {
    display: flex;
    min-width: 0;
    min-height: 0;
    overflow: hidden;
  }
  :global(.beancount-shell__surface) {
    --ui-shell-height: 100%;
    flex: 1;
    min-height: 0;
  }
  :global(.beancount-shell__project-rail) {
    flex: 1;
    height: auto;
    min-height: 0;
    margin: 0.5rem 0.375rem;
    padding: 0.5rem 0.25rem;
    border: 1px solid transparent;
    border-radius: 0.375rem;
    color: var(--sidebar-foreground);
    transition:
      border-color 150ms ease,
      background-color 150ms ease,
      color 150ms ease;
  }
  :global(.beancount-shell__project-rail:is(:hover, :focus-visible)) {
    border-color: var(--sidebar-border);
    background: var(--sidebar-accent);
    color: var(--sidebar-accent-foreground);
  }
  :global(.beancount-shell__project-rail span) {
    writing-mode: vertical-rl;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  :global(.beancount-shell__details-toggle) {
    margin-inline-start: auto;
  }
</style>
