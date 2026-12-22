export function Article() {
  return (
    <main>
      <h1>Workspace</h1>
      <picture>
        <source media="(max-width: 30rem)" srcSet="/demo-images/1497366811353-6870744d04b2.jpg" />
        <img src="/demo-images/1497366754035-f200968a6e72.jpg" alt="Office interior" width={320} height={214} style={{ maxWidth: "100%", height: "auto" }} decoding="async" />
      </picture>
      <details>
        <summary>How does this work?</summary>
        <p>The browser selects an image for the current viewport and opens this section without any script.</p>
      </details>
    </main>
  );
}
