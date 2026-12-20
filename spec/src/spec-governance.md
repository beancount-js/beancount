# Specification governance

## BC-GOV-001 — Keep one canonical requirement set

**Requirement.** Product behavior requirements MUST live under `spec/src`, use
stable `BC-AREA-NNN` identifiers, and have exactly one verification row with a
status and concrete evidence.

### Acceptance details

- The summary lists every canonical chapter in publication order.
- Other documentation links to requirements instead of redefining them.
- Chapters remain within repository line and byte limits.

## BC-GOV-002 — Make specifications discoverable and publishable

**Requirement.** The repository MUST validate and build the specification with
spec-validator and mdBook and MUST maintain a QMD collection for local search.

### Acceptance details

- Search has a documented `rg` fallback when QMD is unavailable.
- Generated book and search artifacts are not committed.
- Doctor output reports a healthy repository integration.

## BC-GOV-003 — Require spec-first product changes

**Requirement.** Changes to protected product or governance paths MUST update
an owning canonical specification chapter in the same change.

### Acceptance details

- Product paths map to their owning chapters, including the Studio shell, sidebar interaction states, review table surfaces, editor commands, ingestion controls and bank marks, host credential actions and layout, and chart tooltips.
- Package graph, archive build, public entry point, and inventory changes update architecture and governance requirements, including changes to the host-facing Studio shell and private catalog fixture entry points and their asynchronous host credential operations.
- Tests, fixtures, generated output, dependencies, and MDX mirrors are excluded.
- Repository guidance requires requirement search, the spec-validator skill, and focused gates.

## BC-GOV-004 — Run complete local governance checks

**Requirement.** `pnpm spec:check` MUST validate and build specifications,
enforce spec-first history, verify baseline ownership, and validate the source
catalog; root `pnpm checks` MUST run it before the complete functional checks.

### Acceptance details

- Focused commands remain available for validate, first, build, search, and index.
- Functional checks retain their own explicit root command.
- Baseline ownership and source-catalog validation run as check lanes.
- A failing governance or functional check remains a failing root check.

## BC-GOV-005 — Enforce specifications and application checks in GitHub

**Requirement.** Pull requests and pushes to `beancount-studio` MUST run named
`Specification` and `Application` checks, and the development branch MUST
require pull requests and both up-to-date checks while allowing solo maintenance.

### Acceptance details

- CI uses full history for spec-first comparison and a frozen dependency install.
- CI uses Node 24, mdBook 0.5.4, and a frozen pnpm installation.
- Branch protection requires zero human approvals and blocks force-push/deletion.
- Verification records the protected contexts and a successful hosted run.

## BC-GOV-006 — Publish the portable package graph with trusted provenance

**Requirement.** The repository MUST release the archive-qualified Studio
package closure through Changesets and npm trusted publishing from the public
GitHub repository. Publication MUST use the `npm-production` environment,
short-lived OIDC credentials, npm provenance, public access, and an exact
repository URL for every package. The workflow MUST verify every published
name, version, and integrity receipt before succeeding.

### Acceptance details

- The release workflow opens a version pull request when changesets exist; a dependency advisory fix ships as a patch Changeset.
- Publication runs only after successful default-branch CI and an explicit repository approval variable; the npm CLI remains pinned to the Changesets-compatible release toolchain, and registry receipt verification allows a bounded five-minute propagation window before failing the release.
- `@beancount-js/app` and `@beancount-js/cli` remain private hosts.
- Initial package creation and trusted-publisher setup remain explicit, auditable maintainer operations; pending connections are exercised through a governed Changeset before their validation deadline, including a full-closure release when every public package requires validation.
