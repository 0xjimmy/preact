import { useComputed, useSignal, useSignalEffect, type ReadonlySignal } from "@preact/signals";
import type { ComponentChildren, JSX } from "preact";
import { useId, useRef } from "preact/hooks";
import { Check, ChevronDown, X } from "../../lib/icons";
import { useAnchoredLayer } from "../../lib/anchored-layer";
import { read } from "../../lib/reactive";
import { cn } from "../../lib/utils";
import { Button } from "./button";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "./input-group";

type ReadValue<T> = T | ReadonlySignal<T | undefined>;
type Selection<T> =
  | { multiple?: false; value?: ReadValue<T>; defaultValue?: T; onValueChange?: (value: T | undefined) => void }
  | {
      multiple: true;
      value?: ReadValue<readonly T[]>;
      defaultValue?: readonly T[];
      onValueChange?: (value: readonly T[]) => void;
    };

export type ComboboxProps<T> = Selection<T> & {
  items: readonly T[];
  itemToString?: (item: T) => string;
  itemToKey?: (item: T) => string;
  itemDisabled?: (item: T) => boolean;
  groupBy?: (item: T) => string;
  filter?: (item: T, query: string) => boolean;
  renderItem?: (item: T) => ComponentChildren;
  name?: string;
  placeholder?: string;
  emptyText?: string;
  disabled?: boolean;
  autoHighlight?: boolean;
  showClear?: boolean;
  showTrigger?: boolean;
  popup?: boolean;
  class?: string;
  className?: string;
  dir?: "ltr" | "rtl" | "auto";
  inputProps?: Omit<JSX.IntrinsicElements["input"], "type" | "value" | "onInput" | "role" | "disabled">;
};

export function Combobox<T>(props: ComboboxProps<T>) {
  const {
    items,
    itemToString = String,
    itemToKey = itemToString,
    itemDisabled,
    groupBy,
    filter,
    renderItem,
    name,
    placeholder = "Select an option",
    emptyText = "No results found.",
    disabled,
    autoHighlight,
    showClear,
    showTrigger = true,
    popup,
    class: classAttribute,
    className,
    dir,
    inputProps,
  } = props;
  const ownSingle = useSignal<T | undefined>(props.multiple ? undefined : props.defaultValue);
  const ownMultiple = useSignal<readonly T[]>(props.multiple ? (props.defaultValue ?? []) : []);
  const single = props.multiple ? undefined : "value" in props ? read(props.value) : ownSingle.value;
  const multiple = props.multiple ? ("value" in props ? (read(props.value) ?? []) : ownMultiple.value) : [];
  const open = useSignal(false);
  const query = useSignal("");
  const activeKey = useSignal<string | undefined>(undefined);
  const root = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const focusOnOpen = useRef(false);
  const findInput = () => root.current?.querySelector<HTMLInputElement>("[data-combobox-input]");
  const findTrigger = () => root.current?.querySelector<HTMLButtonElement>('[data-slot="combobox-trigger"]');
  const listId = useId();
  const matching = useComputed(() => {
    const text = query.value.trim().toLocaleLowerCase();
    return items.filter((item) => filter?.(item, text) ?? itemToString(item).toLocaleLowerCase().includes(text));
  });
  const groups = new Map<string, T[]>();
  for (const item of matching.value) {
    const group = groupBy?.(item) ?? "";
    const existing = groups.get(group);
    if (existing === undefined) groups.set(group, [item]);
    else existing.push(item);
  }

  const options = Array.from(groups.values()).flat();
  const usable = options.filter((item) => !itemDisabled?.(item));
  const active = usable.find((item) => itemToKey(item) === activeKey.value) ?? (autoHighlight ? usable[0] : undefined);
  const ids = new Map(options.map((item, index) => [itemToKey(item), `${listId}-${index}`]));
  const idFor = (item: T) => ids.get(itemToKey(item));
  const picked = (item: T) =>
    props.multiple
      ? multiple.some((existing) => itemToKey(existing) === itemToKey(item))
      : single !== undefined && itemToKey(single) === itemToKey(item);

  const close = (returnFocus = false) => {
    open.value = false;
    query.value = "";
    activeKey.value = undefined;
    if (returnFocus) (popup ? findTrigger() : findInput())?.focus();
  };

  const show = (focus = false) => {
    if (disabled) return;
    if (focus) {
      if (popup && !open.peek()) focusOnOpen.current = true;
      else findInput()?.focus();
    }
    open.value = true;
  };

  const updateMultiple = (value: readonly T[]) => {
    if (!props.multiple) return;
    if (!("value" in props)) ownMultiple.value = value;
    props.onValueChange?.(value);
  };

  const updateSingle = (value: T | undefined) => {
    if (props.multiple) return;
    if (!("value" in props)) ownSingle.value = value;
    props.onValueChange?.(value);
  };

  const select = (item: T) => {
    if (disabled || itemDisabled?.(item)) return;
    if (props.multiple) {
      updateMultiple(
        picked(item) ? multiple.filter((existing) => itemToKey(existing) !== itemToKey(item)) : [...multiple, item],
      );
      query.value = "";
      activeKey.value = undefined;
      findInput()?.focus();
    } else {
      updateSingle(item);
      close(true);
    }
  };

  useAnchoredLayer(layer, () => root.current, open.value, {
    side: "bottom",
    align: "start",
    offset: 6,
    matchWidth: true,
  });
  useSignalEffect(() => {
    if (!open.value) return;
    if (focusOnOpen.current) {
      focusOnOpen.current = false;
      findInput()?.focus();
    }
    const outside = (event: PointerEvent) => {
      if (!(event.target instanceof Node) || root.current?.contains(event.target)) return;
      close();
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  });

  const onKeyDown = (event: JSX.TargetedKeyboardEvent<HTMLInputElement>) => {
    inputProps?.onKeyDown?.(event);
    if (disabled || event.defaultPrevented || event.isComposing) return;
    if (event.key === "Escape" && open.peek()) {
      event.preventDefault();
      event.stopPropagation();
      close(true);
      return;
    }
    if (event.key === "Tab") {
      close();
      return;
    }
    if (event.key === "Backspace" && props.multiple && query.peek() === "" && multiple.length > 0) {
      updateMultiple(multiple.slice(0, -1));
      return;
    }
    if (event.key === "Enter" && open.peek() && active !== undefined) {
      event.preventDefault();
      select(active);
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const wasOpen = open.peek();
    show();
    if (usable.length === 0) return;
    const step = event.key === "ArrowDown" ? 1 : -1;
    const previous = active === undefined || !wasOpen ? -1 : usable.indexOf(active);
    const index = previous < 0 ? (step > 0 ? 0 : usable.length - 1) : (previous + step + usable.length) % usable.length;
    const item = usable[index];
    if (item === undefined) return;
    activeKey.value = itemToKey(item);
    requestAnimationFrame(() => {
      const id = idFor(item);
      if (id !== undefined) document.getElementById(id)?.scrollIntoView({ block: "nearest" });
    });
  };

  const renderInput = () => (
    <InputGroup class="h-auto! min-h-9 flex-wrap py-0.5">
      {props.multiple &&
        multiple.map((item) => (
          <span
            key={itemToKey(item)}
            data-slot="combobox-chip"
            class="ms-1 inline-flex items-center rounded-sm bg-muted ps-1.5 text-xs"
          >
            {itemToString(item)}
            <InputGroupButton
              size="icon-xs"
              disabled={disabled}
              aria-label={`Remove ${itemToString(item)}`}
              onClick={() => updateMultiple(multiple.filter((existing) => itemToKey(existing) !== itemToKey(item)))}
            >
              <X aria-hidden="true" />
            </InputGroupButton>
          </span>
        ))}
      <InputGroupInput
        {...inputProps}
        role="combobox"
        disabled={disabled}
        aria-label={
          inputProps?.["aria-label"] ?? (inputProps?.["aria-labelledby"] === undefined ? placeholder : undefined)
        }
        aria-autocomplete="list"
        aria-expanded={open.value}
        aria-controls={listId}
        aria-activedescendant={open.value && active !== undefined ? idFor(active) : undefined}
        autoComplete="off"
        placeholder={props.multiple && multiple.length > 0 ? "" : placeholder}
        data-slot="input-group-control"
        data-combobox-input=""
        class={cn("min-w-20 py-0.5", inputProps?.class, inputProps?.className)}
        value={open.value ? query.value : single === undefined ? "" : itemToString(single)}
        onInput={(event) => {
          query.value = event.currentTarget.value;
          activeKey.value = undefined;
          show();
        }}
        onKeyDown={onKeyDown}
      />
      {(showTrigger || showClear) && (
        <InputGroupAddon align="inline-end">
          {showClear && (single !== undefined || multiple.length > 0) ? (
            <InputGroupButton
              size="icon-xs"
              aria-label="Clear selection"
              disabled={disabled}
              onClick={() => {
                if (props.multiple) updateMultiple([]);
                else updateSingle(undefined);
                findInput()?.focus();
              }}
            >
              <X aria-hidden="true" />
            </InputGroupButton>
          ) : (
            showTrigger &&
            !popup && (
              <InputGroupButton
                size="icon-xs"
                aria-label="Show choices"
                aria-expanded={open.value}
                disabled={disabled}
                onClick={() => {
                  if (open.peek()) close(true);
                  else show(true);
                }}
              >
                <ChevronDown aria-hidden="true" />
              </InputGroupButton>
            )
          )}
        </InputGroupAddon>
      )}
    </InputGroup>
  );

  const pickedItems = props.multiple ? multiple : single === undefined ? [] : [single];

  return (
    <div ref={root} dir={dir} data-slot="combobox" class={cn("relative w-full", classAttribute, className)}>
      {popup ? (
        <Button
          type="button"
          variant="outline"
          data-slot="combobox-trigger"
          aria-haspopup="listbox"
          aria-expanded={open.value}
          aria-controls={listId}
          class="w-full justify-between"
          disabled={disabled}
          onClick={() => (open.peek() ? close() : show(true))}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              show(true);
            }
          }}
        >
          {pickedItems.length === 0 ? placeholder : pickedItems.map(itemToString).join(", ")}
          <ChevronDown aria-hidden="true" />
        </Button>
      ) : (
        renderInput()
      )}
      <div
        ref={layer}
        popover="manual"
        data-anchored-layer=""
        inert={!open.value}
        data-slot="combobox-content"
        class="fixed inset-auto m-0 max-h-[min(22rem,75dvh)] min-w-28 overflow-hidden rounded-lg border bg-popover p-1 text-popover-foreground shadow-md"
      >
        {popup && renderInput()}
        <div
          id={listId}
          role="listbox"
          aria-label={placeholder}
          aria-multiselectable={props.multiple || undefined}
          data-slot="combobox-list"
          class="max-h-[min(17rem,55dvh)] overflow-y-auto overscroll-contain"
        >
          {groups.size === 0 && (
            <div role="status" data-slot="combobox-empty" class="px-2 py-3 text-center text-sm text-muted-foreground">
              {emptyText}
            </div>
          )}
          {Array.from(groups, ([label, group]) => {
            const choices = group.map((item) => {
              const key = itemToKey(item);
              const isActive = active !== undefined && itemToKey(active) === key;
              return (
                <div
                  key={key}
                  id={idFor(item)}
                  role="option"
                  aria-selected={picked(item)}
                  aria-disabled={itemDisabled?.(item) || undefined}
                  data-slot="combobox-item"
                  data-highlighted={isActive}
                  class="flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none select-none data-[highlighted=true]:bg-accent data-[highlighted=true]:text-accent-foreground aria-disabled:opacity-50"
                  onPointerMove={(event) => {
                    if (event.pointerType === "mouse" && !itemDisabled?.(item)) activeKey.value = key;
                  }}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => select(item)}
                >
                  <span class="min-w-0 flex-1">{renderItem?.(item) ?? itemToString(item)}</span>
                  {picked(item) && <Check aria-hidden="true" class="size-4 shrink-0" />}
                </div>
              );
            });
            return label === "" ? (
              choices
            ) : (
              <div key={label} role="group" aria-label={label} data-slot="combobox-group">
                <div
                  aria-hidden="true"
                  data-slot="combobox-label"
                  class="px-2 py-1 text-xs font-medium text-muted-foreground"
                >
                  {label}
                </div>
                {choices}
              </div>
            );
          })}
        </div>
      </div>
      {name !== undefined &&
        pickedItems.map((item) => (
          <input key={itemToKey(item)} type="hidden" name={name} disabled={disabled} value={itemToKey(item)} />
        ))}
    </div>
  );
}
