<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import { expect, within, userEvent, waitFor } from "storybook/test";
  import BeancountApplication from "../src/components/application/BeancountApplication.svelte";
  import ApplicationHarness from "./ApplicationHarness.svelte";
  import { expectHeaderActionsRight } from "./header-assertions";
  const { Story } = defineMeta({
    title: "Beancount/Ingestion and settings",
    component: BeancountApplication,
    parameters: { beancountApplication: true },
  });
  async function ready(canvasElement: HTMLElement, name: string) {
    const canvas = within(canvasElement);
    await expect(await canvas.findByRole("region", { name })).toBeVisible();
    await expectHeaderActionsRight(canvasElement);
  }
</script>

<Story
  name="Records"
  play={async ({ canvasElement }) => {
    await ready(canvasElement, "Records");
    const canvas = within(canvasElement);
    await expect(
      await canvas.findByRole("button", { name: "Review Example bookshop" }),
    ).toBeVisible();
    const transaction = canvas.getByRole("group", {
      name: "Review Example bookshop",
    });
    expect(getComputedStyle(transaction.parentElement!).backgroundColor).toBe(
      getComputedStyle(document.body).backgroundColor,
    );
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Accept 1 ready transaction" }),
      ).toBeEnabled(),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Accept 1 ready transaction" }),
    );
    await expect(
      await canvas.findByText("Accepted 1 transaction."),
    ).toBeVisible();
  }}
  >{#snippet template()}<ApplicationHarness
      displayMode="desktop"
      initialRoute="/records"
    />{/snippet}</Story
>
<Story
  name="Sources"
  play={async ({ canvasElement }) => {
    await ready(canvasElement, "Sources");
    const canvas = within(canvasElement);
    await expect(
      await canvas.findByRole("button", { name: "Example bank" }),
    ).toBeVisible();
    const shellBackground = getComputedStyle(
      canvasElement.querySelector<HTMLElement>(".ui-minimal-app-shell__main")!,
    ).backgroundColor;
    const surfaces = canvasElement.querySelectorAll<HTMLElement>(
      "[data-ingestion-surface]",
    );
    expect(surfaces.length).toBeGreaterThan(2);
    for (const surface of surfaces) {
      expect(getComputedStyle(surface).backgroundColor).toBe(shellBackground);
    }
    const sync = await canvas.findByRole("button", {
      name: "Sync all connections",
    });
    await expect(sync).toHaveAttribute("data-variant", "ghost");
    expect(sync.textContent?.trim()).toBe("");
    await expect(sync).toBeEnabled();
    if (import.meta.env.MODE === "test") {
      const { page } = await import("vitest/browser");
      await page.elementLocator(sync).hover();
      await waitFor(() =>
        expect(
          document.querySelector(
            "[data-tooltip-content][data-beancount-portal]",
          ),
        ).toHaveTextContent("Sync all configured connections"),
      );
      await page.elementLocator(sync).unhover();
    }
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll<HTMLImageElement>(
          "[data-ingestion-connection-card] img",
        ).length,
      ).toBe(2),
    );
    const sourceLogos = canvasElement.querySelectorAll<HTMLImageElement>(
      "[data-ingestion-connection-card] img",
    );
    for (const logo of sourceLogos) {
      await waitFor(() => expect(logo.naturalWidth).toBeGreaterThan(0));
    }
    for (const bank of ["Monzo Bank", "Starling Bank"]) {
      const heading = await canvas.findByRole("heading", { name: bank });
      const logo = heading.closest("article")!.querySelector("img")!;
      await waitFor(() => expect(logo.naturalWidth).toBeGreaterThan(0));
      const url = new URL(logo.currentSrc);
      expect(
        url.protocol === "data:" || url.origin === window.location.origin,
      ).toBe(true);
    }
    await userEvent.click(
      canvas.getByRole("button", { name: "Switch to edit mode" }),
    );
    const endpoint = await canvas.findByRole("textbox", {
      name: "Endpoint",
    });
    await expect(endpoint).toHaveValue("https://api.example.com/transactions");
    const region = canvas.getByRole("region", { name: "Sources" });
    await expect(region.scrollWidth).toBeLessThanOrEqual(region.clientWidth);
    const recordsPath = canvas.getByRole("textbox", { name: "Records path" });
    await expect(
      Math.abs(
        endpoint.getBoundingClientRect().left -
          recordsPath.getBoundingClientRect().left,
      ),
    ).toBeLessThan(2);
    await userEvent.click(
      canvas.getByRole("button", { name: "Collapse all source sections" }),
    );
    await expect(endpoint).not.toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: "Expand all source sections" }),
    );
    await expect(
      await canvas.findByRole("textbox", { name: "Endpoint" }),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("switch", { name: "YAML mode" }));
    await expect(
      await canvas.findByRole("textbox", {
        name: "Ingestion sources YAML editor",
      }),
    ).toBeVisible();
  }}
  >{#snippet template()}<ApplicationHarness
      displayMode="desktop"
      initialRoute="/import/editor"
    />{/snippet}</Story
>
<Story
  name="Linked Accounts"
  play={async ({ canvasElement }) => {
    await ready(canvasElement, "Linked Accounts");
    const canvas = within(canvasElement);
    await expect(
      await within(canvasElement).findByText("Fixture provider", {
        exact: true,
      }),
    ).toBeVisible();
    await userEvent.click(
      await canvas.findByRole("button", {
        name: /Fixture provider 1 institution/,
      }),
    );
    await expect(await canvas.findByText(/Current account/)).toBeVisible();
    await expect(
      canvas.getByRole("link", { name: "Open Assets:Checking" }),
    ).toBeVisible();
    const shellBackground = getComputedStyle(
      canvasElement.querySelector<HTMLElement>(".ui-minimal-app-shell__main")!,
    ).backgroundColor;
    const surfaces = canvasElement.querySelectorAll<HTMLElement>(
      "[data-linked-account-surface]",
    );
    expect(surfaces.length).toBeGreaterThan(1);
    for (const surface of surfaces) {
      expect(getComputedStyle(surface).backgroundColor).toBe(shellBackground);
    }
  }}
  >{#snippet template()}<ApplicationHarness
      displayMode="desktop"
      initialRoute="/import/accounts"
    />{/snippet}</Story
>
<Story
  name="Review Merchants"
  play={async ({ canvasElement }) => {
    await ready(canvasElement, "Review Merchants");
    const shellBackground = getComputedStyle(
      canvasElement.querySelector<HTMLElement>(".ui-minimal-app-shell__main")!,
    ).backgroundColor;
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll("[data-merchant-review-surface]").length,
      ).toBeGreaterThan(0),
    );
    const surfaces = canvasElement.querySelectorAll<HTMLElement>(
      "[data-merchant-review-surface]",
    );
    expect(surfaces.length).toBeGreaterThan(0);
    for (const surface of surfaces) {
      expect(getComputedStyle(surface).backgroundColor).toBe(shellBackground);
    }
    await expect(
      await within(canvasElement).findByText("Example bookshop", {
        exact: true,
      }),
    ).toBeVisible();
  }}
  >{#snippet template()}<ApplicationHarness
      displayMode="desktop"
      initialRoute="/import/merchants"
    />{/snippet}</Story
>
<Story
  name="Review Merchant — Sheet Open"
  play={async ({ canvasElement }) => {
    await ready(canvasElement, "Review Merchants");
    const portal = within(document.body);
    const reviewTitle = await portal.findByRole("heading", {
      name: "Review Merchant",
    });
    await waitFor(() => expect(reviewTitle).toBeVisible());
    await expect(
      (await portal.findAllByText("Example bookshop", { exact: true }))[0],
    ).toBeVisible();
    await expect(
      portal.getByRole("link", { name: /Open review for Books/ }),
    ).toBeVisible();
    const titles = document.body.querySelectorAll<HTMLElement>(
      "[data-ingestion-merchant-sheet] .cv-form-section-title-toggle",
    );
    expect(titles.length).toBeGreaterThan(2);
    for (const title of titles) {
      expect(getComputedStyle(title).fontSize).toBe("12px");
      expect(getComputedStyle(title).lineHeight).toBe("16px");
    }
    if (import.meta.env.MODE === "test") {
      const dialog = reviewTitle.closest<HTMLElement>('[role="dialog"]')!;
      await userEvent.click(
        within(dialog).getByRole("button", { name: "Close" }),
      );
      await waitFor(() => {
        expect(dialog).not.toBeInTheDocument();
        expect(getComputedStyle(canvasElement).pointerEvents).not.toBe("none");
      });
    }
  }}
  >{#snippet template()}<ApplicationHarness
      displayMode="desktop"
      initialRoute="/import/merchants?cluster=cluster-bookshop"
    />{/snippet}</Story
>
<Story
  name="Manage Merchants"
  play={async ({ canvasElement }) => {
    await ready(canvasElement, "Manage Merchants");
    const canvas = within(canvasElement);
    const shellBackground = getComputedStyle(
      canvasElement.querySelector<HTMLElement>(".ui-minimal-app-shell__main")!,
    ).backgroundColor;
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll("[data-merchant-manage-surface]").length,
      ).toBeGreaterThan(1),
    );
    const surfaces = canvasElement.querySelectorAll<HTMLElement>(
      "[data-merchant-manage-surface]",
    );
    expect(surfaces.length).toBeGreaterThan(1);
    for (const surface of surfaces) {
      expect(getComputedStyle(surface).backgroundColor).toBe(shellBackground);
    }
    const pageSize = canvas.getByRole("button", { name: "Records per page" });
    await expect(pageSize).toHaveTextContent("25");
    await userEvent.click(pageSize);
    await userEvent.click(
      await within(document.body).findByRole("option", { name: "50" }),
    );
    await expect(pageSize).toHaveTextContent("50");
    const edit = await canvas.findByRole("button", { name: /Example cafe/ });
    await waitFor(() =>
      expect(getComputedStyle(edit).pointerEvents).not.toBe("none"),
    );
    await userEvent.click(edit);
    const dialog = within(document.body);
    const name = await dialog.findByRole("textbox", { name: "Merchant name" });
    await userEvent.clear(name);
    await userEvent.type(name, "Renamed cafe");
    await expect(
      await dialog.findByText("Saved.", {}, { timeout: 5000 }),
    ).toBeVisible();
  }}
  >{#snippet template()}<ApplicationHarness
      displayMode="desktop"
      initialRoute="/import/manage-merchants"
    />{/snippet}</Story
>
<Story
  name="Manage Merchant — Sheet Open"
  play={async ({ canvasElement }) => {
    await ready(canvasElement, "Manage Merchants");
    const portal = within(document.body);
    const merchantTitle = await portal.findByRole("heading", {
      name: "American Express",
    });
    await waitFor(() => expect(merchantTitle).toBeVisible());
    const dialog = merchantTitle.closest<HTMLElement>('[role="dialog"]')!;
    await expect(await portal.findByText(/brand-match-url/)).toBeVisible();
    await expect(await portal.findByText(/logo-api/)).toBeVisible();
    await expect(
      await portal.findByText(/american-express-logo\.png · 120px/),
    ).toBeVisible();
    const merchantLogo = document.body.querySelector<HTMLImageElement>(
      "[data-merchant-edit-sheet] img",
    )!;
    await waitFor(() => expect(merchantLogo.naturalWidth).toBeGreaterThan(0));
    const titles = document.body.querySelectorAll<HTMLElement>(
      "[data-merchant-edit-sheet] .cv-form-section-title-toggle",
    );
    expect(titles.length).toBe(4);
    for (const title of titles) {
      expect(getComputedStyle(title).fontSize).toBe("12px");
      expect(getComputedStyle(title).lineHeight).toBe("16px");
    }
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Close" }),
    );
    await waitFor(() => expect(dialog).not.toBeVisible());
  }}
  >{#snippet template()}<ApplicationHarness
      displayMode="desktop"
      initialRoute="/import/manage-merchants?merchantId=6c56a801-f41c-4a97-8e4c-81ad4ff1a969"
    />{/snippet}</Story
>
<Story
  name="Brand Match"
  play={async ({ canvasElement }) => {
    await ready(canvasElement, "Brand Match");
    const canvas = within(canvasElement);
    const configure = await canvas.findByRole("switch", {
      name: "Configure Brandfetch Logo API",
    });
    await expect(configure).toBeVisible();
    if (configure.getAttribute("aria-checked") !== "true") {
      await userEvent.click(configure);
    }
    const shellBackground = getComputedStyle(
      canvasElement.querySelector<HTMLElement>(".ui-minimal-app-shell__main")!,
    ).backgroundColor;
    await waitFor(() =>
      expect(
        canvasElement.querySelectorAll("[data-ingestion-brand-surface]").length,
      ).toBe(1),
    );
    const surfaces = canvasElement.querySelectorAll<HTMLElement>(
      "[data-ingestion-brand-surface]",
    );
    expect(surfaces.length).toBe(1);
    expect(getComputedStyle(surfaces[0]!).backgroundColor).toBe(
      shellBackground,
    );
    await waitFor(() =>
      expect(
        canvasElement.querySelector('[data-ui-component="secret-field"]'),
      ).not.toBeNull(),
    );
    const secret = canvasElement.querySelector<HTMLElement>(
      '[data-ui-component="secret-field"]',
    )!;
    expect(secret.closest('[data-ui-part="form-field"]')).toHaveAttribute(
      "data-align",
      "center",
    );
    const split = secret.querySelector<HTMLElement>(".cv-form-segmented")!;
    expect(split.children).toHaveLength(2);
    expect(["flex", "inline-flex"]).toContain(getComputedStyle(split).display);
    expect(getComputedStyle(split.children[0]!).borderRightWidth).toBe("1px");
  }}
  >{#snippet template()}<ApplicationHarness
      displayMode="desktop"
      initialRoute="/import/brands"
    />{/snippet}</Story
>
<Story
  name="Import History"
  play={async ({ canvasElement }) => {
    await ready(canvasElement, "Import History");
    const canvas = within(canvasElement);
    await expect(
      await canvas.findByRole("link", {
        name: "Review Example bank",
      }),
    ).toBeVisible();
    const shellBackground = getComputedStyle(
      canvasElement.querySelector<HTMLElement>(".ui-minimal-app-shell__main")!,
    ).backgroundColor;
    const surfaces = canvasElement.querySelectorAll<HTMLElement>(
      "[data-ingestion-history-surface]",
    );
    expect(surfaces.length).toBeGreaterThan(1);
    for (const surface of surfaces) {
      expect(getComputedStyle(surface).backgroundColor).toBe(shellBackground);
    }
    await waitFor(() =>
      expect(
        canvasElement.querySelector<HTMLImageElement>(
          "[data-ingestion-history-surface] img",
        )?.naturalWidth,
      ).toBeGreaterThan(0),
    );
    const importGroup = canvasElement.querySelector<HTMLElement>(
      '[data-settings-group="import"]',
    )!;
    expect(importGroup).toHaveAttribute("data-settings-group", "import");
    if (import.meta.env.MODE === "test") {
      const { page } = await import("vitest/browser");
      const activeBackground = getComputedStyle(importGroup).backgroundColor;
      await page
        .elementLocator(
          canvas.getByRole("button", { name: "Collapse import navigation" }),
        )
        .hover();
      await waitFor(() =>
        expect(getComputedStyle(importGroup).backgroundColor).toBe(
          activeBackground,
        ),
      );
    }
  }}
  >{#snippet template()}<ApplicationHarness
      displayMode="desktop"
      initialRoute="/import/history"
    />{/snippet}</Story
>
<Story
  name="Rules"
  play={async ({ canvasElement }) => {
    await ready(canvasElement, "Rules");
    const canvas = within(canvasElement);
    await expect(
      await canvas.findByText("Categorise coffee", {
        exact: true,
      }),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Rule actions" }));
    const menu = within(await within(document.body).findByRole("menu"));
    for (const name of ["Edit", "Run…", "Delete"]) {
      const icon = menu.getByRole("menuitem", { name }).querySelector("svg")!;
      expect(icon.getBoundingClientRect().width).toBeLessThanOrEqual(16);
    }
    await userEvent.click(menu.getByRole("menuitem", { name: "Edit" }));
    const page = within(document.body);
    const dialog = await page.findByRole("dialog", {
      name: "Edit transaction rule 'Categorise coffee'",
    });
    await waitFor(() => expect(dialog).toBeVisible());
    await userEvent.click(
      page.getByRole("button", { name: /^Condition operator:/ }),
    );
    for (const name of [
      "Does not contain",
      "Not equal to",
      "Matches regular expression",
      "Does not match regular expression",
      "Is not empty",
    ]) {
      const option = await page.findByRole("option", { name });
      await waitFor(() => expect(option).toBeVisible());
    }
    await userEvent.click(
      page.getByRole("option", { name: "Matches regular expression" }),
    );
    const regexInput = page.getByPlaceholderText("Regular expression");
    await expect(regexInput).toBeVisible();
    const operator = page.getByRole("button", {
      name: "Condition operator: Matches regular expression",
    });
    expect(operator.getBoundingClientRect().right).toBeLessThanOrEqual(
      regexInput.getBoundingClientRect().left + 1,
    );
  }}
  >{#snippet template()}<ApplicationHarness
      displayMode="desktop"
      initialRoute="/import/rules"
    />{/snippet}</Story
>
<Story
  name="Run audit"
  play={async ({ canvasElement }) => {
    await expect(
      await within(canvasElement).findByRole("heading", { name: "Proposals" }),
    ).toBeVisible();
    await expect(
      await within(canvasElement).findByText("Example cafe", { exact: true }),
    ).toBeVisible();
  }}
  >{#snippet template()}<ApplicationHarness
      displayMode="desktop"
      initialRoute="/import/history/import-2024"
    />{/snippet}</Story
>
