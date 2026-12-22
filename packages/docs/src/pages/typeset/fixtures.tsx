import type { JSX } from "preact";
import { Bubble, BubbleContent } from "@0xjimmy/preact-ui-components";
import type { TypesetSettings } from "./model";

// These fixtures exercise Typeset on rendered article HTML, not styled UI controls.
function DocsFixture() {
  return (
    <>
      <h1>Building a Streaming Chatbot</h1>
      <p>A chat interface can show an answer as text arrives. Start with local text chunks to test the conversation, input, and status controls before you connect a data source. Use a <code>signal</code> to store the generated text.</p>
      <p>The interface has three parts:</p>
      <ul>
        <li><strong>Message streaming:</strong> Append chunks to the last answer and show each change as it arrives.</li>
        <li><strong>Managed state:</strong> Store the messages, draft, request status, and last error separately.</li>
        <li><strong>Independent controls:</strong> Use the same prompt, transcript, and retry controls with local test data.</li>
      </ul>
      <p>In this guide, render message state with Preact Signals. See <a href="/docs/components">the component catalog</a> for the display components.</p>
      <h2>Example</h2>
      <p>The same signal holds the text that the reader can see:</p>
      <ol>
        <li>Clear the text when the response starts.</li>
        <li>Append each local chunk as it arrives.</li>
        <li>Set the status to ready when the answer ends.</li>
      </ol>
      <pre><code>{`import { useSignal } from "@preact/signals";

function ChatPreview() {
  const message = useSignal("Waiting for a response.");

  return (
    <>
      <p aria-live="polite">{message}</p>
      <button type="button" onClick={() => {
        message.value = "This response came from a local fixture.";
      }}>Send a test prompt</button>
    </>
  );
}`}</code></pre>
      <p>For longer conversations, keep a stable ID for each message. Store stream status separately from the text.</p>
      <h2>Customized UI</h2>
      <p>Show a status when a response starts. Use a stop control if the user can cancel the response.</p>
      <h3>Status</h3>
      <table>
        <thead><tr><th>State</th><th>What the reader sees</th></tr></thead>
        <tbody>
          <tr><td><code>ready</code></td><td>The prompt accepts input.</td></tr>
          <tr><td><code>streaming</code></td><td>The answer grows in place.</td></tr>
          <tr><td><code>error</code></td><td>The interface offers a retry.</td></tr>
        </tbody>
      </table>
      <h3>Error state</h3>
      <p>If a stream fails, keep the partial answer visible. Show a short error message and let the user try again.</p>
      <h3>Cancellation and regeneration</h3>
      <p>Stop the current stream when the user cancels. Retry with the same prompt only when the user asks.</p>
      <pre><code>{`const controller = new AbortController();
const stop = () => controller.abort();`}</code></pre>
      <h3>Render each answer</h3>
      <p>Apply Typeset to the answer text. Keep controls outside the Typeset container so their own styles apply.</p>
      <h2>API reference</h2>
      <h3>Message state</h3>
      <table>
        <thead><tr><th>Field</th><th>Type</th><th>Purpose</th></tr></thead>
        <tbody>
          <tr><td><code>message</code></td><td>string</td><td>Text in the current answer.</td></tr>
          <tr><td><code>status</code></td><td>string</td><td>Current point in the request.</td></tr>
          <tr><td><code>error</code></td><td>Error | null</td><td>Failure from the last attempt.</td></tr>
        </tbody>
      </table>
      <h2>Event callbacks</h2>
      <ul>
        <li><code>onChunk</code> appends new text to the answer.</li>
        <li><code>onFinish</code> marks the answer as complete.</li>
        <li><code>onError</code> lets the user retry.</li>
      </ul>
    </>
  );
}

function ChatFixture() {
  return (
    <>
      <Bubble variant="muted" align="end" class="ms-auto mb-10 max-w-[65%]!" data-not-typeset>
        <BubbleContent class="text-[15px] md:text-[15px]">My Vite dev server takes forever to start. How do I figure out what’s actually slow?</BubbleContent>
      </Bubble>
      <p>Separate the startup time from the first page load. They measure different work.</p>
      <h3>1. Get a baseline</h3>
      <p>Start Vite and record the time in its ready message.</p>
      <pre><code>pnpm vite --debug</code></pre>
      <ul>
        <li><strong>Startup time:</strong> Everything before the server reports that it is ready.</li>
        <li><strong>First load:</strong> Time to transform and serve the first route.</li>
      </ul>
      <h3>2. Check the usual suspects</h3>
      <table>
        <thead><tr><th>Symptom</th><th>Check</th></tr></thead>
        <tbody>
          <tr><td>Slow before Ready</td><td>Configuration and plugin initialization.</td></tr>
          <tr><td>Slow first visit</td><td>Module transforms and large imports.</td></tr>
          <tr><td>Slow after edits</td><td>Files added to the watch list.</td></tr>
        </tbody>
      </table>
      <h3>3. Measure, don’t guess</h3>
      <p>Record a second run with one suspected plugin disabled. Keep the same route and browser cache settings.</p>
    </>
  );
}

function ArticleFixture() {
  return (
    <>
      <h1>A Morning at the Letterpress Museum</h1>
      <p>The presses filled the room with the regular sound of rollers and paper. The air smelled of ink and machine oil.</p>
      <p>I went to see how an old press arranges type. I left with a better idea of what a text layout asks of its reader.</p>
      <figure>
        <img class="grayscale dark:brightness-50" src="https://images.unsplash.com/photo-1629968417841-d87296c4205b?q=80&w=1200&h=675&fit=crop" alt="A worn, textured surface" width="1200" height="675" />
        <figcaption>Ink before it becomes language.</figcaption>
      </figure>
      <h2>The composing room</h2>
      <p>Type lives in shallow drawers. The largest compartments hold the letters that the compositor uses most often.</p>
      <blockquote><p>On a press, a little more space means selecting a different piece of metal.</p></blockquote>
      <p>The lead strips that separate the lines give us the term <em>leading</em>.</p>
      <h2>What the metal knows</h2>
      <ul>
        <li>Every space has a width.</li>
        <li>Type weight can show hierarchy without a change in size.</li>
        <li>A printer checks the arrangement before the first page goes to press.</li>
      </ul>
      <hr />
      <h2>Field notes</h2>
      <ol>
        <li>Choose the type size before you set the line width.</li>
        <li>Read a full paragraph before you change the leading.</li>
        <li>Print one page and check the space between blocks.</li>
      </ol>
      <p>The same rules made more sense when I could hold the spaces in my hand.</p>
    </>
  );
}

function ChangelogFixture() {
  return (
    <>
      <h1>Changelog</h1>
      <h2>v2.4.0</h2>
      <p><em>June 18, 2026</em></p>
      <ul>
        <li><strong>Added.</strong> Batch updates notify listeners after the last write.</li>
        <li><strong>Changed.</strong> The inspector displays a label for each store.</li>
        <li><strong>Changed.</strong> Selectors keep their last result for each subscriber.</li>
        <li><strong>Fixed.</strong> A new subscriber no longer misses the next update.</li>
        <li><strong>Fixed.</strong> The first read uses the same equality check as later reads.</li>
      </ul>
      <h3>Breaking changes</h3>
      <pre><code>{`- store.update((state) => ({ count: state.count + 1 }));
+ store.set((state) => ({ count: state.count + 1 }));`}</code></pre>
      <h2>v2.3.1</h2>
      <p><em>May 30, 2026</em></p>
      <p>Writes in the same batch now notify listeners in order.</p>
      <h2>v2.3.0</h2>
      <p><em>May 12, 2026</em></p>
      <p>The inspector can filter events by store name.</p>
    </>
  );
}

function NotesFixture() {
  return (
    <>
      <h1>Platform sync: week 27</h1>
      <p><em>July 3, 2026 · 25 min</em></p>
      <h2>Decisions</h2>
      <ul>
        <li>Release the preview endpoint to the test group first.</li>
        <li>Use cursor pagination for the activity feed.</li>
        <li>Postpone the queue migration until the new metrics are ready.</li>
      </ul>
      <h2>Action items</h2>
      <ul class="contains-task-list">
        <li class="task-list-item"><label><input type="checkbox" checked disabled /> Mia: add the release flag.</label></li>
        <li class="task-list-item"><label><input type="checkbox" disabled /> Devon: add the latency threshold to the dashboard.</label></li>
        <li class="task-list-item"><label><input type="checkbox" disabled /> Sam: document cursor encoding.</label></li>
        <li class="task-list-item"><label><input type="checkbox" disabled /> Priya: review the three old runbook pages.</label></li>
      </ul>
      <h2>Discussion</h2>
      <ul>
        <li>Review how the preview retries a lost connection.
          <ul><li>Show retry status without removing the answer.</li></ul>
        </li>
        <li>Assign an owner to each alert.</li>
      </ul>
      <blockquote><p>Check who can act on an alert before you add it.</p></blockquote>
    </>
  );
}

export const typesetFixtures = {
  docs: DocsFixture,
  chat: ChatFixture,
  article: ArticleFixture,
  changelog: ChangelogFixture,
  notes: NotesFixture,
} satisfies Record<TypesetSettings["item"], () => JSX.Element>;
