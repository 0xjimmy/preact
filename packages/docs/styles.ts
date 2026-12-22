import { $ } from "bun";

export async function compileStyles(output: string) {
  await $`bunx --no-install @tailwindcss/cli -i ./src/index.css -o ${output} --minify`.cwd(import.meta.dir);
}
