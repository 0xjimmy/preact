import { hydrate, render } from "preact";
import { Search } from "./search";

const root = document.getElementById("search");
if (root?.hasAttribute("data-client-only")) render(<Search />, root);
else if (root) hydrate(<Search />, root);
