import { expect, test } from "bun:test";
import { signal } from "@preact/signals";
import { render } from "preact-render-to-string";
import { island, IslandClicks } from "@0xjimmy/preact/server";
import { hydrateIslands, prefetchLinks } from "@0xjimmy/preact/client";

function Field({ id, text }: { id: string; text: string }) {
  return (
    <label for={id}>
      {text}
      <input id={id} />
    </label>
  );
}
const Entry = island("field", Field);

test("early click handling is opt-in and accepts the document nonce", () => {
  const script = render(<IslandClicks nonce="example" />);
  expect(script).toStartWith('<script nonce="example">');
  expect(script).toContain("DOMContentLoaded");
  expect(script).not.toContain("src=");
});

test("island snapshots escape attributes, retain stable IDs, and keep props typed", () => {
  const text = '"></div><script>alert("x")</script>&';
  const page = (
    <>
      <Entry props={{ id: "one", text }} />
      <Entry props={{ id: "two", text }} when={{ media: "(min-width: 20em)" }} />
    </>
  );
  const html = render(page);
  expect(render(page)).toBe(html);
  expect(html).not.toContain("<script>");
  expect(html).toContain('for="one"');
  expect(html).toContain('id="two"');
  expect(html).toContain('data-when="load"');
  expect(html).toContain('data-media="(min-width: 20em)"');
  // @ts-expect-error text must be a string
  void (<Entry props={{ id: "test", text: 0 }} />);
  // @ts-expect-error unknown activation mode
  void (<Entry props={{ id: "test", text }} when="soon" />);
});

test("JSON checks run before serialization and before rendering", () => {
  const Item = island("item", (_props: { data: unknown }) => <p>loaded</p>);
  const cycle: object[] = [];
  cycle.push(cycle);
  let called = false;
  for (const data of [
    cycle,
    () => 0,
    NaN,
    Infinity,
    new Date(),
    new Map(),
    new Request("https://example.com"),
    signal(1),
    Symbol(),
    undefined,
    1n,
    Array(1),
    {
      toJSON() {
        called = true;
      },
    },
    {
      get item() {
        called = true;
        return 0;
      },
    },
  ]) {
    expect(() => render(<Item props={{ data: data as never }} />)).toThrow(TypeError);
  }
  expect(called).toBe(false);
  const row = { numbers: [1, 2, null] };
  expect(render(<Item props={{ data: [row, row] as never }} />)).toContain("<p>loaded</p>");
});

test("browser-only view is never called during server rendering", () => {
  const Browser = island("browser", () => {
    throw new Error("browser only");
  });
  const html = render(<Browser clientOnly props={{}} fallback={<p>wait</p>} />);
  expect(html).toContain("data-client-only");
  expect(html).toContain("<p>wait</p>");
});

function fakeRoot(mode: string, name = "field") {
  return Object.assign(new EventTarget(), {
    dataset: { island: name, when: mode },
    isConnected: true,
    ownerDocument: { activeElement: null },
    contains: () => false,
  }) as unknown as HTMLElement;
}

test("manual roots share a module, deduplicate activations and cancel before attachment", async () => {
  const one = fakeRoot("manual");
  const two = fakeRoot("manual");
  let imports = 0;
  const roots = { querySelectorAll: () => [one, two] } as unknown as ParentNode;
  const client = hydrateIslands(
    {
      field: async () => {
        imports++;
        return { default: Field };
      },
    },
    roots,
  );
  expect(imports).toBe(0);
  const first = client.activate(one);
  expect(client.activate(one)).toBe(first);
  const second = client.activate(two);
  await Promise.resolve();
  client.dispose();
  expect(await first).toBe(false);
  expect(await second).toBe(false);
  expect(imports).toBe(1);
  expect(await client.activate(two)).toBe(false);
});

test("intent starts a load, reports failure once, and excludes inherited registry keys", async () => {
  for (const [mode, event] of [
    ["hover", "pointerover"],
    ["focus", "focusin"],
    ["interaction", "keydown"],
  ] as const) {
    const root = fakeRoot(mode);
    const inherited = fakeRoot("manual", "toString");
    let imports = 0;
    let errors = 0;
    root.addEventListener("islanderror", () => errors++);
    const client = hydrateIslands(
      {
        field: async () => {
          imports++;
          throw Error("offline");
        },
      },
      { querySelectorAll: () => [root, inherited] } as unknown as ParentNode,
    );
    root.dispatchEvent(new Event(event));
    await Promise.resolve();
    expect(imports).toBe(1);
    expect(await client.activate(root)).toBe(false);
    expect(errors).toBe(1);
    expect(await client.activate(inherited)).toBe(false);
    expect(inherited.dataset["active"]).toBe("error");
    client.dispose();
  }
});

function stubPlatform(overrides: Record<string, unknown>) {
  const previous = Object.keys(overrides).map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)] as const);
  for (const [key, value] of Object.entries(overrides)) Object.defineProperty(globalThis, key, { configurable: true, value });
  return {
    [Symbol.dispose]() {
      for (const [key, descriptor] of previous) {
        if (descriptor) Object.defineProperty(globalThis, key, descriptor);
        else Reflect.deleteProperty(globalThis, key);
      }
    },
  };
}

test("idle and viewport observers stop on release, media runs on match", async () => {
  const media = Object.assign(new EventTarget(), { matches: false });
  let cancelled = 0;
  let disconnected = 0;
  const platform = stubPlatform({
    window: { requestIdleCallback: true, IntersectionObserver: true },
    requestIdleCallback: () => 123,
    cancelIdleCallback: (id: number) => {
      cancelled = id;
    },
    IntersectionObserver: class {
      observe() {}
      disconnect() {
        disconnected++;
      }
    },
    matchMedia: () => media,
  });
  try {
    const roots = ["idle", "visible", "media"].map((mode) => fakeRoot(mode));
    let imports = 0;
    const client = hydrateIslands(
      {
        field: async () => {
          imports++;
          return { default: Field };
        },
      },
      { querySelectorAll: () => roots } as unknown as ParentNode,
    );
    await Promise.resolve();
    expect(imports).toBe(0);
    media.matches = true;
    media.dispatchEvent(new Event("change"));
    await Promise.resolve();
    expect(imports).toBe(1);
    client.dispose();
    expect(cancelled).toBe(123);
    expect(disconnected).toBe(1);
  } finally {
    platform[Symbol.dispose]();
  }
});

test("prefetch skips private, external, duplicate and reduced-data links, bounds work and aborts", async () => {
  const calls: string[] = [];
  const pending: { resolve: (response: Response) => void; signal: AbortSignal }[] = [];
  const links = ["/page#top", "/page", "/private", "https://elsewhere.example/", "/last", "/later"].map((path) => ({
    href: new URL(path, "https://example.com").href,
    dataset: { prefetch: "load" },
    matches: () => path === "/private",
    isConnected: true,
  }));
  let reduced = true;
  const platform = stubPlatform({
    location: new URL("https://example.com/"),
    document: Object.assign(new EventTarget(), { querySelector: () => null, querySelectorAll: () => links }),
    matchMedia: () => ({ matches: reduced }),
    fetch: (url: string, { signal }: { signal: AbortSignal }) =>
      new Promise<Response>((resolve) => {
        calls.push(url);
        pending.push({ resolve, signal });
      }),
  });
  try {
    prefetchLinks()();
    expect(calls).toHaveLength(0);
    reduced = false;
    const dispose = prefetchLinks({ concurrency: 1 });
    expect(calls).toEqual(["https://example.com/page"]);
    pending[0]!.resolve(new Response("done"));
    await new Promise((resolve) => setImmediate(resolve));
    expect(calls).toEqual(["https://example.com/page", "https://example.com/last"]);
    dispose();
    expect(pending[1]!.signal.aborted).toBe(true);
    pending[1]!.resolve(new Response("done"));
    await new Promise((resolve) => setImmediate(resolve));
    expect(calls).toHaveLength(2);
  } finally {
    platform[Symbol.dispose]();
  }
});

test("a new navigation cancels stale output, and a non-HTML result follows its URL", async () => {
  const document = Object.assign(new EventTarget(), { querySelector: () => null, querySelectorAll: () => [] });
  const pending: { signal: AbortSignal; resolve: (response: Response) => void }[] = [];
  const fallback: string[] = [];
  class Anchor {
    constructor(readonly href: string) {}
    closest() {
      return this;
    }
    matches() {
      return false;
    }
    hasAttribute(name: string) {
      return name === "data-navigate";
    }
  }
  const platform = stubPlatform({
    document,
    window: new EventTarget(),
    Element: Anchor,
    HTMLAnchorElement: Anchor,
    history: { state: null },
    location: Object.assign(new URL("https://example.com/"), { assign: (url: URL) => fallback.push(url.href) }),
    matchMedia: () => ({ matches: false }),
    fetch: (_url: URL, { signal }: { signal: AbortSignal }) => new Promise<Response>((resolve) => pending.push({ resolve, signal })),
  });
  try {
    const stop = prefetchLinks({ target: "main" });
    function click(path: string, ctrlKey = false) {
      const link = new Anchor("https://example.com/" + path);
      const event = Object.assign(new Event("click", { cancelable: true }), { button: 0, ctrlKey });
      Object.defineProperty(event, "target", { get: () => link });
      document.dispatchEvent(event);
      return event.defaultPrevented;
    }
    expect(click("native", true)).toBe(false);
    expect(click("first")).toBe(true);
    expect(click("second")).toBe(true);
    expect(pending).toHaveLength(2);
    expect(pending[0]!.signal.aborted).toBe(true);
    for (const request of pending) request.resolve(new Response("file"));
    await Promise.resolve();
    expect(fallback).toEqual(["https://example.com/second"]);
    stop();
    expect(click("third")).toBe(false);
  } finally {
    platform[Symbol.dispose]();
  }
});
