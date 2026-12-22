import { useSignal, type ReadonlySignal } from "@preact/signals";
import type { JSX } from "preact";
import { Clock } from "../../lib/icons";
import { isWritableSignal } from "../../lib/writable-signal";
import { buttonVariants } from "./button";
import { InputGroup, InputGroupInput } from "./input-group";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export type TimePickerProps = Pick<JSX.IntrinsicElements["input"],
  "id" | "name" | "required" | "disabled" | "aria-label" | "aria-labelledby" | "aria-describedby" | "aria-invalid"
> & {
  value?: string | ReadonlySignal<string>;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};

const digits = (n: number) => String(n).padStart(2, "0");

export function TimePicker({ value, defaultValue = "", onValueChange, ...input }: TimePickerProps) {
  const local = useSignal(defaultValue);
  const open = useSignal(false);
  const time = typeof value === "string" ? value : (value ?? local).value;
  const hour = Number(time.slice(0, 2));
  const minute = Number(time.slice(3, 5));

  function change(next: string) {
    if (next === time) return;
    if (value === undefined) local.value = next;
    else if (isWritableSignal(value)) value.value = next;
    onValueChange?.(next);
  }

  function column(label: string, count: number, selected: number, choose: (n: number) => void) {
    const format = (n: number) => count === 2 ? (n ? "PM" : "AM") : digits(count === 12 ? n + 1 : n);
    return <div role="listbox" ref={el => {
      if (el) requestAnimationFrame(() => {
        const height = el.firstElementChild?.clientHeight;
        if (height) el.scrollTop = selected * height;
      });
    }} aria-label={label}
      class="h-50 min-w-0 snap-y snap-mandatory overflow-y-auto overscroll-contain rounded-md py-20 [scrollbar-width:none]"
      onScrollEnd={({ currentTarget: el }) => {
        const row = el.firstElementChild?.clientHeight;
        if (!row) return;
        const index = Math.round(el.scrollTop / row);
        if (index === selected || index < 0 || index >= count) return;
        choose(index);
        // A controlled field can decline the requested time.
        if (value !== undefined && value.valueOf() === time) el.scrollTop = selected * row;
      }}
      onKeyDown={event => {
        const next = event.key === "Home" ? 0 : event.key === "End" ? count - 1
          : event.key === "ArrowUp" ? selected - 1 : event.key === "ArrowDown" ? selected + 1 : undefined;
        if (next === undefined) return;
        event.preventDefault();
        const index = (next + count) % count;
        event.currentTarget.querySelectorAll("button")[index]?.focus({ preventScroll: true });
        choose(index);
      }}>
      {Array.from({ length: count }, (_, i) => <button key={i} type="button" role="option"
        aria-selected={i === selected} tabIndex={i === selected ? 0 : -1}
        class="block h-10 w-full cursor-pointer touch-manipulation snap-center rounded-md text-sm tabular-nums outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring aria-selected:bg-primary aria-selected:text-primary-foreground aria-selected:hover:bg-primary/90 aria-selected:hover:text-primary-foreground"
        onClick={() => choose(i)}>{format(i)}</button>)}
    </div>;
  }

  return <InputGroup>
    <InputGroupInput {...input} type="time" class="tabular-nums [&::-webkit-calendar-picker-indicator]:hidden"
      value={time} onInput={event => {
        const field = event.currentTarget;
        change(field.value);
        if (value !== undefined && field.value !== value.valueOf()) field.value = value.valueOf();
      }} />
    <Popover open={open} class="me-1">
      <PopoverTrigger disabled={input.disabled} aria-label="Choose time" class={buttonVariants({ variant: "ghost", size: "icon-sm" })}>
        <Clock aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent align="end" aria-label="Choose time" class="grid w-56! grid-cols-3 gap-1 p-2!">
        {open.value && <>
          {column("Hours", 12, (hour + 11) % 12, n => change(digits((n + 1) % 12 + (hour >= 12 ? 12 : 0)) + ":" + digits(minute)))}
          {column("Minutes", 60, minute, n => change(digits(hour) + ":" + digits(n)))}
          {column("Period", 2, Number(hour >= 12), n => change(digits(hour % 12 + n * 12) + ":" + digits(minute)))}
        </>}
      </PopoverContent>
    </Popover>
  </InputGroup>;
}
