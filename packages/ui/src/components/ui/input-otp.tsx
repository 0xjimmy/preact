import { useSignal, type ReadonlySignal } from "@preact/signals";
import { createContext, type ComponentChildren, type JSX } from "preact";
import { useContext, useRef } from "preact/hooks";
import { Minus } from "../../lib/icons";
import { cn } from "../../lib/utils";

type Selection = { start: number; end: number };
type OtpContext = {
  value: string;
  focused: ReadonlySignal<boolean>;
  selection: ReadonlySignal<Selection>;
  maxLength: number;
};
const Context = createContext<OtpContext | null>(null);

export type InputOTPProps = Omit<
  JSX.IntrinsicElements["input"],
  "value" | "defaultValue" | "onChange" | "type" | "children" | "maxLength" | "pattern" | "inputMode"
> & {
  maxLength?: number;
  pattern?: string;
  inputMode?: "none" | "text" | "tel" | "url" | "email" | "numeric" | "decimal" | "search";
  value?: string | ReadonlySignal<string>;
  defaultValue?: string;
  containerClassName?: string;
  children?: ComponentChildren;
  onChange?: (value: string) => void;
  onComplete?: (value: string) => void;
  pasteTransformer?: (value: string) => string;
};

function characterFilter(pattern: string | undefined, inputMode: string | undefined) {
  if (pattern === undefined) return inputMode === "numeric" ? /^[0-9]$/ : undefined;
  try {
    return new RegExp(`^(?:${pattern})$`, "u");
  } catch {
    return undefined;
  }
}

export function InputOTP({
  class: classAttribute,
  className,
  containerClassName,
  children,
  maxLength = 6,
  value,
  defaultValue = "",
  onChange,
  onComplete,
  pasteTransformer,
  autoComplete = "one-time-code",
  inputMode = "numeric",
  pattern,
  disabled,
  onInput,
  onFocus,
  onBlur,
  onSelect,
  onKeyUp,
  onPaste,
  "aria-invalid": invalid,
  ...inputProps
}: InputOTPProps) {
  const length = Math.max(1, maxLength);
  const filter = characterFilter(pattern, inputMode);
  const normalize = (text: string) =>
    Array.from(text)
      .filter((char) => filter?.test(char) ?? true)
      .slice(0, length)
      .join("");
  const native = useRef<HTMLInputElement>(null);
  const internal = useSignal(defaultValue);
  const current = normalize(typeof value === "string" ? value : (value?.value ?? internal.value));
  const focused = useSignal(false);
  const selection = useSignal<Selection>({ start: 0, end: 0 });

  function updateSelection(control: HTMLInputElement) {
    const start = control.selectionStart ?? control.value.length;
    const end = control.selectionEnd ?? start;
    if (start !== selection.peek().start || end !== selection.peek().end) selection.value = { start, end };
  }

  function update(control: HTMLInputElement, original: string, caret: number) {
    const next = normalize(original);
    if (control.value !== next) control.value = next;
    const offset = normalize(original.slice(0, caret)).length;
    control.setSelectionRange(offset, offset);
    updateSelection(control);
    if (next === current) return;
    if (value === undefined) internal.value = next;
    onChange?.(next);
    if (next.length === length && control.validity.valid) onComplete?.(next);
  }

  return (
    <Context.Provider value={{ value: current, focused, selection, maxLength: length }}>
      <div
        data-slot="input-otp"
        data-invalid={invalid === true || invalid === "true" ? "" : undefined}
        class={cn(
          "group/otp relative isolate inline-flex max-w-full items-center gap-2",
          disabled && "cursor-not-allowed opacity-50",
          containerClassName,
        )}
        onClick={(event) => {
          if (
            disabled ||
            native.current === null ||
            !(event.target instanceof Element) ||
            event.target === native.current
          )
            return;
          const slot = event.target.closest<HTMLElement>("[data-otp-index]");
          native.current.focus();
          if (slot === null) return;
          const index = Math.min(Number(slot.dataset["otpIndex"]), current.length);
          const end = Math.min(index + 1, current.length);
          native.current.setSelectionRange(index, end);
          updateSelection(native.current);
        }}
      >
        <input
          {...inputProps}
          ref={native}
          type="text"
          data-slot="input-otp-input"
          class={cn("absolute inset-0 size-full cursor-text opacity-0 pointer-events-none", classAttribute, className)}
          inputMode={inputMode}
          autoComplete={autoComplete}
          spellcheck={false}
          maxLength={length}
          value={current}
          pattern={pattern}
          disabled={disabled}
          aria-invalid={invalid}
          onFocus={(event) => {
            focused.value = true;
            updateSelection(event.currentTarget);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            focused.value = false;
            onBlur?.(event);
          }}
          onInput={(event) => {
            const control = event.currentTarget;
            update(control, control.value, control.selectionStart ?? control.value.length);
            onInput?.(event);
          }}
          onSelect={(event) => {
            updateSelection(event.currentTarget);
            onSelect?.(event);
          }}
          onKeyUp={(event) => {
            updateSelection(event.currentTarget);
            onKeyUp?.(event);
          }}
          onPaste={(event) => {
            onPaste?.(event);
            if (event.defaultPrevented || event.clipboardData === null) return;
            event.preventDefault();
            const control = event.currentTarget;
            const start = control.selectionStart ?? current.length;
            const end = control.selectionEnd ?? start;
            const pasted = event.clipboardData.getData("text");
            const insertion = normalize(pasteTransformer?.(pasted) ?? pasted);
            update(control, current.slice(0, start) + insertion + current.slice(end), start + insertion.length);
          }}
        />
        {children}
      </div>
    </Context.Provider>
  );
}

export function InputOTPGroup({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["div"]) {
  return (
    <div
      {...props}
      aria-hidden="true"
      data-slot="input-otp-group"
      class={cn("flex items-center", classAttribute, className)}
    />
  );
}

export function InputOTPSlot({
  index,
  class: classAttribute,
  className,
  ...props
}: JSX.IntrinsicElements["div"] & { index: number }) {
  const otp = useContext(Context);
  const selection = otp?.selection.value;
  const selected =
    selection !== undefined &&
    otp?.focused.value === true &&
    selection.start !== selection.end &&
    index >= selection.start &&
    index < selection.end;
  const caret =
    otp?.focused.value === true &&
    selection !== undefined &&
    selection.start === selection.end &&
    index === Math.min(selection.start, otp.maxLength - 1);
  const char = otp?.value[index];
  return (
    <div
      {...props}
      aria-hidden="true"
      data-slot="input-otp-slot"
      data-otp-index={index}
      data-active={selected || caret}
      class={cn(
        "relative flex size-8 items-center justify-center border border-input text-sm tabular-nums first:rounded-s-lg last:rounded-e-lg [&:not(:first-child)]:border-s-0 data-[active=true]:z-10 data-[active=true]:border-ring data-[active=true]:ring-[3px] data-[active=true]:ring-ring/50 group-data-invalid/otp:border-destructive group-data-invalid/otp:data-[active=true]:ring-destructive/20 aria-invalid:border-destructive dark:bg-input/30",
        classAttribute,
        className,
      )}
    >
      {char}
      {caret && !char && (
        <span class="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span class="h-4 w-px bg-foreground motion-safe:animate-pulse" />
        </span>
      )}
    </div>
  );
}

export function InputOTPSeparator({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["div"]) {
  return (
    <div
      {...props}
      aria-hidden="true"
      data-slot="input-otp-separator"
      class={cn("flex items-center text-muted-foreground", classAttribute, className)}
    >
      <Minus class="size-4" />
    </div>
  );
}
