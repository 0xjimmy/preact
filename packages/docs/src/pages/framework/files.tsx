import { SourceFiles, type SourceFile } from "../../site/source-files";
import files from "../../../.generated/examples.json";
import handlers from "../../../.generated/handlers.json";

type Handler = keyof typeof handlers;
type File = keyof typeof files;
type Source = Handler | File;
type Sample = { route: Handler; tab: "Network" | "Signals" | "Source" | "Config"; mode: string; related: Source[]; signals?: true };
const topicFiles: Source[] = ["examples/search.tsx", "examples/search-client.tsx", "GET /api/search", "examples/search-api.ts", "GET /results"];
const articles: Sample = { route: "GET /articles/:slug", tab: "Network", signals: true, mode: "Prerender + navigation", related: ["src/counter.tsx", "examples/interactive.ts"] };
const cached: Sample = { route: "GET /cached/:item", tab: "Network", mode: "On-demand ISR", related: ["GET /data"] };

// The inspector follows these public paths. Never copy a form value or query string.
export const samples = {
  "": { route: "GET /", tab: "Signals", mode: "Prerender + island", related: ["src/counter.tsx", "src/client.ts", "POST /hello", "GET /live"] },
  "/live": { route: "GET /live", tab: "Network", mode: "Server rendering", related: ["POST /hello", "GET /"] },
  "/about": { route: "GET /about", tab: "Config", mode: "Static HTML", related: ["GET /live"] },
  "/article": { route: "GET /article", tab: "Source", mode: "Static HTML", related: ["examples/article.tsx"] },
  "/stream": { route: "GET /stream", tab: "Network", mode: "Ordered stream", related: [] },
  "/progressive": { route: "GET /progressive", tab: "Network", mode: "Progressive stream", related: ["examples/fragments.ts"] },
  "/deferred": { route: "GET /deferred", tab: "Network", mode: "Deferred fragments", related: ["GET /fragment/time", "GET /fragment/private", "examples/fragments.ts"] },
  "/search": { route: "GET /search", tab: "Signals", mode: "Full hydration", related: topicFiles },
  "/client": { route: "GET /client", tab: "Signals", mode: "Client rendering", related: topicFiles },
  "/results": { route: "GET /results", tab: "Network", mode: "Server rendering", related: ["examples/search-api.ts"] },
  "/islands": { route: "GET /islands", tab: "Signals", mode: "Prerender + islands", related: ["src/counter.tsx", "examples/editor.tsx", "examples/interactive.ts"] },
  "/articles/one": articles,
  "/articles/two": articles,
  "/cached/one": cached,
  "/cached/two": cached,
  "/data": { route: "GET /data", tab: "Network", mode: "Data cache", related: ["GET /cached/:item"] },
} satisfies Record<string, Sample>;

export type SamplePath = keyof typeof samples;

export function hasSignals(path: SamplePath) {
  const sample: Sample = samples[path];
  return sample.tab === "Signals" || sample.signals === true;
}

function read(source: Source): SourceFile {
  if (Object.hasOwn(files, source)) return { path: source, code: files[source as File].trimEnd() };
  const { file, start, end, line } = handlers[source as Handler];
  const text = files[file as File];
  const prefix = text.slice(text.lastIndexOf("\n", start) + 1, start);
  const code = text.slice(start, end);
  return { path: source, group: "Hono", label: file, code: prefix.trim() ? code : code.replaceAll("\n" + prefix, "\n"), line };
}

export function Files({ path, config }: { path: SamplePath; config: boolean }) {
  const { route, related } = samples[path];
  const handler = handlers[route];
  const file = handler.file as File;
  const settings: File[] =
    file === "src/app.tsx" ? ["build.ts", "cloudflare.config.ts", "dev.ts", "docs/src/server.tsx"] : ["docs/build.ts", "docs/cloudflare.config.ts", "docs/src/server.tsx"];
  const choices = config
    ? [...handler.settings.map(({ name, start, end, line }) => ({ path: name, label: file, code: files[file].slice(start, end), line })), ...settings.map(read)]
    : [route, ...related, file, "src/style.css" as const].map(read);
  return (
    <div class="min-w-0 p-3 sm:p-4">
      <SourceFiles files={choices} label={config ? "Configuration file" : "Source file"} />
    </div>
  );
}
