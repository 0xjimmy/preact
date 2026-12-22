import "../src/index.css";
import { render } from "preact";
import { StandaloneBlock } from "../src/pages/blocks";

const block = location.pathname.match(/^\/view\/new-york-v4\/([\w-]+)$/);
if (block) render(<StandaloneBlock id={block[1]!} />, document.getElementById("app")!);
else await import("./lab");
