<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import {
    expect,
    fireEvent,
    userEvent,
    waitFor,
    within,
  } from "storybook/test";
  import { EditorView } from "@codemirror/view";
  import InlineAccountHarness from "./InlineAccountHarness.svelte";
  import { expectContainedShell } from "./layout-assertions";

  const { Story } = defineMeta({
    title: "Beancount/Editing/Inline accounts",
    component: InlineAccountHarness,
    parameters: { beancountApplication: true },
  });

  async function accountControls({
    canvasElement,
  }: {
    canvasElement: HTMLElement;
  }) {
    const canvas = within(canvasElement);
    const editor = await canvas.findByRole("textbox", {
      name: "Ledger source",
    });
    const view = EditorView.findFromDOM(editor)!;
    await editor.ownerDocument.fonts.ready;
    const lineHeight = editor
      .querySelector(".cm-line")!
      .getBoundingClientRect().height;
    async function pencilFor(account: string) {
      const from = view.state.doc.toString().lastIndexOf(account);
      const button = (
        await within(editor).findAllByRole("button", {
          name: `Edit account: ${account}`,
        })
      ).at(-1)!;
      const control = button.closest<HTMLElement>("[data-inline-account]")!;
      await expect(
        control.querySelector(".cm-inline-account__pencil svg"),
      ).toBeVisible();
      const { x, y, width, height } = button.getBoundingClientRect();
      expect(width).toBe(24);
      expect(height).toBe(24);
      for (const offset of [2, width / 2, width - 2]) {
        expect(
          button.contains(
            document.elementFromPoint(x + offset, y + height / 2),
          ),
        ).toBe(true);
      }
      expect(
        button.closest(".cm-line")!.getBoundingClientRect().height,
      ).toBeCloseTo(lineHeight, 1);
      return { from, button };
    }
    await pencilFor("Assets:Checking");
    await pencilFor("Assets:Savings");
    const food = await pencilFor("Expenses:Food");
    expect(view.state.selection.main.head).toBeLessThan(food.from);

    // Use a real pointer so the compact control remains usable next to source text.
    if (import.meta.env.MODE === "test") {
      const { page } = await import("vitest/browser");
      await page.elementLocator(food.button).click();
    } else await userEvent.click(food.button);
    const search = await within(document.body).findByPlaceholderText(
      "Filter account...",
    );
    const menu = within(document.body);
    const bankOption = await menu.findByRole("option", {
      name: "Assets:Checking",
    });
    expect(
      bankOption
        .querySelector<HTMLElement>(".ui-filter-command-picker__swatch")
        ?.style.getPropertyValue("--filter-accent"),
    ).toBe("#0284C7");
    const foodOption = await menu.findByRole("option", {
      name: "Expenses:Food",
    });
    const logo = await waitFor(() => {
      const image = foodOption.querySelector("img");
      expect(image).toHaveAttribute(
        "src",
        expect.stringContaining("data:image/svg+xml,"),
      );
      return image!;
    });
    await fireEvent.error(logo);
    await waitFor(() => expect(foodOption.querySelector("img")).toBeNull());
    await userEvent.type(search, "Expenses:Rent");
    const before = view.state.doc.toString();
    await userEvent.click(
      await within(document.body).findByRole("option", {
        name: "Expenses:Rent",
      }),
    );
    await waitFor(() =>
      expect(view.state.doc.toString()).toBe(
        before.slice(0, food.from) +
          "Expenses:Rent" +
          before.slice(food.from + "Expenses:Food".length),
      ),
    );
    // Equal-length replacements must update the existing widget's account identity.
    await pencilFor("Expenses:Rent");
    view.focus();
    const modifier = /Mac/.test(navigator.platform) ? "Meta" : "Control";
    await userEvent.keyboard(`{${modifier}>}z{/${modifier}}`);
    await waitFor(() => expect(view.state.doc.toString()).toBe(before));
    await pencilFor("Expenses:Food");

    const currency =
      view.state.doc
        .toString()
        .indexOf(
          " GBP",
          view.state.doc.toString().indexOf("open Assets:Checking"),
        ) + 2;
    view.dispatch({ selection: { anchor: currency } });
    await waitFor(() =>
      expect(
        editor.querySelector('[data-node-name="Currency"]'),
      ).not.toBeNull(),
    );
    expect(
      editor.querySelector(
        '[data-node-name="Currency"] .cm-inline-account__pencil',
      ),
    ).toBeNull();
    view.dispatch({ selection: { anchor: 0 } });
    await expectContainedShell(canvasElement);
  }
</script>

<Story name="Account appearances" play={accountControls} />
<Story
  name="Dark account appearances"
  globals={{ colorMode: "dark" }}
  play={accountControls}
/>
