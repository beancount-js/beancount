# @beancount-js/ui

## 0.2.1

### Patch Changes

- 63cb652: Move to Zod 4 (4.6.6 or later), which clears the high-severity advisory
  GHSA-mrhx-c7xc-m3w5 for consumers. Invalid option directives are reported
  against their entry again.

## 0.2.0

### Minor Changes

- e514a79: Publish the portable Studio package closure through the configured npm trusted publishers so every package receives an OIDC-provenance release before its pending connection expires.

### Patch Changes

- Updated dependencies [e514a79]
  - @beancount-js/beancount@0.2.0
  - @beancount-js/beangulp@0.2.0
  - @beancount-js/beanquery@0.2.0
  - @beancount-js/codemirror-lang-beancount@0.2.0
  - @beancount-js/connector-lunchflow@0.2.0
  - @beancount-js/connector-monzo@0.2.0
  - @beancount-js/connector-starling@0.2.0
  - @beancount-js/filters@0.2.0
  - @beancount-js/parser@0.2.0
  - @beancount-js/server@0.2.0
  - @beancount-js/web@0.2.0
  - @beancount-js/workspace@0.2.0
