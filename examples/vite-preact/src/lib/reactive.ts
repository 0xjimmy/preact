import { Signal, type ReadonlySignal } from "@preact/signals";

/** A value that can be passed directly or as a signal. */
export type Reactive<T> = T | ReadonlySignal<T>;

/** Read a plain value or a signal. Reading a signal during render subscribes the component. */
export function read<T>(value: Reactive<T>): T {
  return (value instanceof Signal ? value.value : value) as T;
}

/** Write a next value when the target is a writable signal. */
export function write<T>(value: Reactive<T>, next: T): void {
  if (value instanceof Signal) (value as Signal<T>).value = next;
}

/** A signal that can also be set from outside, used for uncontrolled component state. */
export type Setter<T> = (next: T | ((current: T) => T)) => void;

/** Turn a signal into a stable setter. */
export function setter<T>(target: Signal<T>): Setter<T> {
  return (next) => {
    target.value = typeof next === "function" ? (next as (current: T) => T)(target.value) : next;
  };
}
