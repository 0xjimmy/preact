import { useSignal, type ReadonlySignal } from "@preact/signals";
import type { JSX } from "preact";
import { useId, useMemo, useRef } from "preact/hooks";
import { ChevronLeft, ChevronRight } from "../../lib/icons";
import { isWritableSignal } from "../../lib/writable-signal";
import { cn } from "../../lib/utils";
import { Button, type ButtonProps } from "./button";

export type CalendarSystem = "gregory" | "persian" | "islamic" | "islamic-civil";
export type DateRange = { from: Date; to?: Date };
type DateSelection = Date | readonly Date[] | DateRange | undefined;
type ReadValue<T> = T | ReadonlySignal<T>;
type DisabledDate = readonly Date[] | ((date: Date) => boolean);

export function calendarDate(year: number, month: number, day: number) {
  const date = new Date(0);
  date.setFullYear(year, month, day);
  date.setHours(0, 0, 0, 0);
  return date;
}

export function calendarAddDays(date: Date, amount: number) {
  return calendarDate(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

export function calendarDateKey(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${String(date.getFullYear()).padStart(4, "0")}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function dateInTimeZone(timeZone: string | undefined) {
  const today = new Date();
  if (timeZone === undefined) return calendarAddDays(today, 0);
  const parts = new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    timeZone,
  }).formatToParts(today);
  const get = (name: Intl.DateTimeFormatPartTypes) => Number(parts.find(({ type }) => type === name)?.value);
  return calendarDate(get("year"), get("month") - 1, get("day"));
}

function makeCalendarMath(system: CalendarSystem) {
  const formatter =
    system === "gregory"
      ? undefined
      : new Intl.DateTimeFormat("en", { calendar: system, day: "numeric", month: "numeric", year: "numeric" });
  const partsOf = (date: Date) => {
    if (formatter === undefined) return { day: date.getDate(), month: date.getMonth() + 1, year: date.getFullYear() };
    const parts = formatter.formatToParts(date);
    const get = (name: Intl.DateTimeFormatPartTypes) => Number(parts.find(({ type }) => type === name)?.value);
    return { day: get("day"), month: get("month"), year: get("year") };
  };
  const firstDay = (date: Date) => calendarAddDays(date, 1 - partsOf(date).day);
  const moveMonth = (date: Date, amount: number) => {
    if (system === "gregory") return calendarDate(date.getFullYear(), date.getMonth() + amount, 1);
    let first = firstDay(date);
    for (let n = 0; n < Math.abs(amount); n += 1) {
      if (amount < 0) first = firstDay(calendarAddDays(first, -1));
      else {
        // The supported calendars have months of 29–31 days. This date is always in the next month.
        first = firstDay(calendarAddDays(first, 32));
      }
    }
    return first;
  };
  return { partsOf, firstDay, moveMonth };
}

function numberOfWeek(date: Date) {
  const utc = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  return Math.ceil(((utc.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
}

function getValue<T>(value: ReadValue<T> | undefined): T | undefined {
  if (typeof value === "object" && value !== null && "value" in value) return value.value;
  return value;
}

function sameDate(left: Date | undefined, right: Date) {
  return left !== undefined && calendarDateKey(left) === calendarDateKey(right);
}

function accessibleDateLabel(
  formatter: Intl.DateTimeFormat,
  date: Date,
  today: Date,
  selected: boolean,
  locale: string,
) {
  let label = formatter.format(date);
  if (locale.toLowerCase().startsWith("en")) {
    const parts = formatter.formatToParts(date);
    const day = Number(parts.find(({ type }) => type === "day")?.value);
    const suffix =
      day % 100 >= 11 && day % 100 <= 13
        ? "th"
        : day % 10 === 1
          ? "st"
          : day % 10 === 2
            ? "nd"
            : day % 10 === 3
              ? "rd"
              : "th";
    label = parts.map((part) => (part.type === "day" ? `${day}${suffix}` : part.value)).join("");
  }
  return `${sameDate(today, date) ? "Today, " : ""}${label}${selected ? ", selected" : ""}`;
}

function firstSelected(value: DateSelection) {
  if (value instanceof Date) return value;
  if (value === undefined) return undefined;
  if ("from" in value) return value.from;
  return value[0];
}

type SelectionProps =
  | {
      mode?: "single";
      selected?: ReadValue<Date | undefined>;
      defaultSelected?: Date;
      onSelect?: (value: Date | undefined) => void;
    }
  | {
      mode: "multiple";
      selected?: ReadValue<readonly Date[] | undefined>;
      defaultSelected?: readonly Date[];
      onSelect?: (value: readonly Date[]) => void;
    }
  | {
      mode: "range";
      selected?: ReadValue<DateRange | undefined>;
      defaultSelected?: DateRange;
      onSelect?: (value: DateRange | undefined) => void;
    };

export type CalendarProps = Omit<JSX.IntrinsicElements["div"], "onSelect"> &
  SelectionProps & {
    month?: ReadValue<Date>;
    defaultMonth?: Date;
    onMonthChange?: (value: Date) => void;
    today?: Date;
    locale?: string;
    timeZone?: string;
    calendar?: CalendarSystem;
    dir?: "ltr" | "rtl" | "auto";
    weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
    numberOfMonths?: number;
    showOutsideDays?: boolean;
    showWeekNumber?: boolean;
    fixedWeeks?: boolean;
    captionLayout?: "buttons" | "months" | "years" | "label" | "dropdown" | "dropdown-months" | "dropdown-years";
    buttonVariant?: ButtonProps["variant"];
    disabled?: DisabledDate;
    minDate?: Date;
    maxDate?: Date;
    required?: boolean;
    dayContent?: (date: Date) => JSX.Element | string | number;
  };

export type CalendarDayButtonProps = ButtonProps & {
  selected?: boolean;
  today?: boolean;
  outside?: boolean;
  rangePosition?: "start" | "middle" | "end";
};

export function CalendarDayButton({
  class: classAttribute,
  className,
  variant = "ghost",
  selected = false,
  today = false,
  outside = false,
  rangePosition,
  ...props
}: CalendarDayButtonProps) {
  return (
    <Button
      type="button"
      size="icon-sm"
      variant={variant}
      {...props}
      data-slot="calendar-day-button"
      data-selected-single={selected && !rangePosition}
      data-range-start={rangePosition === "start"}
      data-range-middle={rangePosition === "middle"}
      data-range-end={rangePosition === "end"}
      data-today={today}
      data-outside={outside}
      aria-current={today ? "date" : undefined}
      className={cn(
        "relative size-[var(--cell-size,1.75rem)] rounded-[var(--cell-radius)] border-0 leading-none font-normal",
        "data-[today=true]:bg-muted data-[outside=true]:text-muted-foreground data-[range-middle=true]:rounded-none data-[range-middle=true]:bg-muted data-[range-start=true]:cursor-grab data-[range-end=true]:cursor-grab active:data-[range-start=true]:cursor-grabbing active:data-[range-end=true]:cursor-grabbing",
        selected &&
          rangePosition !== "middle" &&
          "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground data-[today=true]:bg-primary",
        classAttribute,
        className,
      )}
    />
  );
}

export function Calendar(props: CalendarProps) {
  const {
    class: classAttribute,
    className,
    mode = "single",
    selected,
    defaultSelected,
    onSelect: _onSelect,
    month,
    defaultMonth,
    onMonthChange,
    today: providedToday,
    locale = "en",
    timeZone,
    calendar: system = "gregory",
    dir,
    weekStartsOn = 0,
    numberOfMonths = 1,
    showOutsideDays = true,
    showWeekNumber = false,
    fixedWeeks = false,
    captionLayout = "buttons",
    buttonVariant = "ghost",
    disabled,
    minDate,
    maxDate,
    required,
    dayContent,
    ...dom
  } = props;
  const math = useMemo(() => makeCalendarMath(system), [system]);
  const renderedMonths = Math.max(1, Math.floor(numberOfMonths));
  const today = providedToday ?? dateInTimeZone(timeZone);
  const ownSelection = useSignal<DateSelection>(defaultSelected);
  const value = "selected" in props ? getValue(selected) : ownSelection.value;
  const ownMonth = useSignal(defaultMonth ?? firstSelected(value) ?? today);
  const first = math.firstDay(getValue(month) ?? ownMonth.value);
  const picker = useSignal<{ index: number; kind: "month" | "year"; year: number } | null>(null);
  const focusedDate = useSignal<Date | undefined>(undefined);
  const rangePreview = useSignal<DateRange | undefined>(undefined);
  const rangeDrag = useRef<{
    pointerId: number;
    origin: Date;
    anchor: "new" | "from" | "to";
    fixed?: Date;
    x: number;
    y: number;
    moved: boolean;
  } | null>(null);
  const suppressClick = useRef(false);
  const root = useRef<HTMLDivElement>(null);
  const id = useId();
  const { dateLabel, monthLabel, monthName, number, shortWeekday, longWeekday } = useMemo(
    () => ({
      dateLabel: new Intl.DateTimeFormat(locale, { calendar: system, dateStyle: "full" }),
      monthLabel: new Intl.DateTimeFormat(locale, { calendar: system, month: "long", year: "numeric" }),
      monthName: new Intl.DateTimeFormat(locale, { calendar: system, month: "short" }),
      number: new Intl.NumberFormat(locale, { useGrouping: false }),
      shortWeekday: new Intl.DateTimeFormat(locale, { weekday: "short" }),
      longWeekday: new Intl.DateTimeFormat(locale, { weekday: "long" }),
    }),
    [locale, system],
  );
  const firstSunday = calendarDate(2024, 0, 7);

  const monthAfterLast = math.moveMonth(first, renderedMonths);
  const minKey = minDate && calendarDateKey(minDate);
  const maxKey = maxDate && calendarDateKey(maxDate);
  const isBounded = (date: Date) => {
    const key = calendarDateKey(date);
    return (minKey === undefined || key >= minKey) && (maxKey === undefined || key <= maxKey);
  };
  const isDisabled = (date: Date) =>
    !isBounded(date) ||
    (typeof disabled === "function" ? disabled(date) : (disabled?.some((item) => sameDate(item, date)) ?? false));
  const inView = (date: Date) => date >= first && date < monthAfterLast;
  const getFirstAvailable = (start: Date, end: Date) => {
    for (let date = start; date < end; date = calendarAddDays(date, 1)) if (!isDisabled(date)) return date;
    return undefined;
  };
  const active =
    [focusedDate.value, firstSelected(value), today].find(
      (date) => date !== undefined && inView(date) && !isDisabled(date),
    ) ?? getFirstAvailable(first, monthAfterLast);
  const buttonFor = (date: Date) =>
    root.current?.querySelector<HTMLButtonElement>(`[data-date="${calendarDateKey(date)}"][data-outside="false"]`);
  const currentRange =
    mode === "range" && rangePreview.value !== undefined
      ? rangePreview.value
      : value && !(value instanceof Date) && "from" in value
        ? value
        : undefined;

  const updateSelection = (next: DateSelection) => {
    if (!("selected" in props)) ownSelection.value = next;
    else if (isWritableSignal<DateSelection>(selected)) selected.value = next;
  };

  const finishRangeDrag = (event: PointerEvent, commit: boolean) => {
    const drag = rangeDrag.current;
    if (drag === null || drag.pointerId !== event.pointerId) return;
    rangeDrag.current = null;
    if (drag.moved && commit) {
      const next = rangePreview.peek();
      if (next !== undefined && props.mode === "range") {
        updateSelection(next);
        props.onSelect?.(next);
      }
      suppressClick.current = true;
      window.setTimeout(() => {
        suppressClick.current = false;
      }, 350);
    } else if (!drag.moved && commit) {
      const target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-date]");
      if (target?.dataset["date"] === calendarDateKey(drag.origin)) {
        selectDate(drag.origin);
        suppressClick.current = true;
        window.setTimeout(() => {
          suppressClick.current = false;
        }, 350);
      }
    }
    rangePreview.value = undefined;
    const element = event.currentTarget;
    if (element instanceof HTMLElement && element.hasPointerCapture(event.pointerId))
      element.releasePointerCapture(event.pointerId);
  };

  const updateRangeDrag = (event: PointerEvent) => {
    const drag = rangeDrag.current;
    if (drag === null || drag.pointerId !== event.pointerId) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 4) return;
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-date]");
    if (target === null || target === undefined || !root.current?.contains(target)) return;
    const key = target.dataset["date"];
    if (key === undefined) return;
    const [year, monthIndex, day] = key.split("-").map(Number);
    if (year === undefined || monthIndex === undefined || day === undefined) return;
    const date = calendarDate(year, monthIndex - 1, day);
    if (isDisabled(date)) return;
    drag.moved = true;
    let next: DateRange;
    if (drag.anchor === "new" || drag.fixed === undefined) {
      next = date < drag.origin ? { from: date, to: drag.origin } : { from: drag.origin, to: date };
    } else if (drag.anchor === "from") {
      if (date <= drag.fixed) next = { from: date, to: drag.fixed };
      else {
        next = { from: drag.fixed, to: date };
        drag.anchor = "to";
      }
    } else if (date >= drag.fixed) {
      next = { from: drag.fixed, to: date };
    } else {
      next = { from: date, to: drag.fixed };
      drag.anchor = "from";
    }
    rangePreview.value = next;
  };

  const pickMonth = (date: Date) => {
    const start = math.firstDay(date);
    const after = math.moveMonth(start, 1);
    if (minKey !== undefined && calendarDateKey(calendarAddDays(after, -1)) < minKey) return;
    if (maxKey !== undefined && calendarDateKey(start) > maxKey) return;
    picker.value = null;
    if (month === undefined) ownMonth.value = start;
    else if (isWritableSignal(month)) month.value = start;
    onMonthChange?.(start);
  };

  const moveFocus = (date: Date, direction: -1 | 1) => {
    for (let count = 0; count < 370; count += 1) {
      if (!isBounded(date)) return;
      if (!isDisabled(date)) {
        focusedDate.value = date;
        if (inView(date)) buttonFor(date)?.focus();
        else {
          pickMonth(date);
          requestAnimationFrame(() => buttonFor(date)?.focus());
        }
        return;
      }
      date = calendarAddDays(date, direction);
    }
  };

  const selectDate = (date: Date) => {
    picker.value = null;
    if (props.mode === "range") {
      const range = value && !(value instanceof Date) && "from" in value ? value : undefined;
      const next: DateRange =
        range?.to !== undefined || range === undefined
          ? { from: date }
          : date < range.from
            ? { from: date, to: range.from }
            : { from: range.from, to: date };
      updateSelection(next);
      props.onSelect?.(next);
    } else if (props.mode === "multiple") {
      const dates = value && !(value instanceof Date) && !("from" in value) ? value : [];
      const next = dates.some((current) => sameDate(current, date))
        ? dates.filter((current) => !sameDate(current, date))
        : [...dates, date];
      if (required && next.length === 0) return;
      updateSelection(next);
      props.onSelect?.(next);
    } else {
      const next = value instanceof Date && sameDate(value, date) && !required ? undefined : date;
      updateSelection(next);
      props.onSelect?.(next);
    }
    if (!inView(date)) moveFocus(date, date < first ? -1 : 1);
  };

  const handleKey = (date: Date, event: JSX.TargetedKeyboardEvent<HTMLButtonElement>) => {
    const rtl = dir === "rtl" || (root.current !== null && getComputedStyle(root.current).direction === "rtl");
    const weekOffset = (date.getDay() - weekStartsOn + 7) % 7;
    let target: Date;
    let direction: -1 | 1;
    switch (event.key) {
      case "ArrowLeft":
        direction = rtl ? 1 : -1;
        target = calendarAddDays(date, direction);
        break;
      case "ArrowRight":
        direction = rtl ? -1 : 1;
        target = calendarAddDays(date, direction);
        break;
      case "ArrowUp":
        direction = -1;
        target = calendarAddDays(date, -7);
        break;
      case "ArrowDown":
        direction = 1;
        target = calendarAddDays(date, 7);
        break;
      case "Home":
        direction = 1;
        target = calendarAddDays(date, -weekOffset);
        break;
      case "End":
        direction = -1;
        target = calendarAddDays(date, 6 - weekOffset);
        break;
      case "PageUp":
      case "PageDown": {
        direction = event.key === "PageDown" ? 1 : -1;
        const start = math.moveMonth(date, direction * (event.shiftKey ? 12 : 1));
        const last = calendarAddDays(math.moveMonth(start, 1), -1);
        target = calendarAddDays(start, Math.min(math.partsOf(date).day, math.partsOf(last).day) - 1);
        break;
      }
      default:
        return;
    }
    event.preventDefault();
    moveFocus(target, direction);
  };

  const renderMonth = (start: Date, index: number) => {
    const after = math.moveMonth(start, 1);
    const offset = (start.getDay() - weekStartsOn + 7) % 7;
    const startOfGrid = calendarAddDays(start, -offset);
    const monthDays = math.partsOf(calendarAddDays(after, -1)).day;
    const weeks = fixedWeeks || renderedMonths > 1 ? 6 : Math.ceil((offset + monthDays) / 7);
    const captionId = `${id}-${index}`;
    const info = math.partsOf(start);
    const view = picker.value?.index === index ? picker.value : null;
    const monthView = view?.kind === "month";
    const yearView = view?.kind === "year";
    const page = view?.year ?? info.year;
    const minYear = minDate ? math.partsOf(minDate).year : 1;
    const maxYear = maxDate ? math.partsOf(maxDate).year : 9999;
    const firstOfYear = view && monthView ? math.moveMonth(start, (page - info.year) * 12 + 1 - info.month) : start;
    const caption = monthLabel.format(start);
    const closePicker = (target?: Date) => {
      picker.value = null;
      if (target) {
        const anchored = math.moveMonth(target, -index);
        pickMonth(minDate && anchored < math.firstDay(minDate) ? minDate : anchored);
      }
      requestAnimationFrame(() =>
        root.current
          ?.querySelectorAll<HTMLElement>("[data-calendar-caption]")
          .item(index)
          ?.querySelector<HTMLButtonElement>(`[data-part="${view?.kind}"]`)
          ?.focus({ preventScroll: true }),
      );
    };
    const navigate = (step: number) => {
      if (view) picker.value = { ...view, year: Math.max(minYear, page + step * (yearView ? 12 : 1)) };
      else pickMonth(math.moveMonth(first, step));
    };
    const previousDisabled = view
      ? page <= minYear
      : minKey !== undefined && calendarDateKey(calendarAddDays(first, -1)) < minKey;
    const nextDisabled = view
      ? page + (yearView ? 12 : 1) > maxYear
      : maxKey !== undefined && calendarDateKey(monthAfterLast) > maxKey;
    const period = yearView ? "12 years" : monthView ? "Year" : "Month";
    const choice = (n: number) => {
      const year = monthView ? page : page + n;
      const current = monthView ? n === info.month - 1 && page === info.year : year === info.year;
      const option = monthView ? math.moveMonth(firstOfYear, n) : start;
      const unavailable = monthView
        ? (minDate && option < math.firstDay(minDate)) || (maxDate && option > maxDate)
        : year < minYear || year > maxYear;
      return (
        <Button
          key={n}
          type="button"
          variant={current ? "default" : "ghost"}
          size="sm"
          data-slot="calendar-option"
          aria-pressed={current}
          disabled={!!unavailable}
          class="h-full min-w-0 px-1 tabular-nums"
          onClick={() => {
            const target = monthView ? option : math.moveMonth(start, (year - info.year) * 12);
            closePicker(minDate && target < minDate ? minDate : maxDate && target > maxDate ? maxDate : target);
          }}
        >
          {monthView ? monthName.format(option) : number.format(year)}
        </Button>
      );
    };

    const renderDate = (date: Date) => {
      const outside = date < start || date >= after;
      const key = calendarDateKey(date);
      if (outside && (!showOutsideDays || (inView(date) && renderedMonths > 1))) return <td key={key} />;
      const range = currentRange;
      const singleDay = value instanceof Date && sameDate(value, date);
      const multipleDay =
        value && !(value instanceof Date) && !("from" in value) && value.some((item) => sameDate(item, date));
      const rangePosition =
        range === undefined
          ? undefined
          : sameDate(range.from, date)
            ? "start"
            : sameDate(range.to, date)
              ? "end"
              : range.to !== undefined && date > range.from && date < range.to
                ? "middle"
                : undefined;
      const picked = singleDay || multipleDay === true || rangePosition !== undefined;
      return (
        <td key={key} role="gridcell" aria-selected={picked} class="relative p-0 text-center">
          <CalendarDayButton
            aria-label={accessibleDateLabel(dateLabel, date, today, picked, locale)}
            data-date={key}
            selected={picked}
            outside={outside}
            today={sameDate(today, date)}
            tabIndex={!outside && sameDate(active, date) ? 0 : -1}
            {...(rangePosition === undefined ? {} : { rangePosition })}
            disabled={isDisabled(date)}
            class={cn("aspect-square size-auto w-full min-w-0 p-0 tabular-nums", mode === "range" && "touch-none")}
            onPointerDown={(event) => {
              if (mode !== "range" || event.button !== 0 || event.defaultPrevented || isDisabled(date)) return;
              suppressClick.current = false;
              const existing = currentRange;
              const from = existing !== undefined && sameDate(existing.from, date);
              const to = existing?.to !== undefined && sameDate(existing.to, date);
              const anchor = from && existing?.to !== undefined ? "from" : to ? "to" : "new";
              const fixed = anchor === "from" ? existing?.to : anchor === "to" ? existing?.from : undefined;
              rangeDrag.current = {
                pointerId: event.pointerId,
                origin: date,
                anchor,
                ...(fixed === undefined ? {} : { fixed }),
                x: event.clientX,
                y: event.clientY,
                moved: false,
              };
              root.current?.setPointerCapture(event.pointerId);
            }}
            onClick={(event) => {
              if (suppressClick.current && event.detail !== 0) {
                suppressClick.current = false;
                event.preventDefault();
                return;
              }
              selectDate(date);
            }}
            onKeyDown={(event) => handleKey(date, event)}
            onFocus={() => {
              if (!outside) focusedDate.value = date;
            }}
          >
            {dayContent?.(date) ?? number.format(math.partsOf(date).day)}
          </CalendarDayButton>
        </td>
      );
    };

    return (
      <section
        key={index}
        aria-labelledby={captionId}
        class="flex max-w-full shrink-0 flex-col gap-2"
        style={{ width: `calc(${showWeekNumber ? 8 : 7} * var(--cell-size, 2rem))` }}
        onKeyDown={(event) => {
          if (view && event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            closePicker();
          }
        }}
      >
        <div data-calendar-caption="" class="relative flex h-8 items-center justify-center">
          {(view || index === 0) && (
            <Button
              type="button"
              variant={buttonVariant}
              size="icon-sm"
              data-slot="calendar-nav"
              class="absolute start-0 size-7"
              aria-label={`Go to the Previous ${period}`}
              disabled={previousDisabled}
              onClick={() => navigate(-1)}
            >
              <ChevronLeft aria-hidden="true" class="rtl:rotate-180" />
            </Button>
          )}
          <span id={captionId} aria-live="polite" class="sr-only">
            {caption}
          </span>
          {view ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              data-slot="calendar-caption"
              class="px-1 tabular-nums"
              aria-label="Return to days"
              onClick={() => closePicker()}
            >
              {monthView ? page : `${page} – ${page + 11}`}
            </Button>
          ) : (
            <span class="flex max-w-[calc(100%-3.5rem)] items-center justify-center text-sm font-medium">
              {monthLabel.formatToParts(start).map(({ type, value: text }, key) => {
                if (type !== "month" && type !== "year") return text;
                const enabled =
                  captionLayout !== "label" && !captionLayout.endsWith(type === "month" ? "years" : "months");
                return enabled ? (
                  <Button
                    key={key}
                    type="button"
                    variant="ghost"
                    size="sm"
                    data-slot="calendar-caption"
                    data-part={type}
                    class="h-7 min-w-0 px-1 text-sm"
                    aria-label={`Choose ${type}, ${text}`}
                    onClick={() => {
                      picker.value = {
                        index,
                        kind: type,
                        year: type === "year" ? Math.max(minYear, info.year - 5) : info.year,
                      };
                      requestAnimationFrame(() =>
                        root.current
                          ?.querySelector<HTMLButtonElement>("[data-slot=calendar-option][aria-pressed=true]")
                          ?.focus({ preventScroll: true }),
                      );
                    }}
                  >
                    <span class="truncate">{text}</span>
                  </Button>
                ) : (
                  <span key={key} class="truncate px-1">
                    {text}
                  </span>
                );
              })}
            </span>
          )}
          {(view || index === renderedMonths - 1) && (
            <Button
              type="button"
              variant={buttonVariant}
              size="icon-sm"
              data-slot="calendar-nav"
              class="absolute end-0 size-7"
              aria-label={`Go to the Next ${period}`}
              disabled={nextDisabled}
              onClick={() => navigate(1)}
            >
              <ChevronRight aria-hidden="true" class="rtl:rotate-180" />
            </Button>
          )}
        </div>
        {view ? (
          <div
            role="group"
            aria-label={monthView ? "Choose month" : "Choose year"}
            class="grid grid-cols-3 grid-rows-4 gap-1"
            style={{ height: `calc(${weeks} * (var(--cell-size, 2rem) + 4px) + 1.5rem)` }}
          >
            {Array.from({ length: 12 }, (_, n) => choice(n))}
          </div>
        ) : (
          <table
            role="grid"
            aria-labelledby={captionId}
            aria-multiselectable={mode !== "single" || undefined}
            class="w-full table-fixed border-collapse"
          >
            <thead>
              <tr class="h-6">
                {showWeekNumber && (
                  <th
                    scope="col"
                    aria-label="Week number"
                    class="text-center text-xs font-medium text-muted-foreground"
                  >
                    #
                  </th>
                )}
                {Array.from({ length: 7 }, (_, n) => {
                  const day = calendarAddDays(firstSunday, (weekStartsOn + n) % 7);
                  return (
                    <th
                      scope="col"
                      key={n}
                      aria-label={longWeekday.format(day)}
                      class="p-0 text-center text-xs font-normal text-muted-foreground select-none"
                    >
                      {shortWeekday.format(day).slice(0, 2)}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: weeks }, (_, week) => {
                const startDay = calendarAddDays(startOfGrid, week * 7);
                return (
                  <tr key={week} class="[&>td]:py-0.5">
                    {showWeekNumber && (
                      <th
                        scope="row"
                        class="p-0 text-center align-middle text-xs font-normal text-muted-foreground tabular-nums"
                      >
                        {number.format(numberOfWeek(calendarAddDays(startDay, (4 - weekStartsOn + 7) % 7)))}
                      </th>
                    )}
                    {Array.from({ length: 7 }, (_, n) => renderDate(calendarAddDays(startDay, n)))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
    );
  };

  return (
    <div
      {...dom}
      ref={root}
      dir={dir}
      data-slot="calendar"
      data-range-mode={mode === "range"}
      onPointerMove={(event) => {
        dom.onPointerMove?.(event);
        updateRangeDrag(event);
      }}
      onPointerUp={(event) => {
        dom.onPointerUp?.(event);
        finishRangeDrag(event, true);
      }}
      onPointerCancel={(event) => {
        dom.onPointerCancel?.(event);
        finishRangeDrag(event, false);
      }}
      onLostPointerCapture={(event) => {
        dom.onLostPointerCapture?.(event);
        finishRangeDrag(event, false);
      }}
      class={cn(
        "inline-flex w-max max-w-full flex-wrap items-start justify-center gap-5 rounded-lg bg-background in-[[popover]]:bg-popover p-3 [--cell-radius:var(--radius-md)]",
        classAttribute,
        className,
      )}
    >
      {Array.from({ length: renderedMonths }, (_, n) => renderMonth(math.moveMonth(first, n), n))}
    </div>
  );
}
