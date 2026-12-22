import { batch, useComputed, useSignal } from "@preact/signals";
import type { ComponentChildren, JSX } from "preact";
import { useId } from "preact/hooks";
import {
  Button, Calendar, ChevronDown, CodeBlock, DatePicker, Field, FieldDescription, FieldLabel, TimePicker,
  InputGroup, InputGroupAddon, InputGroupInput, Popover, PopoverContent, PopoverTrigger,
  buttonVariants, calendarAddDays, calendarDate, calendarDateKey, parseDatePickerText,
} from "@0xjimmy/preact-ui-components";
import type { ComponentDoc } from "../../docs/registry";
import { Preview, SectionHeading } from "../../site/page";
import { ApiSection, ComponentPageLayout } from "../component-page-layout";

const today = () => calendarAddDays(new Date(), 0);
const selectedDateLabel = new Intl.DateTimeFormat("en", { dateStyle: "long" });
const formatSelected = (date: Date | undefined) => date === undefined ? "" : selectedDateLabel.format(date);

function BasicCalendar() {
  return <Calendar defaultSelected={today()} captionLayout="buttons" class="border" />;
}

function RangeCalendar() {
  const from = today();
  return <Calendar mode="range" numberOfMonths={2} defaultSelected={{ from, to: calendarAddDays(from, 5) }} class="border shadow-sm" />;
}

function PresetCalendar() {
  const day = useSignal<Date | undefined>(today());
  const month = useSignal(today());
  return <div class="flex flex-col items-center gap-2 rounded-lg border p-2 shadow-sm">
    <Calendar selected={day} month={month} />
    <div class="flex flex-wrap justify-center gap-1.5">
      {([["Today", 0], ["Tomorrow", 1], ["In a week", 7]] as const).map(([label, offset]) =>
        <Button type="button" key={offset} size="xs" variant="outline" onClick={() => {
          const date = calendarAddDays(today(), offset);
          batch(() => { day.value = date; month.value = date; });
        }}>{label}</Button>)}
    </div>
  </div>;
}

const dateTimeCode = `import { DatePicker } from "@/components/ui/date-picker";
import { TimePicker } from "@/components/ui/time-picker";
import { Field, FieldLabel } from "@/components/ui/field";

<div class="grid w-full max-w-sm grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] items-end gap-3">
  <Field class="min-w-0"><FieldLabel htmlFor="date">Date</FieldLabel><DatePicker id="date" placeholder="Pick date" /></Field>
  <Field class="min-w-0"><FieldLabel htmlFor="time">Time</FieldLabel><TimePicker id="time" defaultValue="10:30" /></Field>
</div>`;

function DateTime() {
  const dateId = useId();
  const timeId = useId();
  return <div class="grid w-full max-w-sm grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] items-end gap-3">
    <Field class="min-w-0"><FieldLabel htmlFor={dateId}>Date</FieldLabel><DatePicker id={dateId} placeholder="Pick date" /></Field>
    <Field class="min-w-0"><FieldLabel htmlFor={timeId}>Time</FieldLabel><TimePicker id={timeId} defaultValue="10:30" /></Field>
  </div>;
}

function BookedDates() {
  const month = today();
  const booked = [4, 8, 12, 18, 24].map((day) => calendarDate(month.getFullYear(), month.getMonth(), day));
  return <div class="text-center"><Calendar disabled={booked} class="border" /><p class="mt-2 text-xs text-muted-foreground">Dates with bookings are unavailable.</p></div>;
}

function LabelledDatePicker({ birthday = false }: { birthday?: boolean } = {}) {
  const labelId = useId();
  return <Field class="w-48"><span id={labelId} class="text-sm font-medium">{birthday ? "Date of birth" : "Date"}</span>
    {birthday ? <DatePicker aria-labelledby={labelId} captionLayout="buttons" minDate={calendarDate(1900, 0, 1)} maxDate={today()} /> : <DatePicker aria-labelledby={labelId} />}
  </Field>;
}

function DateRangePicker() {
  const labelId = useId();
  const start = calendarDate(new Date().getFullYear(), 0, 20);
  return <Field class="w-60"><span id={labelId} class="text-sm font-medium">Date Picker Range</span>
    <DatePicker aria-labelledby={labelId} mode="range" numberOfMonths={2} defaultValue={{ from: start, to: calendarAddDays(start, 20) }} class="w-full" />
  </Field>;
}

function TextDatePicker({ natural = false }: { natural?: boolean } = {}) {
  const inputId = useId();
  const popupId = useId();
  const draft = useSignal(natural ? "In 2 days" : "2025-06-01");
  const date = useComputed(() => parseDatePickerText(draft.value));
  const month = useSignal<Date | undefined>(undefined);
  const open = useSignal(false);
  const openCalendar = () => {
    open.value = true;
    requestAnimationFrame(() => document.getElementById(popupId)?.querySelector<HTMLElement>("[data-slot=calendar-day-button][tabindex='0']")?.focus());
  };
  return (
    <Field class="w-full max-w-72">
      <FieldLabel htmlFor={inputId}>{natural ? "Schedule Date" : "Subscription Date"}</FieldLabel>
      <InputGroup>
        <InputGroupInput id={inputId} value={draft} placeholder={natural ? "Tomorrow or next Friday" : "YYYY-MM-DD"}
          aria-invalid={draft.value !== "" && date.value === undefined}
          onInput={(event) => { draft.value = event.currentTarget.value; month.value = undefined; }}
          onKeyDown={(event) => { if (event.key === "ArrowDown") { event.preventDefault(); openCalendar(); } }} />
        <InputGroupAddon align="inline-end">
          <Popover id={popupId} open={open}>
            <PopoverTrigger aria-label="Select date" className={buttonVariants({ variant: "ghost", size: "icon-xs" })}><ChevronDown aria-hidden="true" /></PopoverTrigger>
            <PopoverContent lazy align="end" aria-label="Choose a date" className="w-max max-w-[calc(100vw-2rem)] p-0">
              <Calendar selected={date.value} month={month.value ?? date.value ?? today()} onMonthChange={(next) => { month.value = next; }}
                captionLayout="buttons" onSelect={(next) => {
                  draft.value = next === undefined ? "" : calendarDateKey(next);
                  month.value = undefined;
                  open.value = false;
                  document.getElementById(inputId)?.focus();
                }} />
            </PopoverContent>
          </Popover>
        </InputGroupAddon>
      </InputGroup>
      {natural && <FieldDescription aria-live="polite">{date.value === undefined ? "Use a date or a phrase such as “in 2 days.”" : `Your post will be published on ${formatSelected(date.value)}.`}</FieldDescription>}
    </Field>
  );
}

type Example = { title: string; code: string; render: () => ComponentChildren };
type Copy = { title: string; body: ComponentChildren };
type Api = { title: string; description: string; rows: readonly (readonly [string, string, string])[] };

type DateDoc = ComponentDoc & { code: string; imports: string; body: readonly (Example | Copy)[]; api?: readonly Api[] };
const dateDocs: readonly DateDoc[] = [
  {
    slug: "time-picker", title: "Time Picker", category: "Input", exportName: "TimePicker",
    description: "Type a time or scroll to select hours, minutes and AM or PM.",
    preview: () => <div class="w-48"><TimePicker aria-label="Time" defaultValue="10:30" /></div>,
    code: '<TimePicker aria-label="Time" defaultValue="10:30" />', imports: "TimePicker",
    body: [
      { title: "Keyboard", body: "Type in the time field or open the clock. Tab between columns. Use Up, Down, Home or End to select a value. You can also click a row or scroll until the value is centered. Press Escape to return to the clock." },
      { title: "Date and Time", code: dateTimeCode, render: DateTime },
    ],
    api: [{ title: "TimePicker", description: "Use a writable signal for two-way binding. With a plain value or read-only signal, handle onValueChange to accept changes. The field uses the browser locale. The clock uses a 12-hour display. Values use 24-hour HH:mm format.", rows: [
      ["value", "string | ReadonlySignal<string>", "-"], ["defaultValue", "string", '""'], ["onValueChange", "(time: string) => void", "-"],
      ["name", "string", "-"], ["disabled", "boolean", "false"], ["required", "boolean", "false"],
    ] }],
  },
  {
    slug: "calendar", title: "Calendar", category: "Input", exportName: "Calendar",
    description: "Displays a month grid for choosing dates.", preview: BasicCalendar,
    code: '<Calendar mode="single" defaultSelected={new Date()} captionLayout="buttons" class="border shadow-sm" />', imports: "Calendar",
    body: [
      { title: "About", body: "Calendar uses a semantic date grid with native date arithmetic and Intl formatting. Use the arrow keys, Home, End, and Page Up or Page Down to move between dates. Press Enter or Space to select a date. In range mode, click or tap the start and end dates, or drag across dates to select a range. Drag either endpoint to move it; it changes roles when it crosses the other endpoint." },
      { title: "Date Picker", body: <span>Use <a class="underline underline-offset-4" href="/components/date-picker">Date Picker</a> to open a Calendar from a control.</span> },
      { title: "Persian / Hijri / Jalali Calendar", code: '<Calendar calendar="persian" locale="fa-IR" dir="rtl" weekStartsOn={6} />',
        render: () => <div class="flex flex-wrap items-start justify-center gap-2"><Calendar calendar="persian" locale="fa-IR" dir="rtl" weekStartsOn={6} class="border" /><Calendar calendar="islamic-civil" locale="ar-SA" dir="rtl" weekStartsOn={6} class="border" /></div> },
      { title: "Selected Date (With TimeZone)", body: "Set timeZone to calculate today in that zone. Selection values are date-only values in the host's local Date fields. Convert them with calendarDateKey before you send them to a server." },
      { title: "Basic", code: '<Calendar mode="single" defaultSelected={new Date()} />', render: BasicCalendar },
      { title: "Range Calendar", code: '<Calendar mode="range" numberOfMonths={2} />', render: RangeCalendar },
      { title: "Month and Year Selector", code: '<Calendar captionLayout="buttons" />', render: () => <Calendar captionLayout="buttons" class="border" /> },
      { title: "Navigation", body: "Select the month or year in the heading to switch views. Choose a value to return to days. Escape cancels. Set captionLayout to months or years to enable one selector, or label to keep both static. The previous dropdown names still work." },
      { title: "Presets", code: 'const day = useSignal(new Date());\nconst month = useSignal(new Date());\n\n<Calendar selected={day} month={month} />', render: PresetCalendar },
      { title: "Date and Time Picker", code: dateTimeCode, render: DateTime },
      { title: "Booked dates", code: '<Calendar disabled={bookedDates} />', render: BookedDates },
      { title: "Custom Cell Size", code: '<Calendar class="[--cell-size:2.5rem]" />', render: () => <Calendar class="border [--cell-size:2.5rem]" /> },
      { title: "Week Numbers", code: '<Calendar showWeekNumber weekStartsOn={1} />', render: () => <Calendar showWeekNumber weekStartsOn={1} class="border" /> },
      { title: "RTL", code: '<Calendar dir="rtl" locale="ar" weekStartsOn={6} />', render: () => <Calendar dir="rtl" locale="ar" weekStartsOn={6} class="border" /> },
    ],
    api: [
      { title: "Calendar", description: "Displays the visible months and updates date selection.", rows: [
        ["mode", '"single" | "range" | "multiple"', '"single"'],
        ["selected", "Date | DateRange | readonly Date[] | ReadonlySignal", "-"],
        ["defaultSelected", "Date | DateRange | readonly Date[]", "-"],
        ["month", "Date | ReadonlySignal<Date>", "-"],
        ["defaultMonth", "Date", "Selected month or current month"],
        ["onSelect", "Selection callback for the mode", "-"],
        ["onMonthChange", "(month: Date) => void", "-"],
        ["locale", "string", '"en"'],
        ["calendar", '"gregory" | "persian" | "islamic" | "islamic-civil"', '"gregory"'],
        ["timeZone", "string", "Browser time zone"],
        ["captionLayout", '"buttons" | "months" | "years" | "label"', '"buttons"'],
        ["numberOfMonths", "number", "1"],
        ["minDate / maxDate", "Date", "-"],
        ["disabled", "readonly Date[] | ((date: Date) => boolean)", "-"],
        ["showOutsideDays", "boolean", "true"],
        ["showWeekNumber", "boolean", "false"],
        ["weekStartsOn", "0 | 1 | 2 | 3 | 4 | 5 | 6", "0"],
      ] },
      { title: "CalendarDayButton", description: "Displays a calendar date with its selection state.", rows: [["selected", "boolean", "false"], ["today", "boolean", "false"], ["outside", "boolean", "false"], ["rangePosition", '"start" | "middle" | "end"', "-"]] },
    ],
  },
  {
    slug: "date-picker", title: "Date Picker", category: "Input", exportName: "DatePicker",
    description: "Opens a calendar to pick a date or range.", preview: () => <DatePicker class="w-[212px]" />,
    code: '<DatePicker class="w-[212px]" />', imports: "DatePicker",
    body: [
      { title: "Composition", body: "Date Picker combines a Popover and a Calendar. Use the input example if users also need to type a date." },
      { title: "Basic", code: '<DatePicker aria-label="Date" />', render: () => <LabelledDatePicker /> },
      { title: "Range Picker", code: '<DatePicker mode="range" numberOfMonths={2} />', render: DateRangePicker },
      { title: "Date of Birth", code: '<DatePicker captionLayout="buttons" maxDate={new Date()} />', render: () => <LabelledDatePicker birthday /> },
      { title: "Input", code: '<InputGroup>\n  <InputGroupInput aria-label="Subscription Date" placeholder="YYYY-MM-DD" />\n  <InputGroupAddon align="inline-end"><Popover>...</Popover></InputGroupAddon>\n</InputGroup>', render: () => <TextDatePicker /> },
      { title: "Time Picker", code: dateTimeCode, render: DateTime },
      { title: "Natural Language Picker", code: 'const date = parseDatePickerText("in 2 days");\n<DatePicker {...(date === undefined ? {} : { value: date })} />', render: () => <TextDatePicker natural /> },
      { title: "RTL", code: '<DatePicker dir="rtl" locale="ar" placeholder="اختر تاريخًا" />', render: () => <DatePicker dir="rtl" locale="ar" weekStartsOn={6} placeholder="اختر تاريخًا" /> },
    ],
    api: [
      { title: "DatePicker", description: "Mounts the calendar on first open and keeps the selected month when closed. Supply a name to write an ISO date or ISO range to a form.", rows: [
        ["mode", '"single" | "range"', '"single"'], ["value", "Date | DateRange | ReadonlySignal", "-"],
        ["defaultValue", "Date | DateRange", "-"], ["onValueChange", "Selection callback for the mode", "-"],
        ["captionLayout", '"buttons" | "months" | "years" | "label"', '"buttons"'],
        ["name", "string", "-"], ["placeholder", "string", '"Pick a date"'], ["disabled", "boolean", "false"], ["disabledDates", "readonly Date[] | ((date: Date) => boolean)", "-"],
      ] },
    ],
  },
];

function sectionId(title: string) {
  if (title === "Persian / Hijri / Jalali Calendar") return "persian--hijri--jalali-calendar";
  if (title === "Selected Date (With TimeZone)") return "selected-date-with-timezone";
  return title.toLowerCase().replaceAll(" ", "-");
}

function DateComponentPage({ doc }: { doc: DateDoc }) {
  const { slug, title, description, imports, body, api = [], code } = doc;
  return <ComponentPageLayout slug={slug} title={title} description={description} previewCode={code} preview={doc.preview()}
    sections={["Installation", "Usage", ...body.map(({ title }) => title), "API Reference", ...api.map(({ title }) => title)]}
    sectionIdOverrides={Object.fromEntries(body.map(({ title }) => [title, sectionId(title)]))}>
    <SectionHeading id="usage">Usage</SectionHeading>
    <CodeBlock code={`import { ${imports} } from "@/components/ui/${slug}";\n\n${code}`} copyable variant="muted" />
    {body.map((entry) => <section key={entry.title}>
      <SectionHeading id={sectionId(entry.title)}>{entry.title}</SectionHeading>
      {"render" in entry ? <Preview code={entry.code} className="mt-3">{entry.render()}</Preview> : <p class="pt-2 text-sm leading-6 text-muted-foreground">{entry.body}</p>}
    </section>)}
    <SectionHeading id="api-reference">API Reference</SectionHeading>
    {api.map((entry) => <ApiSection key={entry.title} id={sectionId(entry.title)} {...entry} />)}
  </ComponentPageLayout>;
}

export const dateComponentDocs: readonly ComponentDoc[] = dateDocs;
export const dateComponentPages: Record<string, () => JSX.Element> = Object.fromEntries(dateDocs.map((doc) => [doc.slug, () => <DateComponentPage doc={doc} />]));
