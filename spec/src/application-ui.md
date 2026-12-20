# Application UI

## BC-APP-001 — Compose one navigable application shell

**Requirement.** The active UI MUST compose the Design Core shell with project,
ledger, route, query-history, sidebar, and navigation state owned by each
controller instance. An embedded sidebar MUST inherit the host surface and
begin with navigation controls at every supported width. The Settings icon MUST
sit to the right of the three navigation modes and move beside Back in settings.
It MUST be centered in its button and give visible hover feedback in both rows.
The Review tree row MUST share a single hover surface across its disclosure and label.
The gear opens Accounts from either row and Back restores the prior ledger view.

### Acceptance details

- Navigation covers all active product surfaces.
- Keyboard, pointer, and mobile navigation remain usable.
- Multiple controller instances do not share mutable project state.
- Embedded hosts can mount the full Studio shell and render a companion sidebar bound to the same controller.

## BC-APP-002 — Edit ledger source without losing document context

**Requirement.** The editor MUST provide Beancount syntax, diagnostics,
completion, search, and revision-aware save behavior while preserving undo,
selection, and non-directive document markup.
The Editor page MUST identify its file beside the shell history controls and
place its icon-only Save action in the page toolbar.

### Acceptance details

- Conflicting revisions are surfaced rather than overwritten silently.
- Each account has the same directly clickable pencil-in-a-square icon as the Editor navigation item, with an unobstructed target that preserves the editor line height.
- Save and reload preserve canonical source semantics.
- Host editors can use Studio’s ruler, pickers, and completion with the shared CodeMirror runtime and register icon-only Format and Go To Line commands before their revision-aware Save action in the toolbar.

## BC-APP-003 — Present accounting tables and reports accessibly

**Requirement.** Journal, account, query, transaction, and report views MUST
render their accounting data with usable sorting, filtering, pagination,
selection, and responsive containment. Account chart and Area Map tooltips
MUST have an opaque surface using the active theme. Manage Merchants MUST
use the shared Select for page size, and the rule actions menu MUST retain
compact icon sizing in embedded hosts. The Review transaction body MUST use the
theme background used by other tables.

### Acceptance details

- Tables expose meaningful names and keyboard-operable actions.
- Chart and table models use product-owned, provider-neutral names.
- Empty, loading, and error states remain distinguishable.
- Geometry checks prevent clipped controls and unintended page overflow.

## BC-APP-004 — Use consistent forms and account identity

**Requirement.** Structured forms MUST use public Design Core forms and shared
Studio controls, with one aligned label/value grid per scope and portable
account identity rendered consistently across forms, tables, and editors.
Host-managed credentials MUST show connection status in connection cards,
advanced forms, and Brandfetch settings. Hosts that accept credential writes
MUST present the stored state as fixed dots in a full-width input-style field with a
trailing key action with a pencil-in-a-square icon. The action replaces the mask with a blank password
input beside a button group with visible separators between Show or Hide, Save,
and Cancel. The trailing action and editing buttons MUST share the same styling,
fill the field height, and reach its trailing edge, with square corners where
the first button meets the field content. Show reveals only
the draft and each new edit starts masked.

### Acceptance details

- `FormField as="div" align="center"` wraps pill, date, and searchable controls.
- `FilterCommandPicker` is the searchable picker with contextual width and custom-value options.
- Form toolbars own nested and newly loaded collapse-all behavior.
- Form layouts avoid duplicate separators and horizontal overflow.

## BC-APP-005 — Preserve responsive and recoverable states

**Requirement.** Application surfaces MUST remain usable across supported
desktop and mobile widths and MUST expose loading, cancellation, empty, and
recoverable error states without leaking state between projects.

### Acceptance details

- Long-running requests can be cancelled or superseded safely.
- Theme, modal, popover, and focus behavior remain isolated per active surface.
- Automated browser checks qualify function and accessibility only.
- Option and import schemas run on Zod 4 and report an invalid option directive against its entry.
