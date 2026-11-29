# Verification

Statuses describe the current checkout. `Implemented` means the named behavior
has source and automated evidence; it does not imply human visual approval or
qualification of external credentials. Governance rows are updated as their
owning implementation slices land.

| ID          | Status      | Evidence                                                                                                                                                                 |
| ----------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| BC-ARCH-001 | Implemented | `scripts/check-app-baseline.mjs`, `packages/ui/scripts/check-boundaries.mjs`, and package checks enforce the active UI/host/domain ownership.                            |
| BC-ARCH-002 | Implemented | `packages/ui/src/controller` and controller/catalog tests cover injected services, navigation, cancellation, cache, and instance isolation.                              |
| BC-ARCH-003 | Implemented | Baseline checks enforce one UI and host path with no active AI surface; host rule and persistence tests cover filtering persisted inactive configuration.              |
| BC-LANG-001 | Implemented | `packages/beancount/src/parity`, parser specs, booking specs, and oracle fixtures pin and test upstream commit `a3cb3fd9f946d6213dd350fb87709a8ef198301d`.               |
| BC-LANG-002 | Implemented | Parser and printer specs cover lowercase Boolean input and canonical output for Booleans and booking methods.                                                            |
| BC-LANG-003 | Implemented | Parser grammar/specs and CodeMirror language specs cover fenced bodies and retained non-directive Markdown.                                                              |
| BC-LANG-004 | Implemented | Option projection source/specs cover `fava-option`, `dashboard_collapsed`, `incognito`, and plugin defaults.                                                             |
| BC-LANG-005 | Implemented | `packages/beancount/src/parser/loader.spec.ts` and plugin specs cover precedence, YAML/legacy shapes, and unsupported configuration.                                     |
| BC-CORE-001 | Implemented | Beancount loader, workspace adapters, and loader/workspace specs cover includes, typed results, modes, and diagnostics.                                                  |
| BC-CORE-002 | Implemented | `packages/beancount/src/core`, `ops`, and `parser` specs cover booking, interpolation, balance/pad, realization, prices, and inventory.                                  |
| BC-CORE-003 | Implemented | Loader and plugin specs cover plugin stages, ordering, unsupported plugins, and diagnostic failures.                                                                     |
| BC-CORE-004 | Implemented | Filters and BeanQuery parser/query/source test suites plus UI report stories cover active query and report projections.                                                  |
| BC-APP-001  | Implemented | Application and embedded catalog stories cover navigation, history, sidebar containment, the Settings action's centering and hover, and a shared hover surface on the Review tree row. Controller tests cover isolation. |
| BC-APP-002  | Implemented | Editor stories cover direct pointer access to the account pencil, source updates, and undo. Standalone and embedded editor checks verify the toolbar command placement, revision-aware Save, and source persistence. |
| BC-APP-003  | Implemented | Table and report stories cover sorting, filtering, pagination, accessibility, geometry, chart tooltips, and merchant controls. The records story checks that the Review body uses the table background. |
| BC-APP-004  | Implemented | Form stories, catalog checks, and browser tests cover layout, pickers, disclosures, and account identity. The embedded Bank Sync story verifies the pencil-in-a-square icon and measures the credential buttons against the field edges in both states. |
| BC-APP-005  | Implemented | Catalog browser tests cover loading/error states, cancellation, themes, focus, overlays, containment, and mobile layouts.                                                |
| BC-ING-001  | Implemented | Connector packages, server routes, and app service tests cover host-owned bank integration and credential validation. Sources stories check bundled bank marks, full-width key masking, grouped reveal controls, and inline write-only updates. |
| BC-ING-002  | Implemented | Server ingestion/sync services and tests cover project scoping, events, previews, checkpoints, duplicate prevention, and the accessible Sources sync toolbar.                                                 |
| BC-ING-003  | Implemented | Server merchant services, controller cache tests, and merchant catalog stories cover profiles, matching, logo caching, and review.                                       |
| BC-ING-004  | Implemented | Rule engine and server route tests cover ordered preview/apply, invalid actions, and exclusion of provider-backed rules.                                                 |
| BC-ING-005  | Implemented | Reconciliation services, routes, and UI stories cover candidate states, decisions, revision conflicts, and ledger application.                                           |
| BC-HOST-001 | Implemented | `BeancountDataSource` contracts, adapters, and controller tests cover injected file/resource/request capabilities and isolation.                                         |
| BC-HOST-002 | Implemented | `packages/app` server adapter/route tests and CLI smoke checks cover repository projects, resources, services, and builds.                                               |
| BC-HOST-003 | Implemented | Static web build and OPFS browser acceptance cover edit, save, direct storage read, and full reload without server routes.                                               |
| BC-HOST-004 | Implemented | Baseline, package, app server/static, CLI, and production Storybook build checks cover the active delivery graph.                                                        |
| BC-CAT-001  | Implemented | UI catalog scripts and stories enforce one catalog with in-memory projects and immutable catalog-owned fixtures. The private archive provides the same deterministic services for host previews and awaits their scoped credential operations. |
| BC-CAT-002  | Implemented | Storybook imports Design Core/Lapis styles, exposes the dynamic brand selector and manager color-mode toggle, and unit-tests requirement-aware TOC labels.               |
| BC-CAT-003  | Implemented | `packages/ui/catalog/spec`, Storybook ordering, spec-validator mirror validation, and catalog validation enforce one raw Markdown mirror for every `SUMMARY.md` chapter. |
| BC-CAT-004  | Implemented | UI checks run catalog inventory, unit, Storybook interaction/accessibility, and production build checks without screenshot baselines.                                    |
| BC-GOV-001  | Implemented | Heading, summary, file-limit, governance, and single-ID verification validators enforce the canonical chapter set.                                                       |
| BC-GOV-002  | Implemented | Root scripts, `spec/book.toml`, `.qmd/index.yml`, the generated-book ignore, and spec-validator doctor/build/search integration provide publishing and discovery.        |
| BC-GOV-003  | Implemented | Mapped spec-first protection covers active parser, accounting, UI, ingestion, host, catalog, and governance paths; `AGENTS.md` requires discovery and focused gates.    |
| BC-GOV-004  | Implemented | `pnpm spec:check` runs validation, mdBook, spec-first, baseline, and source-catalog lanes; `pnpm checks` composes it with `checks:functional`.                           |
| BC-GOV-005  | Implemented | GitHub run `44617472061` passed named Specification and Application jobs; `beancount-studio` protection requires both strict checks and PRs with zero approvals and blocks force-push/deletion. |
| BC-GOV-006  | Implemented | GitHub run `46282280959` published all 13 public packages at `0.2.0` from exact main commit `4dc22b48` through the `npm-production` OIDC environment. Every registry record exposes sha512 integrity plus npm publish and SLSA provenance attestations; bounded five-minute receipt retries cover the observed propagation delay. |
