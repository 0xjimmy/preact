import assert from "node:assert/strict";
import { evaluate, settle } from "./browser";

import { scenarios } from "../packages/docs/bench/actions";

export async function exercise(page: Bun.WebView, name: string) {
  const action = scenarios.get(name);
  assert(action, "Missing scenario " + name);
  const target = (selector: string) => "#stage " + selector;
  const click = async (selector: string) => {
    await page.click(target(selector), { timeout: 2000 });
    await settle(page);
  };
  const focus = async (selector: string) => {
    await evaluate(
      page,
      (selector) => {
        const el = document.querySelector<HTMLElement>(selector)!;
        el.focus();
        if (document.activeElement !== el) throw Error("Cannot focus " + selector);
      },
      target(selector),
    );
  };
  const press = async (key: string) => {
    await page.press(key);
    await settle(page);
  };
  const attr = (selector: string, key: string) => evaluate(page, (selector, key) => document.querySelector(selector)!.getAttribute(key), target(selector), key);
  const text = () => evaluate(page, () => document.querySelector<HTMLElement>("#stage")!.innerText);
  const visible = (selector: string) =>
    evaluate(page, (selector) => !!document.querySelector(selector)?.checkVisibility({ opacityProperty: true, visibilityProperty: true }), target(selector));
  const type = async (selector: string, value: string) => {
    await focus(selector);
    await page.cdp("Input.insertText", { text: value });
    await settle(page);
    assert.equal(await evaluate(page, () => (document.activeElement as HTMLInputElement).value), value);
  };
  switch (action) {
    case "inspect chart": {
      const button = "[data-chart-example] footer button:first-child";
      assert.equal(await attr(button, "aria-expanded"), "false");
      await focus(button);
      await press("Enter");
      assert(await visible("[data-chart-example] tbody tr"));
      await press("Enter");
      assert.equal(await attr(button, "aria-expanded"), "false");
      break;
    }
    case "toggle disclosure": {
      const open = () => evaluate(page, () => document.querySelector("#stage summary")!.closest("details")!.open);
      const initial = await open();
      await click("summary");
      assert.equal(await open(), !initial);
      await click("summary");
      assert.equal(await open(), initial);
      break;
    }
    case "open dialog": {
      const trigger = name === "portfolio-preview" ? "[data-slot=dialog-trigger]" : "button";
      assert(!(await visible("dialog[open]")));
      await click(trigger);
      assert(await visible("dialog:modal"));
      await press("Escape");
      assert(!(await visible("dialog[open]")));
      break;
    }
    case "change step": {
      assert.equal(await attr("[data-state=upcoming] button", "disabled"), "");
      await click("button[type=submit]");
      assert.match(await text(), /Step 3 of 4/);
      await focus("[data-state=completed] button");
      await press("Enter");
      assert.match(await text(), /Step 1 of 4/);
      assert(await evaluate(page, () => document.activeElement?.matches("input:enabled")));
      await click("button[type=submit]");
      await click("button[type=submit]");
      await click("button[type=submit]");
      assert.match(await text(), /Casey · Design · Editor/);
      await click("button[type=submit]");
      assert.equal(await attr("[aria-current=step]", "data-state"), "current");
      break;
    }
    case "search resources": {
      const input = "input[role=combobox]";
      await click("[aria-label='Show choices']");
      await press("Tab");
      await press("Tab");
      await press("Enter");
      assert(await evaluate(page, () => document.activeElement?.matches("input[role=combobox]")));
      await click("[aria-label=Categories] button:last-child");
      assert(!(await visible("[role=group][aria-label=Guides]")));
      await press("ArrowDown");
      await press("Enter");
      assert.match(await text(), /example.org\/calendar/);
      await click("[aria-label='Show choices']");
      await type(input, "https://example.net/docs");
      assert(await visible("[role=option]"));
      await press("Enter");
      assert.match(await text(), /example.net\/docs/);
      await click("[aria-label='Show choices']");
      await type(input, "http://example.net");
      assert(await visible("[data-slot=combobox-empty]"));
      await press("Escape");
      assert.equal(await attr(input, "aria-expanded"), "false");
      break;
    }
    case "open popup": {
      if (name === "context-menu")
        await evaluate(page, () =>
          document
            .querySelector("#stage [data-slot=context-menu-trigger]")!
            .dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 240, clientY: 240 })),
        );
      else await click("button");
      await settle(page);
      const popup = ":is(:popover-open,[role=menu],[role=listbox],[role=dialog])";
      assert(await visible(popup), name + " did not open");
      await press("Escape");
      assert(!(await visible(popup)), name + " did not close");
      break;
    }
    case "focus trigger": {
      const trigger = name === "tooltip" ? "tooltip" : "hover-card";
      await focus("[data-slot=" + trigger + "-trigger]");
      const layer = "[data-slot=" + trigger + "-content]";
      for (let i = 0; i < 20 && !(await visible(layer)); i++) await Bun.sleep(50);
      assert(await visible(layer));
      await settle(page);
      await press("Escape");
      for (let i = 0; i < 20 && (await visible(layer)); i++) await Bun.sleep(25);
      assert(!(await visible(layer)));
      break;
    }
    case "toggle sidebar": {
      const button = "button[aria-label^=Toggle]:is([aria-expanded],[aria-pressed])";
      const state = async () => (await attr(button, "aria-expanded")) ?? (await attr(button, "aria-pressed"));
      const start = await state();
      assert(start === "true" || start === "false");
      await click(button);
      assert.equal(await state(), String(start === "false"));
      await click(button);
      assert.equal(await state(), start);
      break;
    }
    case "validate email": {
      const input = "input[type=email]";
      await type(input, "invalid");
      assert(await visible(input + ":invalid"));
      await page.cdp("Input.insertText", { text: "@example.com" });
      assert(await visible(input + ":valid"));
      break;
    }
    case "enter text": {
      const before = await text();
      await type(name === "textarea" ? "textarea" : "input", name === "input-otp" ? "1" : "zztest");
      if (name === "catalog" || name === "data-table") assert.notEqual(await text(), before);
      break;
    }
    case "send message": {
      await type(name === "message-scroller" ? "input" : "textarea", "bench message");
      await press("Enter");
      assert((await text()).includes("bench message"));
      break;
    }
    case "change option": {
      const index = () => evaluate(page, () => document.querySelector<HTMLSelectElement>("#stage select")!.selectedIndex);
      const old = await index();
      await focus("select");
      await press(old ? "ArrowUp" : "ArrowDown");
      assert.notEqual(await index(), old);
      if (name === "direction") assert((await text()).includes("left to right"));
      if (name === "ai-model-selector") assert((await text()).includes(await evaluate(page, () => document.querySelector<HTMLSelectElement>("#stage select")!.value)));
      break;
    }
    case "choose month": {
      const caption = () => attr("[data-slot=calendar-caption]", "aria-label");
      const initial = await caption();
      await click("[aria-label^='Go to the Next']");
      assert.notEqual(await caption(), initial);
      await click("[aria-label^='Go to the Previous']");
      assert.equal(await caption(), initial);
      break;
    }
    case "toggle choice": {
      const input = name === "label" ? "input" : "input[type=radio]:not(:checked)";
      await evaluate(
        page,
        async (selector) => {
          const el = document.querySelector<HTMLInputElement>(selector)!;
          if (el.checked) throw Error("Choice already selected");
          el.labels![0]!.click();
          await Promise.resolve();
          if (!el.checked) throw Error("Label did not select its control");
        },
        target(input),
      );
      await settle(page);
      break;
    }
    case "copy code": {
      await evaluate(page, () => {
        Object.defineProperty(navigator, "clipboard", {
          value: {
            writeText: async (value: string) => {
              document.body.dataset["copied"] = value;
            },
          },
        });
      });
      await click("[data-slot=code-block-copy-button]");
      const copied = await evaluate(page, () => document.body.dataset["copied"]);
      assert(copied?.includes(name === "docs-controls" ? "<Button>" : "greeting"));
      break;
    }
    case "show notification":
      await click("button");
      assert((await text()).includes("Your changes were saved."));
      break;
    case "scroll content": {
      const selector = name === "scroll-area" ? "[data-slot=scroll-area]" : "ul";
      await focus(selector);
      await press("End");
      for (let i = 0; i < 10 && !(await evaluate(page, () => document.activeElement!.scrollTop > 0)); i++) await settle(page);
      assert(await evaluate(page, () => document.activeElement!.scrollTop > 0));
      break;
    }
    case "keyboard resize": {
      const handle = "[data-slot=resizable-handle]";
      const before = Number(await attr(handle, "aria-valuenow"));
      await focus(handle);
      await press("ArrowRight");
      assert(Number(await attr(handle, "aria-valuenow")) > before);
      break;
    }
    case "switch view":
      await click("[role=tab]:nth-child(2)");
      assert.equal(await attr("[role=tab]:nth-child(2)", "aria-selected"), "true");
      assert((await text()).includes("page.tsx"));
      break;
    case "switch theme": {
      const dark = () => evaluate(page, () => document.documentElement.classList.contains("dark"));
      const initial = await dark();
      await click("button");
      assert.equal(await dark(), !initial);
      await click("button");
      assert.equal(await dark(), initial);
      break;
    }
    case "cancel upload":
      await click("[aria-label='Cancel upload']");
      assert(!(await visible("[aria-label='Cancel upload']")));
      break;
    case "send suggestion":
      await click("[data-slot=suggestion]");
      assert((await text()).includes("theme toggle"));
      break;
    case "mark helpful":
      await click("button");
      assert.equal(await attr("button", "aria-pressed"), "true");
      break;
    case "restore draft":
      await click("button");
      assert((await text()).includes("Restored the first draft"));
      break;
    case "approve request":
      await click("button:last-child");
      assert.equal(await evaluate(page, () => document.querySelector("#stage [role=status]")!.textContent), "approved");
      break;
    case "keyboard activation":
    case "keyboard navigation": {
      const selector = action === "keyboard navigation" ? "a[href]" : "button:not(:disabled)";
      await focus(selector);
      await evaluate(page, () =>
        document.activeElement!.addEventListener(
          "click",
          (e) => {
            e.preventDefault();
            document.body.dataset["activated"] = "yes";
          },
          { once: true },
        ),
      );
      await press("Enter");
      assert.equal(await evaluate(page, () => document.body.dataset["activated"]), "yes");
      break;
    }
    case "select text": {
      const samples: Record<string, string> = {
        badge: "Secondary",
        table: "Invoice",
        typography: "A field guide to type",
        marker: "Thinking",
        bubble: "chat bubbles",
        message: "Deploying to prod",
        "icon-preview-grid": "Settings",
      };
      const selected = await evaluate(page, () => {
        const selection = getSelection()!;
        selection.selectAllChildren(document.querySelector("#stage article")!);
        const value = selection.toString();
        selection.removeAllRanges();
        return value;
      });
      if (name === "kbd") {
        // The keycaps are intentionally non-selectable. Only the separator is plain text.
        const keys = await evaluate(page, () => [...document.querySelectorAll("#stage kbd[data-slot=kbd]")].map((key) => key.textContent));
        assert.deepEqual(keys.slice(-2), ["Ctrl", "B"]);
        assert.equal(selected.trim(), "+");
      } else {
        assert(selected.includes(samples[name]!), "Selection missing " + samples[name] + " in " + selected);
      }
      break;
    }
    case "change color scheme": {
      const colors = () =>
        evaluate(page, () =>
          [...document.querySelectorAll("#stage article *")].map((el) => {
            const style = getComputedStyle(el);
            return [style.color, style.backgroundColor, style.borderColor].join();
          }),
        );
      const before = await colors();
      await evaluate(page, () => document.documentElement.classList.toggle("dark"));
      assert.notDeepEqual(await colors(), before);
      await evaluate(page, () => document.documentElement.classList.toggle("dark"));
      break;
    }
    case "resize preview": {
      const selector = name === "aspect-ratio" ? "[data-slot=aspect-ratio]" : "svg";
      const size = () =>
        evaluate(
          page,
          (selector) => {
            const r = document.querySelector(selector)!.getBoundingClientRect();
            return [r.width, r.height] as const;
          },
          target(selector),
        );
      const [w, h] = await size();
      assert(w > 0 && h > 0);
      await evaluate(page, () => (document.querySelector<HTMLElement>("#stage article")!.style.width = "160px"));
      await settle(page);
      const [width, height] = await size();
      assert(width > 0 && width <= 160 && height > 0 && width <= w);
      await evaluate(page, () => document.querySelector<HTMLElement>("#stage article")!.style.removeProperty("width"));
      break;
    }
  }
}
