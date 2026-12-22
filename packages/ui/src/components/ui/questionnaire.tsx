import { useSignal } from "@preact/signals";
import { createContext, type ComponentChildren, type JSX } from "preact";
import { useContext, useLayoutEffect, useRef } from "preact/hooks";
import { cn } from "../../lib/utils";
import { read, type Reactive } from "../../lib/reactive";
import { Button, type ButtonProps } from "./button";
import { Kbd } from "./kbd";

export type QuestionnaireShortcutMode = "letters" | "numbers";
export type QuestionnaireItemDefinition = {
  name: string;
  disabled?: Reactive<boolean>;
  required?: boolean;
  choices?: readonly { value: string; disabled?: boolean }[];
};
export type QuestionnaireProgressState = { current: number; total: number; first: boolean; last: boolean };
type Navigation = "previous" | "skip" | "next" | "submit";

type QuestionnaireContextValue = QuestionnaireProgressState & {
  active: string | undefined;
  errors: Readonly<Record<string, string>>;
  skipped: ReadonlySet<string>;
  shortcuts: QuestionnaireShortcutMode | undefined;
  items: ReadonlyMap<string, QuestionnaireItemDefinition>;
  navigate: (action: Navigation) => void;
};

type ItemContext = { name: string; multiple: boolean; invalid: boolean };
const QuestionnaireContext = createContext<QuestionnaireContextValue | null>(null);
const QuestionnaireItemContext = createContext<ItemContext | null>(null);

function useQuestionnaire() {
  const context = useContext(QuestionnaireContext);
  if (context === null) throw new Error("Render questionnaire parts inside Questionnaire.");
  return context;
}

function useItem() {
  const context = useContext(QuestionnaireItemContext);
  if (context === null) throw new Error("Render answer controls inside QuestionnaireItem.");
  return context;
}

export type QuestionnaireProps = JSX.IntrinsicElements["form"] & {
  items: readonly QuestionnaireItemDefinition[];
  item?: Reactive<string>;
  defaultItem?: string;
  shortcuts?: QuestionnaireShortcutMode;
  onItemChange?: (item: string) => void;
  validateItem?: (item: string, answers: FormData) => string | undefined;
};

function clearAnswers(fieldset: HTMLFieldSetElement) {
  for (const choice of fieldset.querySelectorAll<HTMLInputElement>("[data-choice-value]")) choice.checked = false;
  for (const field of fieldset.querySelectorAll<HTMLInputElement>("[data-slot=questionnaire-input]")) field.value = "";
}

export function Questionnaire({
  items,
  item,
  defaultItem,
  shortcuts,
  onItemChange,
  validateItem,
  onSubmit,
  onReset,
  onKeyDown,
  onChange,
  class: classAttribute,
  className,
  children,
  ...props
}: QuestionnaireProps) {
  const form = useRef<HTMLFormElement>(null);
  const localItem = useSignal(defaultItem);
  const errors = useSignal<Readonly<Record<string, string>>>({});
  const skipped = useSignal<ReadonlySet<string>>(new Set());
  const available = items.filter(({ disabled }) => disabled === undefined || !read(disabled));
  const requested = item === undefined ? localItem.value : read(item);
  const index = Math.max(
    0,
    available.findIndex(({ name }) => name === requested),
  );
  const active = available[index]?.name;
  const itemMap = new Map(items.map((entry) => [entry.name, entry]));
  const current = active === undefined ? 0 : index + 1;
  const total = available.length;
  const first = current <= 1;
  const last = current === total;

  useLayoutEffect(() => {
    const element = form.current;
    if (element === null) return;
    const omitEmpty = (event: FormDataEvent) => {
      const answerNames = new Set(
        [...element.querySelectorAll<HTMLInputElement>("[data-slot=questionnaire-input]")].map((input) => input.name),
      );
      for (const key of answerNames) {
        const entries = event.formData.getAll(key);
        if (!entries.some((entry) => typeof entry === "string" && entry.trim() === "")) continue;
        event.formData.delete(key);
        for (const entry of entries)
          if (typeof entry !== "string" || entry.trim() !== "") event.formData.append(key, entry);
      }
    };
    element.addEventListener("formdata", omitEmpty);
    return () => element.removeEventListener("formdata", omitEmpty);
  }, []);

  const activeFieldset = () =>
    form.current?.querySelector<HTMLFieldSetElement>("[data-slot=questionnaire-item]:not([hidden])");
  const changeItem = (name: string | undefined) => {
    if (name === undefined || name === active) return;
    if (item === undefined) localItem.value = name;
    onItemChange?.(name);
  };
  const validate = (name = active) => {
    const element = form.current;
    if (element === null || name === undefined) return false;
    const fieldset =
      name === active
        ? activeFieldset()
        : [...element.querySelectorAll<HTMLFieldSetElement>("[data-slot=questionnaire-item]")].find(
            (field) => field.name === name,
          );
    if (!fieldset) return false;
    const controls = [...fieldset.querySelectorAll<HTMLInputElement>("input:not(:disabled)")];
    const invalid = controls.find((control) => !control.validity.valid);
    const answers = new FormData(element);
    const required = itemMap.get(name)?.required || fieldset.hasAttribute("data-required");
    const blank = !answers.getAll(name).some((answer) => typeof answer !== "string" || answer.trim() !== "");
    const message =
      invalid?.validationMessage || (required && blank ? "Choose or enter an answer." : validateItem?.(name, answers));
    if ((errors.peek()[name] ?? "") !== (message ?? "")) errors.value = { ...errors.peek(), [name]: message ?? "" };
    if (!message) return true;
    if (name === active) (invalid ?? controls[0] ?? fieldset).focus();
    else changeItem(name);
    return false;
  };
  const navigate = (action: Navigation) => {
    const fieldset = activeFieldset();
    if (active === undefined) return;
    if (action === "previous") {
      changeItem(available[index - 1]?.name);
    } else if (action === "skip") {
      if (itemMap.get(active)?.required || fieldset?.hasAttribute("data-required")) return;
      if (fieldset) clearAnswers(fieldset);
      skipped.value = new Set([...skipped.peek(), active]);
      errors.value = { ...errors.peek(), [active]: "" };
      if (last) form.current?.requestSubmit();
      else changeItem(available[index + 1]?.name);
    } else if (action === "submit" || last) {
      form.current?.requestSubmit();
    } else if (validate()) {
      changeItem(available[index + 1]?.name);
    }
  };

  return (
    <QuestionnaireContext.Provider
      value={{
        current,
        total,
        first,
        last,
        active,
        errors: errors.value,
        skipped: skipped.value,
        shortcuts,
        items: itemMap,
        navigate,
      }}
    >
      <form
        {...props}
        ref={form}
        data-slot="questionnaire"
        noValidate
        class={cn("flex w-full min-w-0 flex-col gap-4", classAttribute, className)}
        onSubmit={(event) => {
          if (!validate()) {
            event.preventDefault();
            return;
          }
          if (!last) {
            event.preventDefault();
            changeItem(available[index + 1]?.name);
            return;
          }
          if (available.some(({ name }) => name !== active && !validate(name))) {
            event.preventDefault();
            return;
          }
          if (typeof onSubmit === "function") onSubmit(event);
        }}
        onReset={(event) => {
          if (typeof onReset === "function") onReset(event);
          if (event.defaultPrevented) return;
          errors.value = {};
          skipped.value = new Set();
          changeItem(defaultItem ?? available[0]?.name);
        }}
        onChange={(event) => {
          if (active !== undefined) {
            if (skipped.peek().has(active))
              skipped.value = new Set([...skipped.peek()].filter((name) => name !== active));
            if (errors.peek()[active]) errors.value = { ...errors.peek(), [active]: "" };
          }
          if (typeof onChange === "function") onChange(event);
        }}
        onKeyDown={(event) => {
          if (typeof onKeyDown === "function") onKeyDown(event);
          if (event.defaultPrevented || !shortcuts || event.ctrlKey || event.metaKey || event.altKey || event.repeat)
            return;
          const target = event.target;
          if (
            target instanceof HTMLElement &&
            (target.isContentEditable ||
              target.matches("textarea, select, input:not([type=radio]):not([type=checkbox])"))
          )
            return;
          const key = event.key.toLowerCase();
          const answer = [
            ...(activeFieldset()?.querySelectorAll<HTMLInputElement>("[aria-keyshortcuts]:not(:disabled)") ?? []),
          ].find((control) => control.getAttribute("aria-keyshortcuts") === key);
          if (!answer) return;
          event.preventDefault();
          answer.focus();
          answer.click();
        }}
      >
        {children}
      </form>
    </QuestionnaireContext.Provider>
  );
}

export function QuestionnaireProgress({
  class: classAttribute,
  className,
  children,
  render,
  ...props
}: JSX.IntrinsicElements["div"] & { render?: (state: QuestionnaireProgressState) => ComponentChildren }) {
  const { current, total, first, last } = useQuestionnaire();
  return (
    <div
      {...props}
      data-slot="questionnaire-progress"
      aria-live="polite"
      class={cn("text-xs font-medium tabular-nums text-muted-foreground", classAttribute, className)}
    >
      {render ? render({ current, total, first, last }) : (children ?? `Question ${current} of ${total}`)}
    </div>
  );
}

export function QuestionnaireItem({
  name,
  multiple = false,
  required = false,
  disabled = false,
  class: classAttribute,
  className,
  children,
  ...props
}: JSX.IntrinsicElements["fieldset"] & { name: string; required?: boolean; multiple?: boolean }) {
  const context = useQuestionnaire();
  const element = useRef<HTMLFieldSetElement>(null);
  const mounted = useRef(false);
  const active = context.active === name;
  const definition = context.items.get(name);
  const unavailable = disabled || (definition?.disabled !== undefined && read(definition.disabled));
  const invalid = Boolean(context.errors[name]);
  useLayoutEffect(() => {
    if (mounted.current && active) element.current?.focus();
    mounted.current = true;
  }, [active]);

  return (
    <QuestionnaireItemContext.Provider value={{ name, multiple, invalid }}>
      <fieldset
        {...props}
        ref={element}
        name={name}
        hidden={!active}
        disabled={unavailable}
        tabIndex={-1}
        data-slot="questionnaire-item"
        data-required={required || definition?.required ? "" : undefined}
        data-status={context.skipped.has(name) ? "skipped" : undefined}
        class={cn("min-w-0 border-0 p-0 outline-none", classAttribute, className)}
      >
        {children}
      </fieldset>
    </QuestionnaireItemContext.Provider>
  );
}

export function QuestionnaireTitle({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["legend"]) {
  return (
    <legend
      {...props}
      data-slot="questionnaire-title"
      class={cn("text-base font-medium text-pretty", classAttribute, className)}
    />
  );
}

export function QuestionnaireDescription({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["p"]) {
  return (
    <p
      {...props}
      data-slot="questionnaire-description"
      class={cn("mt-0.5 text-sm text-pretty text-muted-foreground", classAttribute, className)}
    />
  );
}

export function QuestionnaireChoices({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["div"]) {
  return (
    <div
      {...props}
      data-slot="questionnaire-choices"
      class={cn("mt-4 grid min-w-0 gap-2", classAttribute, className)}
    />
  );
}

export type QuestionnaireChoiceProps = Omit<JSX.IntrinsicElements["label"], "onChange"> & {
  value: string;
  checked?: Reactive<boolean>;
  defaultChecked?: boolean;
  disabled?: boolean;
  onChange?: JSX.IntrinsicElements["input"]["onChange"];
};

export function QuestionnaireChoice({
  value,
  checked,
  defaultChecked,
  disabled,
  onChange,
  class: classAttribute,
  className,
  children,
  ...props
}: QuestionnaireChoiceProps) {
  const item = useItem();
  const { items, shortcuts } = useQuestionnaire();
  const type = item.multiple ? "checkbox" : "radio";
  const choices = items.get(item.name)?.choices ?? [];
  const unavailable = disabled ?? choices.find((entry) => entry.value === value)?.disabled;
  const index = choices.filter((choice) => !choice.disabled).findIndex((choice) => choice.value === value);
  const shortcut =
    index < 0 || unavailable
      ? undefined
      : shortcuts === "numbers" && index < 9
        ? String(index + 1)
        : shortcuts === "letters" && index < 26
          ? String.fromCharCode(97 + index)
          : undefined;
  return (
    <label
      {...props}
      data-slot="questionnaire-choice"
      class={cn(
        "flex min-h-10 cursor-pointer items-start gap-2.5 rounded-[10px] border border-input bg-card/60 p-3 text-start text-sm transition-colors hover:bg-accent/40 has-checked:border-primary has-checked:bg-accent/65 has-disabled:cursor-not-allowed has-disabled:opacity-50 has-focus-visible:ring-2 has-focus-visible:ring-ring",
        classAttribute,
        className,
      )}
    >
      <input
        type={type}
        data-slot={type}
        name={item.name}
        value={value}
        data-choice-value={value}
        disabled={unavailable}
        checked={checked}
        defaultChecked={defaultChecked}
        aria-invalid={item.invalid || undefined}
        aria-keyshortcuts={shortcut}
        onChange={(event) => {
          if (!item.multiple && event.currentTarget.checked) {
            const fieldset = event.currentTarget.closest("fieldset");
            for (const input of fieldset?.querySelectorAll<HTMLInputElement>("[data-slot=questionnaire-input]") ?? [])
              input.value = "";
          }
          if (typeof onChange === "function") onChange(event);
        }}
      />
      <span class="flex min-w-0 flex-1 flex-col leading-snug">{children}</span>
      {shortcut !== undefined && <Kbd aria-hidden="true">{shortcut.toUpperCase()}</Kbd>}
    </label>
  );
}

export function QuestionnaireChoiceDescription({
  class: classAttribute,
  className,
  ...props
}: JSX.IntrinsicElements["span"]) {
  return (
    <span
      {...props}
      data-slot="questionnaire-choice-description"
      class={cn("text-xs text-muted-foreground", classAttribute, className)}
    />
  );
}

export function QuestionnaireInput({
  class: classAttribute,
  className,
  onInput,
  ...props
}: Omit<JSX.IntrinsicElements["input"], "name">) {
  const { name, multiple, invalid } = useItem();
  return (
    <input
      {...props}
      data-slot="questionnaire-input"
      name={name}
      aria-invalid={invalid || undefined}
      class={cn(
        "h-8 w-full rounded-[10px] border border-input bg-card px-2.5 text-sm focus-visible:outline-2 focus-visible:outline-ring",
        classAttribute,
        className,
      )}
      onInput={(event) => {
        if (!multiple && event.currentTarget.value.trim() !== "") {
          for (const choice of event.currentTarget
            .closest("fieldset")
            ?.querySelectorAll<HTMLInputElement>("[data-choice-value]") ?? [])
            choice.checked = false;
        }
        if (typeof onInput === "function") onInput(event);
      }}
    />
  );
}

export function QuestionnaireError({
  class: classAttribute,
  className,
  children,
  ...props
}: JSX.IntrinsicElements["p"]) {
  const { name } = useItem();
  const message = useQuestionnaire().errors[name];
  if (!message && children === undefined) return null;
  return (
    <p
      {...props}
      role="alert"
      data-slot="questionnaire-error"
      class={cn("mt-2 text-sm text-destructive", classAttribute, className)}
    >
      {children ?? message}
    </p>
  );
}

export function QuestionnaireActions({ class: classAttribute, className, ...props }: JSX.IntrinsicElements["div"]) {
  return (
    <div
      {...props}
      data-slot="questionnaire-actions"
      class={cn("grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2", classAttribute, className)}
    />
  );
}

function NavigationButton({ action, children, onClick, disabled, ...props }: ButtonProps & { action: Navigation }) {
  const { first, last, active, items, navigate } = useQuestionnaire();
  if (
    !active ||
    (action === "next" && last) ||
    (action === "submit" && !last) ||
    (action === "skip" && items.get(active)?.required)
  )
    return null;
  return (
    <Button
      variant={action === "previous" || action === "skip" ? "outline" : "default"}
      className={
        action === "previous"
          ? "col-start-1 row-start-1 justify-self-start"
          : action === "skip"
            ? "col-start-2 row-start-1"
            : "col-start-3 row-start-1"
      }
      {...props}
      data-slot={`questionnaire-${action}`}
      type={action === "submit" ? "submit" : "button"}
      disabled={disabled || (action === "previous" && first)}
      onClick={(event) => {
        if (typeof onClick === "function") onClick(event);
        if (!event.defaultPrevented && action !== "submit") navigate(action);
      }}
    >
      {children ?? action.charAt(0).toUpperCase() + action.slice(1)}
    </Button>
  );
}

export function QuestionnairePrevious(props: ButtonProps) {
  return <NavigationButton {...props} action="previous" />;
}
export function QuestionnaireSkip(props: ButtonProps) {
  return <NavigationButton {...props} action="skip" />;
}
export function QuestionnaireNext(props: ButtonProps) {
  return <NavigationButton {...props} action="next" />;
}
export function QuestionnaireSubmit(props: ButtonProps) {
  return <NavigationButton {...props} action="submit" />;
}
