import { useSignal } from "@preact/signals";

export default function Counter({ id, initial }: { id: string; initial: number }) {
  const count = useSignal(initial);
  return (
    <p>
      <button type="button" aria-controls={id} onClick={() => count.value++}>
        Add one
      </button>{" "}
      <output id={id}>{count}</output>
    </p>
  );
}
