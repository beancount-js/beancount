# Ingestion and rules

The ingestion model and connector packages are published with the Studio npm
closure so archive and registry consumers resolve the same implementation.

## BC-ING-001 — Connect external transaction sources through host services

**Requirement.** Server mode MUST expose project-scoped connectors for the
supported Monzo, Starling, and Lunch Flow sources without placing credentials
or live bank requests in the presentation package. A host that supplies
credential choices MUST use those references for source and brand credentials,
including structured forms and YAML validation. If the host supports writing credentials, each
source and Brandfetch MUST expose a value update for its own stable reference.

The marks come from the banks’ own sites. [Monzo](https://static-assets.monzo.com/monzo-com/200b145e14767bb396621512d300a0c688f9c7fb/_next/static/media/favicon.4c6ebc6f.svg) · [Starling](https://www.starlingbank.com/media-library/sb-logo.png)

### Acceptance details

- Credentials are represented by host-owned secret references.
- Connector discovery and configuration produce actionable diagnostics.
- Fixture and route tests do not claim qualification of external credentials.
- Monzo and Starling source cards use bundled bank marks when no merchant image is available.

## BC-ING-002 — Import and synchronize repeatably

**Requirement.** Import and synchronization jobs MUST normalize connector data,
track progress and events, and avoid duplicating previously accepted source
transactions. The Sources toolbar MUST expose Sync all as a borderless
icon button with a tooltip and an accessible name.

### Acceptance details

- Jobs expose project-scoped running, completed, failed, and cancelled states.
- Import previews remain reviewable before ledger mutation.
- Repeated synchronization uses stable source identities and checkpoints.

## BC-ING-003 — Resolve merchant identity and presentation

**Requirement.** Studio MUST maintain merchant catalogs, profiles, brand
matching, logo caching, and review state as host services consumable by the UI.

### Acceptance details

- Merchant matches retain their source and confidence or review status.
- Cached logos and account identities do not leak across controller projects.
- Unsupported enrichment settings do not reactivate host behavior.
- Users can review and revise proposed merchant presentation.

## BC-ING-004 — Apply deterministic rules

**Requirement.** Rule evaluation MUST be ordered, deterministic, reviewable,
and limited to the active non-AI rule actions before it mutates ledger data.

### Acceptance details

- Preview and apply use the same rule semantics.
- Provider-backed or AI rule executors remain excluded from the active host.
- Invalid actions produce diagnostics and do not partially apply silently.

## BC-ING-005 — Reconcile imports with revision safety

**Requirement.** Reconciliation MUST compare imported candidates with ledger
entries, preserve review decisions, and apply accepted changes only against the
expected project revision.

### Acceptance details

- Candidate, matched, ignored, and applied states are distinguishable.
- Revision conflicts require refresh or explicit user resolution.
- Applying reconciliation produces valid editable Beancount source.
