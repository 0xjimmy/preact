import { ai, components } from "../../.generated/navigation.json";
import type { Link } from "./navigation";

// Share labels and links without pulling preview code into the guides.
export const componentLinks: Link[] = components.map(({ title, slug }) => [title, "/components/" + slug]);
export const aiLinks: Link[] = ai.map(({ title, slug }) => [title, "/components/ai-elements/" + slug]);
