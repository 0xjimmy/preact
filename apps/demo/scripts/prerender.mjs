import { prerenderRoutes } from "../dist-ssr/prerender.js";

const outDir = new URL("../dist/", import.meta.url).pathname;
const routes = await prerenderRoutes(outDir);
console.log(`Prerendered ${routes.length} routes.`);
