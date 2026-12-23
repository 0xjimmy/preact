import { distribution } from "./config";

export const createProject = `curl -fsSL ${distribution.rawBase}/scripts/create.ts | bun - my-app
cd my-app
bun install
bun dev`;

export const bootstrapUi = `curl -fsSL ${distribution.rawBase}/scripts/ui.ts -o scripts/ui.ts`;
export const addUiCommand = (slug: string) => `bun run add ${slug}`;
