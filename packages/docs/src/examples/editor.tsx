import { useSignal } from "@preact/signals";

export default function Editor({ initial }: { initial: string }) {
  const text = useSignal(initial);
  return (
    <>
      <label>
        Draft <input id="draft" value={text} onInput={(event) => (text.value = event.currentTarget.value)} />
      </label>
      <p>
        Current text <output id="echo">{text}</output>
      </p>
    </>
  );
}
