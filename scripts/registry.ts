import { sources } from "../add";
import registry from "../ui/registry.json";

for (const { name } of registry) {
  const files = sources([name]);
  const archive = new Bun.Archive(files, { compress: "gzip" });
  const path = `${import.meta.dir}/../showcase/public/r/${name}`;
  await Bun.write(path + ".tar.gz", await archive.bytes());
  await Bun.write(path + ".json", JSON.stringify(files));
}
console.log(`Prepared ${registry.length} source downloads.`);
