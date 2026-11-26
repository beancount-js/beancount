# Storybook catalog

## BC-CAT-001 — Maintain one active catalog

**Requirement.** `packages/ui` MUST own the sole active Storybook catalog and
MUST use disposable in-memory projects and deterministic services for
application stories. Archive-backed previews may reuse the same synthetic Bank Sync service with an isolated vault and revision-checked writes.

### Acceptance details

- `pnpm dev` and `pnpm storybook` start this catalog.
- Stories do not contact live banks or mutate catalog fixture ledgers.
- Catalog validation covers the current application routes and components.
- No parallel application catalog path exists.

## BC-CAT-002 — Share Lapis catalog presentation

**Requirement.** Storybook MUST use the common Design Core/Lapis theme,
manager branding, sun/moon color-mode control, and requirement-aware table of
contents used by current Lapis repositories.

### Acceptance details

- Preview styling imports public Design Core Storybook and Lapis theme assets.
- The brand selector has dynamic Lapis and default labels without a duplicate theme control.
- The manager toggle and preview color mode remain synchronized.
- Requirement headings display their stable ID as the TOC label.

## BC-CAT-003 — Mirror canonical specification chapters

**Requirement.** Storybook MUST render every chapter listed in
`spec/src/SUMMARY.md` through metadata-only MDX mirrors and raw Markdown imports
in the same order.

### Acceptance details

- Mirrors contain no copied normative prose.
- `SUMMARY.md` is navigation metadata and is not mirrored as a content page.
- `spec/src` remains the only specification authority.
- Catalog validation rejects missing, extra, reordered, or misdirected mirrors.

## BC-CAT-004 — Qualify catalog behavior functionally

**Requirement.** Catalog validation MUST cover public story documentation,
component inventory, interactions, accessibility, responsive containment,
themes, and the production build without requiring screenshot baselines. Ingestion stories
MUST exercise the Sources toolbar, bundled bank marks, merchant page size, and rule action menu.
The fixture service awaits the host’s credential availability and save operations before returning settings, starting sync, or acknowledging a key update.

The fixture service can validate host-managed configuration against a scoped
list of credential references and exercise the fixed key mask, grouped draft
visibility controls, flush action geometry in both field states, and write-only rotation in an embedded preview.
Navigation checks verify the Settings button placement, icon centering, visible
hover feedback, and return destination. Review checks cover row-wide hover
feedback at either button and the transaction body surface.

### Acceptance details

- Each public story family has substantive Docs content.
- Browser checks exercise keyboard and pointer behavior, including whether the inline editor controls receive pointer hits.
- Browser checks exercise tooltip surfaces across color modes.
- Passing automation does not claim human visual approval.
