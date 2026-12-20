# Application baseline

The Design Core application in `packages/ui`, hosted by `packages/app`, is the
active product baseline on the `beancount-studio` development line.

The public `@beancount-js/ui/embedded` entry point exports the full Studio
application shell for mounting inside a host workspace. The embedding host
provides the data source, disposes the controller, and can supply its own
physical ledger editor. The same entry point provides a companion ledger
sidebar and CodeMirror enhancements that initialize from the host editor's
document. A supplied editor can register Format, Go To Line, and Save with the Studio
page toolbar. The application's `embedded` option lets the host retain
ownership of the main accessibility landmark and supplies an unbranded
ledger sidebar that inherits the host surface and starts with navigation controls. The matching `embedded.css` entry uses the host theme and scopes
Studio utilities to the application, sidebar, and overlays.
The UI archive includes its source and the declaration dependencies required
to type-check the public interfaces in an independent consumer.
Embedded ingestion uses Studio controls for toolbar actions, menus, and
pagination and the host theme for the sidebar hover and review table surfaces.
Hosts can supply credential reference choices and availability through the
ingestion configuration response and accept write-only credential updates by slot. Managed fields render a
fixed mask with a pencil-in-a-square update action. The update action and editing
button group fit flush against the field edges. The UI archive includes the built-in bank marks.
Packed domain dependencies resolve without private source aliases. The private UI archive also provides a catalog fixture entry for host previews that exercise Studio's deterministic application services against their own disposable vault. The fixture entry awaits host credential availability and write operations.

The published Studio package closure is the same 13-package graph admitted by
the checked pnpm archive receipt. Every package uses public npm access and exact
repository provenance; application and CLI hosts remain private. Consumers may
therefore replace the temporary archive projection with registry semver without
changing Studio's package boundaries. A governed minor Changeset covers the
complete public closure when the configured trusted publishers need validation,
so no package is left on an expiring unexercised OIDC connection. Hosted
receipt verification gives npm registry propagation a bounded five-minute retry window
before it fails the release, and the hosted release pins an npm CLI version
compatible with the repository's Changesets publisher.

## BC-ARCH-001 — Separate presentation, host, and domain ownership

**Requirement.** `packages/ui` MUST own controllers and presentation,
`packages/app` MUST own executable host and capability wiring, repository
domain packages MUST own parsing/accounting/query/ingestion behavior, and
published Design Core MUST supply shared shell, form, and primitive UI.

### Acceptance details

- Presentation imports only public Design Core and repository package exports.
- Catalog manager dependencies are declared by the UI package.
- Host adapters implement `BeancountDataSource`; they do not own application UI.
- Ownership checks validate the current package graph and public boundaries.

## BC-ARCH-002 — Isolate mutable runtime state

**Requirement.** Each application controller MUST own its project and ledger
selection, route and query history, sidebar state, requests, caches, services,
and cancellation independently.

### Acceptance details

- Data sources and clocks are injected for each controller.
- Project-scoped errors, results, and cache values stay within their controller.
- Host capability lifetimes remain explicit and disposable.

## BC-ARCH-003 — Keep the delivery surface explicit

**Requirement.** The active product MUST expose one UI and host path and MUST
NOT ship an AI component, provider route, MCP process, ingestion enrichment
action, or AI rule executor.

### Acceptance details

- Package and catalog checks enforce the single supported UI and host path; `@beancount-js/ui` requires Zod 4.6.6 or later.
- Persisted AI flags and provider-backed rules cannot activate behavior.
- Verification evidence reflects the currently enforced delivery surface.
- A future integration MUST use an explicit host-owned extension boundary.
