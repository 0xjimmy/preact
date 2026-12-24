import registry from "../packages/ui/registry.json";
import { browser, evaluate, results, screenshot, selection, serve, viewport } from "./browser";

const dist = "packages/docs/dist/public";
const output = results + "/catalog" + (selection.length ? "/selected" : "");
const panel = 'div.p-6:has(+ [data-slot="code-block"])';
function preview(name: string) {
  if (/^(sidebar|login|signup|dashboard)-\d+$/.test(name)) return { route: "/view/new-york-v4/" + name, selector: "#app > main" };
  if (name.startsWith("chart-")) return { route: "/charts/" + name.slice(6), selector: "[data-chart-example]" };
  if (name === "theme") return { route: "/components/theming", selector: '[data-slot="site-header"] button[aria-label="Toggle light or dark theme"]' };
  if (name === "scroll-fade" || name === "shimmer") return { route: "/components/utils/" + name, selector: panel };
  if (name.startsWith("ai-")) return { route: "/components/ai-elements/" + name.slice(3), selector: panel };
  const slug = name === "sonner" ? "toast" : name === "styles" ? "theme-swatches" : name;
  return { route: "/components/" + slug, selector: panel };
}
const names = new Set(registry.map((item) => item.name));
const requested = selection.map((slug) => (names.has(slug) ? slug : "ai-" + slug));
for (const name of requested) {
  if (!names.has(name)) throw Error("Unknown catalog entry " + name);
}
const rows = [...names].filter((name) => !requested.length || requested.includes(name)).map((name) => ({ name, ...preview(name), pictures: [] as string[] }));
const variants = [390, 1024].flatMap((width) => ["light", "dark"].map((theme) => ({ width, theme })));
const issues: string[] = [];
const page = await browser();
const server = serve(dist);
try {
  for (const row of rows) {
    const { selector } = row;
    await viewport(page, 390);
    await page.navigate(new URL(row.route, server.url).href);
    const found = await evaluate(
      page,
      async (selector) => {
        const panel = document.querySelector(selector);
        if (!panel?.checkVisibility()) return false;
        if (!panel.closest('[data-slot="site-header"]')) document.querySelector<HTMLElement>('[data-slot="site-header"]')?.style.setProperty("visibility", "hidden");
        panel.scrollIntoView({ block: "center" });
        for (const img of panel.querySelectorAll("img")) {
          img.loading = "eager";
          await img.decode().catch(() => {});
        }
        return true;
      },
      selector,
    );
    if (!found) {
      issues.push(row.route + " missing preview");
      continue;
    }
    for (const { width, theme } of variants) {
      const name = row.name + "-" + width + "-" + theme;
      await viewport(page, width, theme);
      const file = output + "/" + name + ".png";
      await Bun.write(file, await screenshot(page, selector));
      const defects = await evaluate(
        page,
        (selector, theme) => {
          const root = document.documentElement;
          const el = document.querySelector(selector)!;
          const box = el.getBoundingClientRect();
          const problems = [];
          if (root.classList.contains("dark") !== (theme === "dark")) problems.push("wrong theme");
          if (root.scrollWidth > root.clientWidth + 1) problems.push("page overflow");
          if (
            el.scrollWidth > el.clientWidth + 1 ||
            [...el.children].some((child) => {
              const r = child.getBoundingClientRect();
              return r.width && (r.left < box.left - 1 || r.right > box.right + 1);
            })
          )
            problems.push("preview overflow");
          for (const img of el.querySelectorAll("img")) if (!img.naturalWidth) problems.push("missing image " + img.src);
          for (const frame of el.querySelectorAll("iframe")) if (!frame.contentDocument?.body?.childElementCount) problems.push("missing frame content");
          for (const layer of el.querySelectorAll("[popover]:not(:popover-open)")) {
            if (layer.checkVisibility({ opacityProperty: true })) problems.push("visible closed popover " + layer.getAttribute("data-slot"));
          }
          return problems;
        },
        selector,
        theme,
      );
      for (const defect of new Set(defects)) issues.push(name + " " + defect);
      row.pictures.push(file);
    }
  }
  await viewport(page, 1080);
  await page.navigate("about:blank");
  for (let i = 0; i < rows.length; i += 8) {
    const cards = [];
    for (const row of rows.slice(i, i + 8)) {
      cards.push("<header>" + Bun.escapeHTML(row.name + " · " + row.route) + "</header>");
      for (const path of row.pictures) cards.push('<img src="data:image/png;base64,' + (await Bun.file(path).bytes()).toBase64() + '">');
    }
    await evaluate(
      page,
      async (html) => {
        document.body.innerHTML = html;
        await Promise.all(Array.from(document.images, (img) => img.decode()));
      },
      "<style>body{margin:0;background:#ccc;display:grid;grid-template-columns:repeat(4,1fr)}header{grid-column:1/-1;padding:4px 8px;font:14px monospace}img{width:100%;height:144px;object-fit:contain;background:#aaa}</style>" +
        cards.join(""),
    );
    await Bun.write(output + "/sheet-" + String(i / 8 + 1).padStart(2, "0") + ".png", await screenshot(page, "body"));
  }
  await Bun.write(output + "/report.json", JSON.stringify({ variants, issues, rows }, null, 2) + "\n");
  console.log(rows.length, "entries reviewed in", output, issues);
  if (issues.length) process.exitCode = 1;
} finally {
  page.close();
  server.stop(true);
}
