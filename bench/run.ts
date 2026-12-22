import assert from "node:assert/strict";
import { flags } from "./browser";

assert(!(flags.save && flags.compare), "Choose --save or --compare");
if (flags.visual || flags.page) {
  assert(
    !flags.axe && !(flags.visual && (flags.page || flags.save || flags.compare)),
    "Run visual, page and axe checks separately",
  );
  await Bun.$`bun run build`;
  if (flags.page) await import("./page");
  else await import("./catalog");
} else {
  await import("./interactions");
}
