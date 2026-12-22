import { useSignal, useSignalEffect, type ReadonlySignal } from "@preact/signals";
import type { JSX } from "preact";
import { useId, useMemo } from "preact/hooks";
import { ChevronDown } from "../../lib/icons";
import { isWritableSignal } from "../../lib/writable-signal";
import { cn } from "../../lib/utils";
import { buttonVariants } from "./button";
import {
  Calendar,
  calendarAddDays,
  calendarDate,
  calendarDateKey,
  type CalendarProps,
  type DateRange,
} from "./calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

type ReadValue<T> = T | ReadonlySignal<T | undefined>;

type SelectionProps =
  | { mode?: "single"; value?: ReadValue<Date>; defaultValue?: Date; onValueChange?: (value: Date | undefined) => void }
  | {
      mode: "range";
      value?: ReadValue<DateRange>;
      defaultValue?: DateRange;
      onValueChange?: (value: DateRange | undefined) => void;
    };

type CalendarOptions = Pick<
  CalendarProps,
  | "calendar"
  | "captionLayout"
  | "defaultMonth"
  | "dir"
  | "fixedWeeks"
  | "locale"
  | "maxDate"
  | "minDate"
  | "numberOfMonths"
  | "required"
  | "showOutsideDays"
  | "showWeekNumber"
  | "timeZone"
  | "weekStartsOn"
> & { disabledDates?: CalendarProps["disabled"] };

export type DatePickerProps = SelectionProps &
  CalendarOptions & {
    id?: string;
    name?: string;
    class?: string;
    className?: string;
    placeholder?: string;
    disabled?: boolean;
    "aria-label"?: string;
    "aria-describedby"?: string;
    "aria-labelledby"?: string;
    "aria-invalid"?: JSX.HTMLAttributes<HTMLElement>["aria-invalid"];
  };

function readValue(value: ReadValue<Date | DateRange> | undefined) {
  return value !== undefined && "value" in value ? value.value : value;
}

function formatRange(value: DateRange, formatter: Intl.DateTimeFormat) {
  return value.to === undefined ? formatter.format(value.from) : formatter.formatRange(value.from, value.to);
}

/**
 * Accepts an ISO date and common English date phrases. Returns undefined for
 * an incomplete phrase, invalid date, or unsupported expression.
 */
export function parseDatePickerText(text: string, relativeTo = new Date()): Date | undefined {
  const source = text.trim().toLowerCase();
  const today = calendarAddDays(relativeTo, 0);
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/u.exec(source);
  if (iso !== null) {
    const date = calendarDate(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
    return calendarDateKey(date) === source ? date : undefined;
  }
  if (source === "today") return today;
  if (source === "tomorrow") return calendarAddDays(today, 1);
  if (source === "yesterday") return calendarAddDays(today, -1);
  if (source === "next week") return calendarAddDays(today, 7);
  if (source === "last week") return calendarAddDays(today, -7);
  const relative = /^(in )?(\d{1,4}) days?( ago)?$/u.exec(source);
  if (relative !== null && Boolean(relative[1]) !== Boolean(relative[3])) {
    return calendarAddDays(today, Number(relative[2]) * (relative[3] ? -1 : 1));
  }
  const weekday = /^next (sunday|monday|tuesday|wednesday|thursday|friday|saturday)$/u.exec(source)?.[1];
  if (weekday !== undefined) {
    const index = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"].indexOf(weekday);
    return calendarAddDays(today, (index - today.getDay() + 7) % 7 || 7);
  }
  return undefined;
}

export function DatePicker(props: DatePickerProps) {
  const {
    id,
    name,
    class: classAttribute,
    className,
    mode,
    value,
    defaultValue,
    onValueChange: _onValueChange,
    placeholder = mode === "range" ? "Pick a date range" : "Pick a date",
    disabled = false,
    disabledDates,
    "aria-label": ariaLabel,
    "aria-describedby": describedBy,
    "aria-labelledby": labelledBy,
    "aria-invalid": invalid,
    ...calendarOptions
  } = props;
  const open = useSignal(false);
  const ownValue = useSignal<Date | DateRange | undefined>(defaultValue);
  const selected = "value" in props ? readValue(value) : ownValue.value;
  const popoverId = useId();
  const popupLabel = mode === "range" ? "Choose a date range" : "Choose a date";
  const formatter = useMemo(
    () =>
      new Intl.DateTimeFormat(calendarOptions.locale, {
        dateStyle: "medium",
        calendar: calendarOptions.calendar ?? "gregory",
      }),
    [calendarOptions.locale, calendarOptions.calendar],
  );
  const label =
    selected instanceof Date
      ? formatter.format(selected)
      : selected !== undefined
        ? formatRange(selected, formatter)
        : placeholder;

  useSignalEffect(() => {
    if (!open.value) return;
    const frame = requestAnimationFrame(() => {
      document
        .getElementById(popoverId)
        ?.querySelector<HTMLElement>("[data-slot=calendar-day-button][tabindex='0']")
        ?.focus();
    });
    return () => cancelAnimationFrame(frame);
  });

  const close = () => {
    open.value = false;
    requestAnimationFrame(() =>
      document.getElementById(popoverId)?.querySelector<HTMLElement>("[aria-haspopup=dialog]")?.focus(),
    );
  };

  const calendarProps = {
    ...calendarOptions,
    ...(disabledDates === undefined ? {} : { disabled: disabledDates }),
  };

  return (
    <Popover
      id={popoverId}
      dir={calendarOptions.dir}
      open={open}
      data-slot="date-picker"
      class="grid! min-w-0 max-w-full"
    >
      <PopoverTrigger
        id={id}
        data-slot="date-picker-trigger"
        aria-label={ariaLabel}
        aria-describedby={describedBy}
        aria-labelledby={labelledBy}
        aria-invalid={invalid}
        disabled={disabled}
        className={cn(
          buttonVariants({ variant: "outline" }),
          "min-w-0 max-w-full justify-between text-start font-normal",
          selected === undefined && "text-muted-foreground",
          classAttribute,
          className,
        )}
      >
        <span class="truncate">{label}</span>
        <ChevronDown aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent aria-label={popupLabel} align="start" className="w-max max-w-[calc(100vw-2rem)] p-0">
        {props.mode === "range" ? (
          <Calendar
            {...calendarProps}
            mode="range"
            selected={selected !== undefined && !(selected instanceof Date) ? selected : undefined}
            onSelect={(next) => {
              if (!("value" in props)) ownValue.value = next;
              else if (isWritableSignal(props.value)) props.value.value = next;
              props.onValueChange?.(next);
              if (next?.to !== undefined) close();
            }}
          />
        ) : (
          <Calendar
            {...calendarProps}
            mode="single"
            selected={selected instanceof Date ? selected : undefined}
            onSelect={(next) => {
              if (!("value" in props)) ownValue.value = next;
              else if (isWritableSignal(props.value)) props.value.value = next;
              props.onValueChange?.(next);
              close();
            }}
          />
        )}
      </PopoverContent>
      {name !== undefined && (
        <input
          type="hidden"
          name={name}
          disabled={disabled}
          value={
            selected instanceof Date
              ? calendarDateKey(selected)
              : selected === undefined
                ? ""
                : selected.to === undefined
                  ? calendarDateKey(selected.from)
                  : `${calendarDateKey(selected.from)}/${calendarDateKey(selected.to)}`
          }
        />
      )}
    </Popover>
  );
}
