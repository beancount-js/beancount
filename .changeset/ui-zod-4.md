---
"@beancount-js/ui": patch
---

Move to Zod 4 (4.6.6 or later), which clears the high-severity advisory
GHSA-mrhx-c7xc-m3w5 for consumers. Invalid option directives are reported
against their entry again.
