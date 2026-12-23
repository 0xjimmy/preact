import { distribution } from "../../site/config";
import { useComputed, useSignal } from "@preact/signals";
import type { ComponentChildren, JSX } from "preact";
// prettier-ignore
import { Badge, Button, ButtonGroup, Checkbox, CodeBlock, Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet, Input, InputGroup, InputGroupAddon, InputGroupInput, Label, NativeSelect, NativeSelectOption, NativeSelectOptGroup, RadioGroup, RadioGroupItem, RangeSlider, type SliderRangeValue, Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue, Slider, Switch, Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow, Textarea } from "@0xjimmy/preact-ui-components";
import { ApiSection, ComponentPageLayout } from "../component-page-layout";
import { Preview, SectionHeading } from "../../site/page";

function ExampleSection({ id, children, code, description }: { id: string; children: ComponentChildren; code: string; description: string }) {
  const heading = id === "rtl" ? "RTL" : id.replaceAll("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
  return (
    <section>
      <SectionHeading id={id}>{heading}</SectionHeading>
      <p class="mt-3 text-sm leading-5 text-muted-foreground">{description}</p>
      <Preview code={code} minHeight="min-h-40" className="mt-4 mb-10">
        {children}
      </Preview>
    </section>
  );
}

type FormExample = { description: string; code: string; preview: ComponentChildren };

type FormPageProps = {
  slug: string;
  title: string;
  description: string;
  code: string;
  preview: ComponentChildren;
  rtlPreview: ComponentChildren;
  apis: readonly { title: string; description: string; rows: readonly (readonly [string, string, string])[] }[];
};

function FormPage({ slug, title, description, code, preview, rtlPreview, apis }: FormPageProps) {
  const examples = formExamples[slug] ?? {};
  const titles = Object.keys(examples);
  const sections = ["Usage", ...titles, "API Reference", ...apis.map(({ title }) => title)];
  return (
    <ComponentPageLayout
      slug={slug}
      title={title}
      description={description}
      sections={sections}
      sectionIdOverrides={slug === "field" ? { FieldSet: "fieldset-1" } : undefined}
      previewCode={code}
      preview={preview}
    >
      <SectionHeading id="usage">Usage</SectionHeading>
      <CodeBlock variant="muted" className="mt-3 mb-10" code={code.split("\n\n")[0] ?? ""} />
      {Object.entries(examples).map(([section, entry]) => (
        <ExampleSection key={section} id={section.toLowerCase().replaceAll(" ", "-")} description={entry.description} code={formatExampleCode(entry.code)}>
          {section === "RTL" ? rtlPreview : entry.preview}
        </ExampleSection>
      ))}
      <SectionHeading id="api-reference">API Reference</SectionHeading>
      {apis.map((api) => (
        <ApiSection key={api.title} id={slug === "field" && api.title === "FieldSet" ? "fieldset-1" : api.title.toLowerCase().replaceAll(" ", "")} {...api} />
      ))}
    </ComponentPageLayout>
  );
}

const checkboxCode = formatExampleCode("<Label><Checkbox defaultChecked /> Accept terms and conditions</Label>");
function CheckboxPage() {
  const preview = (
    <Label>
      <Checkbox defaultChecked /> Accept terms and conditions
    </Label>
  );
  // prettier-ignore
  return <FormPage slug="checkbox" title="Checkbox" description="A control that allows the user to select one or more items from a set."
    code={checkboxCode}
    preview={preview}
    rtlPreview={<Label dir="rtl"><Checkbox defaultChecked /> أوافق على الشروط والأحكام</Label>}
    apis={[{ title: "Checkbox", description: "The Checkbox component accepts native input props and signal-backed checked state.", rows: [["checked", "boolean | ReadonlySignal<boolean>", "-"], ["defaultChecked", "boolean", "false"], ["onCheckedChange", "(checked: boolean) => void", "-"], ["disabled", "boolean", "false"], ["required", "boolean", "false"]] }]} />;
}

const inputCode = `import { Input } from "${distribution.packageName}";\n\n<Input type="email" placeholder="name@example.com" aria-label="Email address" />`;
function InputPage() {
  // prettier-ignore
  return <FormPage slug="input" title="Input" description="A text field that allows the user to enter and edit text."
    code={inputCode}
    preview={<Input type="email" placeholder="name@example.com" aria-label="Email address" />}
    rtlPreview={<div dir="rtl" class="w-full max-w-sm"><Input type="text" placeholder="اكتب هنا" aria-label="نص تجريبي" /></div>}
    apis={[{ title: "Input", description: "The Input component follows native input attributes.", rows: [["type", "HTMLInputTypeAttribute", "text"], ["value", "string", "-"], ["disabled", "boolean", "false"], ["required", "boolean", "false"], ["aria-invalid", "boolean", "false"]] }]} />;
}
function LabelPage() {
  // prettier-ignore
  return <FormPage slug="label" title="Label" description="A label that provides a name for a form control."
    code={`import { Input, Label } from "${distribution.packageName}";\n\n<Label for="email">Email</Label>\n<Input id="email" type="email" />`}
    preview={<div class="grid w-full max-w-sm gap-2"><Label for="email-demo">Email</Label><Input id="email-demo" type="email" placeholder="name@example.com" /></div>}
    rtlPreview={<div dir="rtl" class="grid w-full max-w-sm gap-2"><Label for="name-rtl">الاسم</Label><Input id="name-rtl" placeholder="الاسم الكامل" /></div>}
    apis={[{ title: "Label", description: "The Label component follows native label attributes.", rows: [["for", "string", "-"], ["htmlFor", "string", "-"], ["class", "string", "-"]] }]} />;
}
function TextareaPage() {
  // prettier-ignore
  return <FormPage slug="textarea" title="Textarea" description="A multi-line text field that allows the user to enter and edit text."
    code={`import { Textarea } from "${distribution.packageName}";\n\n<Textarea placeholder="Tell us a little bit about yourself" aria-label="About you" class="max-w-sm" rows={4} />`}
    preview={<Textarea placeholder="Tell us a little bit about yourself" aria-label="About you" class="max-w-sm" rows={4} />}
    rtlPreview={<div dir="rtl" class="w-full max-w-sm"><Textarea placeholder="اكتب رسالتك هنا" aria-label="رسالتك" rows={4} /></div>}
    apis={[{ title: "Textarea", description: "The Textarea component follows native textarea attributes.", rows: [["value", "string", "-"], ["rows", "number", "-"], ["disabled", "boolean", "false"], ["required", "boolean", "false"], ["aria-invalid", "boolean", "false"]] }]} />;
}

function NativeSelectPage() {
  // prettier-ignore
  return <FormPage slug="native-select" title="Native Select" description="A styled native select control for choosing one option from a list."
    code={`import { NativeSelect, NativeSelectOption } from "${distribution.packageName}";\n\n<NativeSelect aria-label="Choose a fruit" defaultValue="apple" class="max-w-sm">\n  <NativeSelectOption value="">Select a fruit</NativeSelectOption>\n  <NativeSelectOption value="apple">Apple</NativeSelectOption>\n  <NativeSelectOption value="banana">Banana</NativeSelectOption>\n  <NativeSelectOption value="blueberry">Blueberry</NativeSelectOption>\n</NativeSelect>`}
    preview={<NativeSelect aria-label="Choose a fruit" defaultValue="apple" class="max-w-sm"><NativeSelectOption value="">Select a fruit</NativeSelectOption><NativeSelectOption value="apple">Apple</NativeSelectOption><NativeSelectOption value="banana">Banana</NativeSelectOption><NativeSelectOption value="blueberry">Blueberry</NativeSelectOption></NativeSelect>}
    rtlPreview={<NativeSelect dir="rtl" aria-label="اختر فاكهة" defaultValue="apple" class="max-w-sm"><NativeSelectOption value="">اختر فاكهة</NativeSelectOption><NativeSelectOption value="apple">تفاح</NativeSelectOption><NativeSelectOption value="banana">موز</NativeSelectOption><NativeSelectOption value="blueberry">توت أزرق</NativeSelectOption></NativeSelect>}
    apis={[{ title: "NativeSelect", description: "The NativeSelect component follows native select attributes and supports browser keyboard behavior.", rows: [["value", "string", "-"], ["defaultValue", "string", "-"], ["disabled", "boolean", "false"], ["required", "boolean", "false"]] }, { title: "NativeSelectOption", description: "The NativeSelectOption component follows native option attributes.", rows: [["value", "string", "-"], ["disabled", "boolean", "false"]] }, { title: "NativeSelectOptGroup", description: "The NativeSelectOptGroup component follows native optgroup attributes.", rows: [["label", "string", "-"], ["disabled", "boolean", "false"]] }]} />;
}

function RadioPage() {
  // prettier-ignore
  return <FormPage slug="radio-group" title="Radio Group" description="A set of checkable buttons where no more than one can be checked at a time."
    code={`import { RadioGroup, RadioGroupItem } from "${distribution.packageName}";\n\n<RadioGroup name="layout" aria-label="Layout" defaultValue="comfortable">\n  <label><RadioGroupItem value="default" /> Default</label>\n  <label><RadioGroupItem value="comfortable" /> Comfortable</label>\n  <label><RadioGroupItem value="compact" /> Compact</label>\n</RadioGroup>`}
    preview={<RadioGroup defaultValue="comfortable" aria-label="Layout" name="layout" class="gap-3"><label class="flex items-center gap-2 text-sm"><RadioGroupItem value="default" /> Default</label><label class="flex items-center gap-2 text-sm"><RadioGroupItem value="comfortable" /> Comfortable</label><label class="flex items-center gap-2 text-sm"><RadioGroupItem value="compact" /> Compact</label></RadioGroup>}
    rtlPreview={<RadioGroup dir="rtl" aria-label="التخطيط" defaultValue="comfortable" name="plan-rtl" class="gap-3"><label class="flex items-center gap-2 text-sm"><RadioGroupItem value="basic" /> أساسي</label><label class="flex items-center gap-2 text-sm"><RadioGroupItem value="comfortable" /> مريح</label><label class="flex items-center gap-2 text-sm"><RadioGroupItem value="compact" /> مضغوط</label></RadioGroup>}
    apis={[{ title: "RadioGroup", description: "The RadioGroup component groups native radio controls and exposes a controlled value.", rows: [["value", "string | ReadonlySignal<string>", "-"], ["defaultValue", "string", "\"\""], ["onValueChange", "(value: string) => void", "-"], ["name", "string", "radio-group"]] }, { title: "RadioGroupItem", description: "The RadioGroupItem component accepts native radio input props.", rows: [["value", "string", "required"], ["disabled", "boolean", "false"]] }]} />;
}

function SelectPage() {
  const fruit = useSignal("");
  // prettier-ignore
  return <FormPage slug="select" title="Select" description="Displays a list of options for the user to pick from, triggered by a button."
    code={`import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "${distribution.packageName}";\n\n<Select name="fruit">\n  <SelectTrigger aria-label="Fruit"><SelectValue placeholder="Select a fruit" /></SelectTrigger>\n  <SelectContent>\n    <SelectItem value="apple">Apple</SelectItem>\n    <SelectItem value="banana">Banana</SelectItem>\n  </SelectContent>\n</Select>`}
    preview={<div class="w-full max-w-sm"><Select value={fruit} name="fruit"><SelectTrigger aria-label="Fruit"><SelectValue placeholder="Select a fruit" /></SelectTrigger><SelectContent><SelectGroup><SelectLabel>Fruits</SelectLabel><SelectItem value="apple">Apple</SelectItem><SelectItem value="banana">Banana</SelectItem><SelectItem value="blueberry">Blueberry</SelectItem><SelectItem value="grapes">Grapes</SelectItem></SelectGroup></SelectContent></Select></div>}
    rtlPreview={<div dir="rtl" class="w-full max-w-sm"><Select defaultValue="apple" name="fruit-rtl"><SelectTrigger aria-label="فاكهة"><SelectValue placeholder="اختر فاكهة" /></SelectTrigger><SelectContent><SelectGroup><SelectLabel>الفواكه</SelectLabel><SelectItem value="apple">تفاح</SelectItem><SelectItem value="banana">موز</SelectItem><SelectItem value="blueberry">توت أزرق</SelectItem><SelectItem value="grapes">عنب</SelectItem></SelectGroup></SelectContent></Select></div>}
    apis={[{ title: "Select", description: "The Select component accepts a value or signal and renders its selected item label.", rows: [["value", "string | ReadonlySignal<string>", "-"], ["defaultValue", "string", "\"\""], ["onValueChange", "(value: string) => void", "-"], ["name", "string", "-"], ["disabled", "boolean", "false"]] }, ...["SelectTrigger", "SelectValue", "SelectContent", "SelectGroup", "SelectLabel", "SelectItem"].map((title) => ({ title, description: `The ${title} component is a part of the composed Select control.`, rows: [["class", "string", "-"], ["children", "ComponentChildren", "-"]] as const }))]} />;
}

function SliderPage() {
  const amount = useSignal(50);
  const rtlAmount = useSignal(65);
  // prettier-ignore
  return <FormPage slug="slider" title="Slider" description="An input where the user selects a value from within a given range."
    code={`import { useSignal } from "@preact/signals";
import { Slider } from "${distribution.packageName}";

function Example() {
  const amount = useSignal(50);
  return <div class="grid w-full max-w-sm gap-3">
    <Slider value={amount} aria-label="Volume" />
    <output class="text-sm text-muted-foreground">{amount}%</output>
  </div>;
}`}
    preview={<div class="grid w-full max-w-sm gap-3"><Slider value={amount} aria-label="Volume" /><output class="text-sm text-muted-foreground">{amount}%</output></div>}
    rtlPreview={<div dir="rtl" class="grid w-full max-w-sm gap-3"><Label for="volume-rtl">مستوى الصوت</Label><Slider id="volume-rtl" value={rtlAmount} max={100} aria-label="مستوى الصوت" /><output class="text-sm text-muted-foreground">{rtlAmount}%</output></div>}
    apis={[{ title: "Slider", description: "The Slider component follows native range input attributes and emits a numeric value.", rows: [["value", "number | ReadonlySignal<number>", "-"], ["defaultValue", "number", "0"], ["onValueChange", "(value: number) => void", "-"], ["min", "number", "0"], ["max", "number", "100"], ["step", "number", "1"]] }]} />;
}

function SwitchPage() {
  // prettier-ignore
  return <FormPage slug="switch" title="Switch" description="A control that allows the user to toggle between checked and not checked."
    code={formatExampleCode("<Label><Switch /> Airplane Mode</Label>")}
    preview={<Label><Switch /> Airplane Mode</Label>}
    rtlPreview={<div dir="rtl" class="flex items-center gap-3"><Label for="airplane-mode-rtl">وضع الطيران</Label><Switch defaultChecked id="airplane-mode-rtl" /></div>}
    apis={[{ title: "Switch", description: "The Switch component follows native checkbox props and exposes a switch role.", rows: [["checked", "boolean | ReadonlySignal<boolean>", "-"], ["defaultChecked", "boolean", "false"], ["onCheckedChange", "(checked: boolean) => void", "-"], ["disabled", "boolean", "false"], ["size", '"default" | "sm"', '"default"']] }]} />;
}

function FieldPage() {
  const submitted = useSignal(false);
  // prettier-ignore
  return <FormPage slug="field" title="Field" description="A set of components for building accessible form fields."
    code={`import { Field, FieldDescription, FieldLabel, Input } from "${distribution.packageName}";\n\n<Field>\n  <FieldLabel for="email-field">Email</FieldLabel>\n  <Input id="email-field" type="email" />\n  <FieldDescription>We will never share your email.</FieldDescription>\n</Field>`}
    preview={<form class="grid w-full max-w-sm gap-4" onSubmit={(event) => { event.preventDefault(); submitted.value = true; }}><Field><FieldLabel for="field-email">Email</FieldLabel><Input id="field-email" type="email" required placeholder="name@example.com" aria-describedby="field-email-help" /><FieldDescription id="field-email-help">We will never share your email.</FieldDescription></Field><Button class="w-fit" type="submit">Submit</Button><output class="text-sm text-muted-foreground">{submitted.value ? "Email validated." : ""}</output></form>}
    rtlPreview={<div dir="rtl" class="w-full max-w-sm"><Field><FieldLabel for="field-name-rtl">البريد الإلكتروني</FieldLabel><Input id="field-name-rtl" type="email" placeholder="name@example.com" /><FieldDescription>لن نشارك بريدك الإلكتروني.</FieldDescription></Field></div>}
    apis={[{ title: "Field", description: "The Field component groups a label, control, description and errors.", rows: [["orientation", "\"vertical\" | \"horizontal\"", "vertical"], ["class", "string", "-"]] }, { title: "FieldSet", description: "The FieldSet component groups related form controls.", rows: [["disabled", "boolean", "false"], ["class", "string", "-"]] }, { title: "FieldLegend", description: "The FieldLegend component labels a fieldset.", rows: [["variant", "\"legend\" | \"label\"", "legend"]] }, { title: "FieldGroup", description: "The FieldGroup component lays out a group of fields.", rows: [["class", "string", "-"]] }, { title: "FieldLabel", description: "The FieldLabel component labels an associated control.", rows: [["for", "string", "-"]] }, { title: "FieldContent", description: "The FieldContent component aligns field text and controls.", rows: [["class", "string", "-"]] }, { title: "FieldDescription", description: "The FieldDescription component provides help text for a field.", rows: [["class", "string", "-"]] }, { title: "FieldError", description: "The FieldError component displays validation errors.", rows: [["role", "\"alert\"", "alert"]] }]} />;
}

function formatExampleCode(code: string): string {
  if (code.startsWith("import ")) return code;
  const components = new Set([...code.matchAll(/<([A-Z][a-zA-Z]+)\b/g)].map((match) => match[1]).filter((name): name is string => name !== undefined && name !== "ExampleForm"));
  if (!code.includes("<ExampleForm")) {
    return `import { ${[...components].join(", ")} } from "${distribution.packageName}";\n\n${code}`;
  }
  const customButton = code.includes('submitLabel=""');
  const messageButton = code.includes('submitLabel="Send message"');
  const fields = code.replace(/<ExampleForm(?: submitLabel="[^"]*")?>/, "").replace("</ExampleForm>", "");
  const button = customButton ? "" : `\n      <Button type="submit">${messageButton ? "Send message" : "Submit"}</Button>`;
  components.add("Button");
  return `import { useSignal } from "@preact/signals";
import { ${[...components].join(", ")} } from "${distribution.packageName}";

function Example() {
  const submitted = useSignal(false);
  return (
    <form onSubmit={(event) => {
      event.preventDefault();
      submitted.value = true;
    }}>
      ${fields}${button}
      <output>{submitted.value ? "Form validated." : ""}</output>
    </form>
  );
}`;
}

function ExampleForm({ children, submitLabel = "Submit" }: { children: ComponentChildren; submitLabel?: string }) {
  const submitted = useSignal(false);
  return (
    <form
      class="grid w-full max-w-sm gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        submitted.value = true;
      }}
      onInput={() => {
        submitted.value = false;
      }}
    >
      {children}
      {submitLabel !== "" && (
        <Button type="submit" class="w-fit">
          {submitLabel}
        </Button>
      )}
      <output class="text-sm text-muted-foreground">{submitted.value ? "Form validated." : ""}</output>
    </form>
  );
}

function RangeBoundsExample() {
  const bounds = useSignal<SliderRangeValue>([25, 75]);
  const summary = useComputed(() => bounds.value.join(" to "));
  return (
    <FieldSet class="w-full max-w-sm">
      <FieldLegend>Price range</FieldLegend>
      <RangeSlider aria-label="Price limits" value={bounds} />
      <output class="text-sm text-muted-foreground">{summary}</output>
    </FieldSet>
  );
}

function ControlledSliderExample() {
  const value = useSignal(25);
  return (
    <Field class="max-w-sm">
      <FieldLabel for="slider-controlled">Brightness</FieldLabel>
      <Slider id="slider-controlled" max={100} value={value} />
      <output class="text-sm text-muted-foreground">{value}%</output>
      <Button
        type="button"
        size="sm"
        variant="outline"
        class="w-fit"
        onClick={() => {
          value.value = 25;
        }}
      >
        Reset
      </Button>
    </Field>
  );
}

function rtl(code: string): FormExample {
  return example("The control follows the text direction of its parent element.", code, null);
}

function example(description: string, code: string, preview: ComponentChildren): FormExample {
  return { description, code, preview };
}

// Keep each displayed snippet beside its live JSX. RTL uses the page's signal-backed preview.
// prettier-ignore
const formExamples: Readonly<Record<string, Readonly<Record<string, FormExample>>>> = {
  "checkbox": {
    "Checked State": example("Compare the initial checked and unchecked states. Toggle either option.",
      '<div class="grid gap-3"><Label><Checkbox defaultChecked /> Checked</Label><Label><Checkbox /> Unchecked</Label></div>',
      <div class="grid gap-3"><Label><Checkbox defaultChecked /> Checked</Label><Label><Checkbox /> Unchecked</Label></div>),
    "Invalid State": example("Associate the invalid control with the error text.",
      '<Field data-invalid><Label><Checkbox aria-invalid="true" aria-describedby="checkbox-terms-error" /> Accept the terms</Label><FieldError id="checkbox-terms-error">Accept the terms to continue.</FieldError></Field>',
      <Field data-invalid><Label><Checkbox aria-invalid="true" aria-describedby="checkbox-terms-error" /> Accept the terms</Label><FieldError id="checkbox-terms-error">Accept the terms to continue.</FieldError></Field>),
    "Basic": example("Select or clear the option.",
      '<Label><Checkbox /> Show completed tasks</Label>',
      <Label><Checkbox /> Show completed tasks</Label>),
    "Description": example("Give the option a name and a separate description.",
      '<Field><Label><Checkbox aria-describedby="checkbox-release-help" /> Email me about new releases</Label><FieldDescription id="checkbox-release-help">Receive one message for each release.</FieldDescription></Field>',
      <Field><Label><Checkbox aria-describedby="checkbox-release-help" /> Email me about new releases</Label><FieldDescription id="checkbox-release-help">Receive one message for each release.</FieldDescription></Field>),
    "Disabled": example("Disabled choices retain their checked state.",
      '<div class="grid gap-3"><Label><Checkbox disabled defaultChecked /> Included</Label><Label><Checkbox disabled /> Not available</Label></div>',
      <div class="grid gap-3"><Label><Checkbox disabled defaultChecked /> Included</Label><Label><Checkbox disabled /> Not available</Label></div>),
    "Group": example("Select more than one notification channel.",
      '<FieldSet class="w-full max-w-sm"><FieldLegend>Notifications</FieldLegend><FieldGroup><Label><Checkbox defaultChecked /> Email</Label><Label><Checkbox /> Text message</Label><Label><Checkbox /> In-app alerts</Label></FieldGroup></FieldSet>',
      <FieldSet class="w-full max-w-sm"><FieldLegend>Notifications</FieldLegend><FieldGroup><Label><Checkbox defaultChecked /> Email</Label><Label><Checkbox /> Text message</Label><Label><Checkbox /> In-app alerts</Label></FieldGroup></FieldSet>),
    "Table": example("Select individual rows without changing the other rows.",
      '<Table><TableCaption>Project access</TableCaption><TableBody><TableRow><TableCell><Checkbox aria-label="Select Design" /></TableCell><TableHead scope="row">Design</TableHead></TableRow></TableBody></Table>',
      <div class="w-full max-w-sm"><Table><TableCaption class="mt-0 mb-2 caption-top text-start font-medium">Project access</TableCaption><TableHeader><TableRow><TableHead scope="col">Select</TableHead><TableHead scope="col">Project</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell><Checkbox aria-label="Select Design" /></TableCell><TableHead scope="row" class="font-normal">Design</TableHead></TableRow><TableRow><TableCell><Checkbox aria-label="Select Website" defaultChecked /></TableCell><TableHead scope="row" class="font-normal">Website</TableHead></TableRow></TableBody></Table></div>),
    RTL: rtl('<Label dir="rtl"><Checkbox defaultChecked /> أوافق على الشروط والأحكام</Label>'),
  },
  "input": {
    "Basic": example("Enter plain text.",
      '<Input class="max-w-sm" aria-label="Project name" placeholder="Project name" />',
      <Input class="max-w-sm" aria-label="Project name" placeholder="Project name" />),
    "Field": example("Associate the input with a label and help text.",
      '<Field><FieldLabel for="input-field-email">Work email</FieldLabel><Input id="input-field-email" type="email" aria-describedby="input-field-help" /><FieldDescription id="input-field-help">Use your work email address.</FieldDescription></Field>',
      <Field><FieldLabel for="input-field-email">Work email</FieldLabel><Input id="input-field-email" type="email" aria-describedby="input-field-help" /><FieldDescription id="input-field-help">Use your work email address.</FieldDescription></Field>),
    "Field Group": example("Place related fields in one group.",
      '<FieldGroup class="max-w-sm"><Field><FieldLabel for="input-group-name">Name</FieldLabel><Input id="input-group-name" autoComplete="name" /></Field><Field><FieldLabel for="input-group-email">Email</FieldLabel><Input id="input-group-email" type="email"  /></Field></FieldGroup>',
      <FieldGroup class="max-w-sm"><Field><FieldLabel for="input-group-name">Name</FieldLabel><Input id="input-group-name" autoComplete="name" /></Field><Field><FieldLabel for="input-group-email">Email</FieldLabel><Input id="input-group-email" type="email"  /></Field></FieldGroup>),
    "Disabled": example("A disabled field cannot receive focus or accept edits.",
      '<Input class="max-w-sm" aria-label="Locked account name" value="demo-account" disabled />',
      <Input class="max-w-sm" aria-label="Locked account name" value="demo-account" disabled />),
    "Invalid": example("Use aria-invalid with a message that tells the reader what to fix.",
      '<Field><FieldLabel for="input-invalid-email">Email</FieldLabel><Input id="input-invalid-email" type="email" value="name@" aria-invalid="true" aria-describedby="input-invalid-error" /><FieldError id="input-invalid-error">Enter a complete email address.</FieldError></Field>',
      <Field><FieldLabel for="input-invalid-email">Email</FieldLabel><Input id="input-invalid-email" type="email" value="name@" aria-invalid="true" aria-describedby="input-invalid-error" /><FieldError id="input-invalid-error">Enter a complete email address.</FieldError></Field>),
    "File": example("The browser opens its native file picker.",
      '<Field class="max-w-sm"><FieldLabel for="input-file">Profile photo</FieldLabel><Input id="input-file" type="file" accept="image/*" /></Field>',
      <Field class="max-w-sm"><FieldLabel for="input-file">Profile photo</FieldLabel><Input id="input-file" type="file" accept="image/*" /></Field>),
    "Inline": example("Put a short label beside its control.",
      '<Field orientation="horizontal" class="max-w-sm"><FieldLabel for="input-inline">Quantity</FieldLabel><Input id="input-inline" type="number" min={1} defaultValue={1} class="max-w-24" /></Field>',
      <Field orientation="horizontal" class="max-w-sm"><FieldLabel for="input-inline">Quantity</FieldLabel><Input id="input-inline" type="number" min={1} defaultValue={1} class="max-w-24" /></Field>),
    "Grid": example("Use a grid for fields that share a row.",
      '<FieldGroup class="grid max-w-sm grid-cols-2"><Field><FieldLabel for="input-first">First name</FieldLabel><Input id="input-first" autoComplete="given-name" /></Field><Field><FieldLabel for="input-last">Last name</FieldLabel><Input id="input-last" autoComplete="family-name" /></Field></FieldGroup>',
      <FieldGroup class="grid max-w-sm grid-cols-2"><Field><FieldLabel for="input-first">First name</FieldLabel><Input id="input-first" autoComplete="given-name" /></Field><Field><FieldLabel for="input-last">Last name</FieldLabel><Input id="input-last" autoComplete="family-name" /></Field></FieldGroup>),
    "Required": example("Submit without an email to see native required-field validation.",
      '<ExampleForm><Field><FieldLabel for="input-required">Email (required)</FieldLabel><Input id="input-required" type="email" name="email" required /></Field></ExampleForm>',
      <ExampleForm><Field><FieldLabel for="input-required">Email (required)</FieldLabel><Input id="input-required" type="email" name="email" required /></Field></ExampleForm>),
    "Badge": example("Use a badge to mark a field as optional.",
      '<Field class="max-w-sm"><div class="flex items-center gap-2"><FieldLabel for="input-company">Company</FieldLabel><Badge variant="secondary">Optional</Badge></div><Input id="input-company" autoComplete="organization" /></Field>',
      <Field class="max-w-sm"><div class="flex items-center gap-2"><FieldLabel for="input-company">Company</FieldLabel><Badge variant="secondary">Optional</Badge></div><Input id="input-company" autoComplete="organization" /></Field>),
    "Input Group": example("Place supporting text next to an input.",
      '<InputGroup class="max-w-sm"><InputGroupAddon>https://</InputGroupAddon><InputGroupInput aria-label="Website domain" placeholder="example.com" /></InputGroup>',
      <InputGroup class="max-w-sm"><InputGroupAddon>https://</InputGroupAddon><InputGroupInput aria-label="Website domain" placeholder="example.com" /></InputGroup>),
    "Button Group": example("Group the input and its submit action.",
      '<ExampleForm submitLabel=""><ButtonGroup class="w-full"><Input aria-label="Search terms" name="query" placeholder="Search terms" required /><Button type="submit">Search</Button></ButtonGroup></ExampleForm>',
      <ExampleForm submitLabel=""><ButtonGroup class="w-full"><Input aria-label="Search terms" name="query" placeholder="Search terms" required /><Button type="submit">Search</Button></ButtonGroup></ExampleForm>),
    "Form": example("Validate and submit a field. This example does not send data.",
      '<ExampleForm><Field><FieldLabel for="input-contact">Contact email</FieldLabel><Input id="input-contact" name="email" type="email" required /></Field></ExampleForm>',
      <ExampleForm><Field><FieldLabel for="input-contact">Contact email</FieldLabel><Input id="input-contact" name="email" type="email" required /></Field></ExampleForm>),
    RTL: rtl("<div dir=\"rtl\" class=\"w-full max-w-sm\"><Input type=\"text\" placeholder=\"اكتب هنا\" aria-label=\"نص تجريبي\" /></div>"),
  },
  "label": {
    "Label in Field": example("Click the label to focus the input.",
      '<Field class="max-w-sm"><Label for="label-field">Display name</Label><Input id="label-field" aria-describedby="label-field-help" /><FieldDescription id="label-field-help">Other members can see this name.</FieldDescription></Field>',
      <Field class="max-w-sm"><Label for="label-field">Display name</Label><Input id="label-field" aria-describedby="label-field-help" /><FieldDescription id="label-field-help">Other members can see this name.</FieldDescription></Field>),
    RTL: rtl("<div dir=\"rtl\" class=\"grid w-full max-w-sm gap-2\"><Label for=\"name-rtl\">الاسم</Label><Input id=\"name-rtl\" placeholder=\"الاسم الكامل\" /></div>"),
  },
  "radio-group": {
    "Composition": example("RadioGroup gives the items a shared name. Select either view.",
      '<RadioGroup name="radio-group-composition" class="w-full max-w-sm" defaultValue="standard"><label class="flex items-start gap-2 text-sm"><RadioGroupItem value="standard"  /><span>List</span></label><label class="flex items-start gap-2 text-sm"><RadioGroupItem value="grid"  /><span>Grid</span></label></RadioGroup>',
      <RadioGroup name="radio-group-composition" class="w-full max-w-sm" defaultValue="standard"><label class="flex items-start gap-2 text-sm"><RadioGroupItem value="standard"  /><span>List</span></label><label class="flex items-start gap-2 text-sm"><RadioGroupItem value="grid"  /><span>Grid</span></label></RadioGroup>),
    "Description": example("Add a short description below each option.",
      '<RadioGroup name="radio-group-description" class="w-full max-w-sm" defaultValue="standard"><label class="flex items-start gap-2 text-sm"><RadioGroupItem value="standard"  /><span>Standard<span class="block text-muted-foreground">Ships in three days.</span></span></label><label class="flex items-start gap-2 text-sm"><RadioGroupItem value="express"  /><span>Express<span class="block text-muted-foreground">Ships the next day.</span></span></label></RadioGroup>',
      <RadioGroup name="radio-group-description" class="w-full max-w-sm" defaultValue="standard"><label class="flex items-start gap-2 text-sm"><RadioGroupItem value="standard"  /><span>Standard<span class="block text-muted-foreground">Ships in three days.</span></span></label><label class="flex items-start gap-2 text-sm"><RadioGroupItem value="express"  /><span>Express<span class="block text-muted-foreground">Ships the next day.</span></span></label></RadioGroup>),
    "Choice Card": example("Click anywhere in a card to select its option.",
      '<RadioGroup name="radio-group-choice-card" class="w-full max-w-sm" defaultValue="standard"><label class="flex cursor-pointer items-start gap-3 rounded-lg border p-3 has-[:checked]:border-primary has-[:checked]:bg-accent"><RadioGroupItem value="standard" /><span class="text-sm">Starter<span class="block text-xs text-muted-foreground">For individual projects.</span></span></label><label class="flex cursor-pointer items-start gap-3 rounded-lg border p-3 has-[:checked]:border-primary has-[:checked]:bg-accent"><RadioGroupItem value="team" /><span class="text-sm">Team<span class="block text-xs text-muted-foreground">For shared projects.</span></span></label></RadioGroup>',
      <RadioGroup name="radio-group-choice-card" class="w-full max-w-sm" defaultValue="standard"><label class="flex cursor-pointer items-start gap-3 rounded-lg border p-3 has-[:checked]:border-primary has-[:checked]:bg-accent"><RadioGroupItem value="standard" /><span class="text-sm">Starter<span class="block text-xs text-muted-foreground">For individual projects.</span></span></label><label class="flex cursor-pointer items-start gap-3 rounded-lg border p-3 has-[:checked]:border-primary has-[:checked]:bg-accent"><RadioGroupItem value="team" /><span class="text-sm">Team<span class="block text-xs text-muted-foreground">For shared projects.</span></span></label></RadioGroup>),
    "Fieldset": example("Give the group a visible legend.",
      '<FieldSet class="w-full max-w-sm"><FieldLegend>Contact method</FieldLegend><FieldGroup><RadioGroup name="radio-group-fieldset" class="w-full max-w-sm" defaultValue="standard"><label class="flex items-start gap-2 text-sm"><RadioGroupItem value="standard"  /><span>Email</span></label><label class="flex items-start gap-2 text-sm"><RadioGroupItem value="phone"  /><span>Phone</span></label></RadioGroup></FieldGroup></FieldSet>',
      <FieldSet class="w-full max-w-sm"><FieldLegend>Contact method</FieldLegend><FieldGroup><RadioGroup name="radio-group-fieldset" class="w-full max-w-sm" defaultValue="standard"><label class="flex items-start gap-2 text-sm"><RadioGroupItem value="standard"  /><span>Email</span></label><label class="flex items-start gap-2 text-sm"><RadioGroupItem value="phone"  /><span>Phone</span></label></RadioGroup></FieldGroup></FieldSet>),
    "Disabled": example("Available options can still be selected.",
      '<RadioGroup name="radio-group-disabled" class="w-full max-w-sm" defaultValue="standard"><label class="flex items-start gap-2 text-sm"><RadioGroupItem value="standard"  /><span>Available</span></label><label class="flex items-start gap-2 text-sm"><RadioGroupItem value="reserved" disabled /><span>Reserved</span></label></RadioGroup>',
      <RadioGroup name="radio-group-disabled" class="w-full max-w-sm" defaultValue="standard"><label class="flex items-start gap-2 text-sm"><RadioGroupItem value="standard"  /><span>Available</span></label><label class="flex items-start gap-2 text-sm"><RadioGroupItem value="reserved" disabled /><span>Reserved</span></label></RadioGroup>),
    "Invalid": example("Explain why the selected option cannot be used.",
      '<Field data-invalid><RadioGroup name="radio-group-invalid" class="w-full max-w-sm" defaultValue="standard"><label class="flex items-start gap-2 text-sm"><RadioGroupItem value="standard" aria-invalid="true" aria-describedby="radio-pickup-error" /><span>Pickup</span></label><label class="flex items-start gap-2 text-sm"><RadioGroupItem value="courier"  /><span>Courier</span></label></RadioGroup><FieldError id="radio-pickup-error">Pickup is not available at this address.</FieldError></Field>',
      <Field data-invalid><RadioGroup name="radio-group-invalid" class="w-full max-w-sm" defaultValue="standard"><label class="flex items-start gap-2 text-sm"><RadioGroupItem value="standard" aria-invalid="true" aria-describedby="radio-pickup-error" /><span>Pickup</span></label><label class="flex items-start gap-2 text-sm"><RadioGroupItem value="courier"  /><span>Courier</span></label></RadioGroup><FieldError id="radio-pickup-error">Pickup is not available at this address.</FieldError></Field>),
    RTL: rtl("<RadioGroup dir=\"rtl\" defaultValue=\"comfortable\" name=\"plan-rtl\" class=\"gap-3\"><label class=\"flex items-center gap-2 text-sm\"><RadioGroupItem value=\"basic\" /> أساسي</label><label class=\"flex items-center gap-2 text-sm\"><RadioGroupItem value=\"comfortable\" /> مريح</label><label class=\"flex items-center gap-2 text-sm\"><RadioGroupItem value=\"compact\" /> مضغوط</label></RadioGroup>"),
  },
  "switch": {
    "Description": example("Describe what changes when the switch is on.",
      '<Field><label class="flex items-center gap-2 text-sm"><Switch aria-describedby="switch-update-help" /> Automatic updates</label><FieldDescription id="switch-update-help">Install updates when the app is idle.</FieldDescription></Field>',
      <Field><label class="flex items-center gap-2 text-sm"><Switch aria-describedby="switch-update-help" /> Automatic updates</label><FieldDescription id="switch-update-help">Install updates when the app is idle.</FieldDescription></Field>),
    "Choice Card": example("Click the label or card to toggle this setting.",
      '<label class="flex cursor-pointer items-start gap-3 rounded-lg border p-3 has-[:checked]:border-primary has-[:checked]:bg-accent"><Switch /><span class="text-sm">Email alerts<span class="block text-xs text-muted-foreground">Receive an email when a task finishes.</span></span></label>',
      <label class="flex cursor-pointer items-start gap-3 rounded-lg border p-3 has-[:checked]:border-primary has-[:checked]:bg-accent"><Switch /><span class="text-sm">Email alerts<span class="block text-xs text-muted-foreground">Receive an email when a task finishes.</span></span></label>),
    "Disabled": example("Compare a locked-on setting and a locked-off setting.",
      '<div class="grid gap-3"><label class="flex items-center gap-2 text-sm"><Switch disabled defaultChecked /> Required safeguards</label><label class="flex items-center gap-2 text-sm"><Switch disabled /> Guest access</label></div>',
      <div class="grid gap-3"><label class="flex items-center gap-2 text-sm"><Switch disabled defaultChecked /> Required safeguards</label><label class="flex items-center gap-2 text-sm"><Switch disabled /> Guest access</label></div>),
    "Invalid": example("Pair the switch with its validation message.",
      '<Field data-invalid><label class="flex items-center gap-2 text-sm"><Switch aria-invalid="true" aria-describedby="switch-sync-error" /> Sync settings</label><FieldError id="switch-sync-error">Connect an account before you enable sync.</FieldError></Field>',
      <Field data-invalid><label class="flex items-center gap-2 text-sm"><Switch aria-invalid="true" aria-describedby="switch-sync-error" /> Sync settings</label><FieldError id="switch-sync-error">Connect an account before you enable sync.</FieldError></Field>),
    "Size": example("Set size to sm for a smaller switch.",
      '<div class="grid gap-3"><label class="flex items-center gap-2 text-sm"><Switch size="sm" /> Small</label><label class="flex items-center gap-2 text-sm"><Switch /> Default</label></div>',
      <div class="grid gap-3"><label class="flex items-center gap-2 text-sm"><Switch size="sm" /> Small</label><label class="flex items-center gap-2 text-sm"><Switch /> Default</label></div>),
    RTL: rtl("<div dir=\"rtl\" class=\"flex items-center gap-3\"><Label for=\"airplane-mode-rtl\">وضع الطيران</Label><Switch defaultChecked id=\"airplane-mode-rtl\" /></div>"),
  },
  "textarea": {
    "Field": example("Use a label and a separate description for longer input.",
      '<Field class="max-w-sm"><FieldLabel for="textarea-feedback">Feedback</FieldLabel><Textarea id="textarea-feedback" rows={3} aria-describedby="textarea-feedback-help" /><FieldDescription id="textarea-feedback-help">Tell us what to improve.</FieldDescription></Field>',
      <Field class="max-w-sm"><FieldLabel for="textarea-feedback">Feedback</FieldLabel><Textarea id="textarea-feedback" rows={3} aria-describedby="textarea-feedback-help" /><FieldDescription id="textarea-feedback-help">Tell us what to improve.</FieldDescription></Field>),
    "Disabled": example("Readers can see the value but cannot edit it.",
      '<Textarea class="max-w-sm" aria-label="Archived note" disabled value="This note is archived." rows={3} />',
      <Textarea class="max-w-sm" aria-label="Archived note" disabled value="This note is archived." rows={3} />),
    "Invalid": example("Give the reader a message that explains the error.",
      '<Field data-invalid class="max-w-sm"><FieldLabel for="textarea-invalid">Notes</FieldLabel><Textarea id="textarea-invalid" aria-invalid="true" aria-describedby="textarea-invalid-error" /><FieldError id="textarea-invalid-error">Add a note before you continue.</FieldError></Field>',
      <Field data-invalid class="max-w-sm"><FieldLabel for="textarea-invalid">Notes</FieldLabel><Textarea id="textarea-invalid" aria-invalid="true" aria-describedby="textarea-invalid-error" /><FieldError id="textarea-invalid-error">Add a note before you continue.</FieldError></Field>),
    "Button": example("Submit a message with the button. The example does not send data.",
      '<ExampleForm submitLabel="Send message"><Textarea name="message" aria-label="Message" placeholder="Write a message" rows={3} required /></ExampleForm>',
      <ExampleForm submitLabel="Send message"><Textarea name="message" aria-label="Message" placeholder="Write a message" rows={3} required /></ExampleForm>),
    RTL: rtl("<div dir=\"rtl\" class=\"w-full max-w-sm\"><Textarea placeholder=\"اكتب رسالتك هنا\" aria-label=\"رسالتك\" rows={4} /></div>"),
  },
  "field": {
    "Composition": example("Field connects the label, input and help text.",
      '<Field><FieldLabel for="field-composition">Work email</FieldLabel><Input id="field-composition" type="email" aria-describedby="field-composition-help" /><FieldDescription id="field-composition-help">Use your company address.</FieldDescription></Field>',
      <Field><FieldLabel for="field-composition">Work email</FieldLabel><Input id="field-composition" type="email" aria-describedby="field-composition-help" /><FieldDescription id="field-composition-help">Use your company address.</FieldDescription></Field>),
    "Anatomy": example("FieldContent keeps the title and description together.",
      '<Field orientation="horizontal"><Checkbox id="field-anatomy" aria-describedby="field-anatomy-help" /><FieldContent><FieldLabel for="field-anatomy">Release notes</FieldLabel><FieldDescription id="field-anatomy-help">Get a message for each release.</FieldDescription></FieldContent></Field>',
      <Field orientation="horizontal"><Checkbox id="field-anatomy" aria-describedby="field-anatomy-help" /><FieldContent><FieldLabel for="field-anatomy">Release notes</FieldLabel><FieldDescription id="field-anatomy-help">Get a message for each release.</FieldDescription></FieldContent></Field>),
    "Form": example("Collect related values in a native form.",
      '<ExampleForm><FieldGroup><Field><FieldLabel for="field-form-name">Full name</FieldLabel><Input id="field-form-name" name="name" required /></Field><Field><FieldLabel for="field-form-email">Contact email</FieldLabel><Input id="field-form-email" type="email" name="email" required /></Field></FieldGroup></ExampleForm>',
      <ExampleForm><FieldGroup><Field><FieldLabel for="field-form-name">Full name</FieldLabel><Input id="field-form-name" name="name" required /></Field><Field><FieldLabel for="field-form-email">Contact email</FieldLabel><Input id="field-form-email" type="email" name="email" required /></Field></FieldGroup></ExampleForm>),
    "Input": example("Use a text field for a short value.",
      '<Field class="max-w-sm"><FieldLabel for="field-project">Project name</FieldLabel><Input id="field-project" placeholder="Project name" /></Field>',
      <Field class="max-w-sm"><FieldLabel for="field-project">Project name</FieldLabel><Input id="field-project" placeholder="Project name" /></Field>),
    "Textarea": example("Use rows to give longer text more space.",
      '<Field class="max-w-sm"><FieldLabel for="field-bio">Biography</FieldLabel><Textarea id="field-bio" rows={3} /></Field>',
      <Field class="max-w-sm"><FieldLabel for="field-bio">Biography</FieldLabel><Textarea id="field-bio" rows={3} /></Field>),
    "Select": example("Choose one value from a list.",
      '<Field class="max-w-sm"><FieldLabel for="field-timezone">Time zone</FieldLabel><Select name="field-timezone" defaultValue="utc"><SelectTrigger id="field-timezone"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="utc">UTC</SelectItem><SelectItem value="nz">Pacific/Auckland</SelectItem></SelectContent></Select></Field>',
      <Field class="max-w-sm"><FieldLabel for="field-timezone">Time zone</FieldLabel><Select name="field-timezone" defaultValue="utc"><SelectTrigger id="field-timezone"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="utc">UTC</SelectItem><SelectItem value="nz">Pacific/Auckland</SelectItem></SelectContent></Select></Field>),
    "Slider": example("Adjust the volume with the pointer or arrow keys.",
      '<Field class="max-w-sm"><FieldLabel for="field-volume">Volume</FieldLabel><Slider id="field-volume" defaultValue={40} max={100} /></Field>',
      <Field class="max-w-sm"><FieldLabel for="field-volume">Volume</FieldLabel><Slider id="field-volume" defaultValue={40} max={100} /></Field>),
    "Fieldset": example("A fieldset groups controls under a legend.",
      '<FieldSet class="w-full max-w-sm"><FieldLegend>Billing address</FieldLegend><FieldGroup><Field><FieldLabel for="field-street">Street</FieldLabel><Input id="field-street" autoComplete="street-address" /></Field><Field><FieldLabel for="field-code">Postal code</FieldLabel><Input id="field-code" autoComplete="postal-code" /></Field></FieldGroup></FieldSet>',
      <FieldSet class="w-full max-w-sm"><FieldLegend>Billing address</FieldLegend><FieldGroup><Field><FieldLabel for="field-street">Street</FieldLabel><Input id="field-street" autoComplete="street-address" /></Field><Field><FieldLabel for="field-code">Postal code</FieldLabel><Input id="field-code" autoComplete="postal-code" /></Field></FieldGroup></FieldSet>),
    "Checkbox": example("Use a checkbox field for an optional preference.",
      '<Field orientation="horizontal"><Checkbox id="field-receipt" /><FieldLabel for="field-receipt">Email me a receipt</FieldLabel></Field>',
      <Field orientation="horizontal"><Checkbox id="field-receipt" /><FieldLabel for="field-receipt">Email me a receipt</FieldLabel></Field>),
    "Radio": example("Put the Radio Group under a fieldset legend.",
      '<FieldSet class="w-full max-w-sm"><FieldLegend>Delivery</FieldLegend><FieldGroup><RadioGroup name="field-radio" class="w-full max-w-sm" defaultValue="standard"><label class="flex items-start gap-2 text-sm"><RadioGroupItem value="standard"  /><span>Standard</span></label><label class="flex items-start gap-2 text-sm"><RadioGroupItem value="express"  /><span>Express</span></label></RadioGroup></FieldGroup></FieldSet>',
      <FieldSet class="w-full max-w-sm"><FieldLegend>Delivery</FieldLegend><FieldGroup><RadioGroup name="field-radio" class="w-full max-w-sm" defaultValue="standard"><label class="flex items-start gap-2 text-sm"><RadioGroupItem value="standard"  /><span>Standard</span></label><label class="flex items-start gap-2 text-sm"><RadioGroupItem value="express"  /><span>Express</span></label></RadioGroup></FieldGroup></FieldSet>),
    "Switch": example("Put the switch and its label in the same horizontal field.",
      '<Field orientation="horizontal"><Switch id="field-preview" defaultChecked /><FieldLabel for="field-preview">Live preview</FieldLabel></Field>',
      <Field orientation="horizontal"><Switch id="field-preview" defaultChecked /><FieldLabel for="field-preview">Live preview</FieldLabel></Field>),
    "Choice Card": example("Wrap each radio and its description in a label so the full card can be selected.",
      '<FieldSet class="w-full max-w-sm"><FieldLegend>Storage plan</FieldLegend><FieldGroup><RadioGroup name="field-choice-card" class="w-full max-w-sm" defaultValue="standard"><label class="flex cursor-pointer items-start gap-3 rounded-lg border p-3 has-[:checked]:border-primary has-[:checked]:bg-accent"><RadioGroupItem value="standard" /><span class="text-sm">Standard<span class="block text-xs text-muted-foreground">10 GB for personal projects.</span></span></label><label class="flex cursor-pointer items-start gap-3 rounded-lg border p-3 has-[:checked]:border-primary has-[:checked]:bg-accent"><RadioGroupItem value="expanded" /><span class="text-sm">Expanded<span class="block text-xs text-muted-foreground">100 GB for shared projects.</span></span></label></RadioGroup></FieldGroup></FieldSet>',
      <FieldSet class="w-full max-w-sm"><FieldLegend>Storage plan</FieldLegend><FieldGroup><RadioGroup name="field-choice-card" class="w-full max-w-sm" defaultValue="standard"><label class="flex cursor-pointer items-start gap-3 rounded-lg border p-3 has-[:checked]:border-primary has-[:checked]:bg-accent"><RadioGroupItem value="standard" /><span class="text-sm">Standard<span class="block text-xs text-muted-foreground">10 GB for personal projects.</span></span></label><label class="flex cursor-pointer items-start gap-3 rounded-lg border p-3 has-[:checked]:border-primary has-[:checked]:bg-accent"><RadioGroupItem value="expanded" /><span class="text-sm">Expanded<span class="block text-xs text-muted-foreground">100 GB for shared projects.</span></span></label></RadioGroup></FieldGroup></FieldSet>),
    "Field Group": example("Use a FieldGroup to space related fields.",
      '<FieldGroup class="max-w-sm"><Field><FieldLabel for="field-org">Organization</FieldLabel><Input id="field-org" autoComplete="organization" /></Field><Field><FieldLabel for="field-role">Job title</FieldLabel><Input id="field-role" autoComplete="organization-title" /></Field></FieldGroup>',
      <FieldGroup class="max-w-sm"><Field><FieldLabel for="field-org">Organization</FieldLabel><Input id="field-org" autoComplete="organization" /></Field><Field><FieldLabel for="field-role">Job title</FieldLabel><Input id="field-role" autoComplete="organization-title" /></Field></FieldGroup>),
    RTL: rtl("<div dir=\"rtl\" class=\"w-full max-w-sm\"><Field><FieldLabel for=\"field-name-rtl\">البريد الإلكتروني</FieldLabel><Input id=\"field-name-rtl\" type=\"email\" placeholder=\"name@example.com\" /><FieldDescription>لن نشارك بريدك الإلكتروني.</FieldDescription></Field></div>"),
    "Responsive Layout": example("Use Tailwind classes to place fields in columns when space permits.",
      '<div class="@container w-full"><FieldGroup class="grid grid-cols-1 @md:grid-cols-2"><Field><FieldLabel for="field-responsive-first">First name</FieldLabel><Input id="field-responsive-first" /></Field><Field><FieldLabel for="field-responsive-last">Last name</FieldLabel><Input id="field-responsive-last" /></Field></FieldGroup></div>',
      <div class="@container w-full"><FieldGroup class="grid grid-cols-1 @md:grid-cols-2"><Field><FieldLabel for="field-responsive-first">First name</FieldLabel><Input id="field-responsive-first" /></Field><Field><FieldLabel for="field-responsive-last">Last name</FieldLabel><Input id="field-responsive-last" /></Field></FieldGroup></div>),
    "Validation and Errors": example("Connect the error to the invalid control with aria-describedby.",
      '<Field data-invalid class="max-w-sm"><FieldLabel for="field-invalid-email">Email</FieldLabel><Input id="field-invalid-email" type="email" value="name@" aria-invalid="true" aria-describedby="field-invalid-error" /><FieldError id="field-invalid-error">Enter a complete email address.</FieldError></Field>',
      <Field data-invalid class="max-w-sm"><FieldLabel for="field-invalid-email">Email</FieldLabel><Input id="field-invalid-email" type="email" value="name@" aria-invalid="true" aria-describedby="field-invalid-error" /><FieldError id="field-invalid-error">Enter a complete email address.</FieldError></Field>),
    "Accessibility": example("Use a fieldset and legend for the group. Associate the help text with its input.",
      '<FieldSet class="w-full max-w-sm"><FieldLegend>Account notifications</FieldLegend><FieldGroup><Field><FieldLabel for="field-access-email">Notification address</FieldLabel><Input id="field-access-email" type="email" aria-describedby="field-access-help" /><FieldDescription id="field-access-help">Receives account alerts only.</FieldDescription></Field></FieldGroup></FieldSet>',
      <FieldSet class="w-full max-w-sm"><FieldLegend>Account notifications</FieldLegend><FieldGroup><Field><FieldLabel for="field-access-email">Notification address</FieldLabel><Input id="field-access-email" type="email" aria-describedby="field-access-help" /><FieldDescription id="field-access-help">Receives account alerts only.</FieldDescription></Field></FieldGroup></FieldSet>),
  },
  "native-select": {
    "Composition": example("Choose a browser-rendered option using the pointer or keyboard.",
      '<div class="w-full max-w-sm"><NativeSelect aria-label="Meeting length" defaultValue="30"><NativeSelectOption value="15" >15 minutes</NativeSelectOption><NativeSelectOption value="30" >30 minutes</NativeSelectOption><NativeSelectOption value="60" >1 hour</NativeSelectOption></NativeSelect></div>',
      <div class="w-full max-w-sm"><NativeSelect aria-label="Meeting length" defaultValue="30"><NativeSelectOption value="15" >15 minutes</NativeSelectOption><NativeSelectOption value="30" >30 minutes</NativeSelectOption><NativeSelectOption value="60" >1 hour</NativeSelectOption></NativeSelect></div>),
    "Groups": example("Group related options with the native optgroup element.",
      '<div class="w-full max-w-sm"><NativeSelect aria-label="Move file to" ><NativeSelectOptGroup label="Local"><NativeSelectOption value="draft" >Drafts</NativeSelectOption><NativeSelectOption value="archive" >Archive</NativeSelectOption></NativeSelectOptGroup><NativeSelectOptGroup label="Shared"><NativeSelectOption value="design" >Design team</NativeSelectOption><NativeSelectOption value="engineering" >Engineering team</NativeSelectOption></NativeSelectOptGroup></NativeSelect></div>',
      <div class="w-full max-w-sm"><NativeSelect aria-label="Move file to" ><NativeSelectOptGroup label="Local"><NativeSelectOption value="draft" >Drafts</NativeSelectOption><NativeSelectOption value="archive" >Archive</NativeSelectOption></NativeSelectOptGroup><NativeSelectOptGroup label="Shared"><NativeSelectOption value="design" >Design team</NativeSelectOption><NativeSelectOption value="engineering" >Engineering team</NativeSelectOption></NativeSelectOptGroup></NativeSelect></div>),
    "Disabled": example("Compare a disabled control and an enabled control with one disabled option.",
      '<div class="grid w-full max-w-sm gap-3"><NativeSelect aria-label="Locked environment" disabled><NativeSelectOption value="production" >Production</NativeSelectOption></NativeSelect><NativeSelect aria-label="Target environment" ><NativeSelectOption value="staging" >Staging</NativeSelectOption><NativeSelectOption value="production" disabled>Production</NativeSelectOption></NativeSelect></div>',
      <div class="grid w-full max-w-sm gap-3"><NativeSelect aria-label="Locked environment" disabled><NativeSelectOption value="production" >Production</NativeSelectOption></NativeSelect><NativeSelect aria-label="Target environment" ><NativeSelectOption value="staging" >Staging</NativeSelectOption><NativeSelectOption value="production" disabled>Production</NativeSelectOption></NativeSelect></div>),
    "Invalid": example("Connect the native select to an error message.",
      '<Field data-invalid class="max-w-sm"><FieldLabel for="native-select-required">Country</FieldLabel><NativeSelect id="native-select-required" aria-invalid="true" aria-describedby="native-select-error" required><NativeSelectOption value="" >Choose a country</NativeSelectOption><NativeSelectOption value="nz" >New Zealand</NativeSelectOption><NativeSelectOption value="au" >Australia</NativeSelectOption></NativeSelect><FieldError id="native-select-error">Choose a country before you continue.</FieldError></Field>',
      <Field data-invalid class="max-w-sm"><FieldLabel for="native-select-required">Country</FieldLabel><NativeSelect id="native-select-required" aria-invalid="true" aria-describedby="native-select-error" required><NativeSelectOption value="" >Choose a country</NativeSelectOption><NativeSelectOption value="nz" >New Zealand</NativeSelectOption><NativeSelectOption value="au" >Australia</NativeSelectOption></NativeSelect><FieldError id="native-select-error">Choose a country before you continue.</FieldError></Field>),
    "Native Select vs Select": example("Compare the browser picker with the styled listbox. Both have the same available workspaces.",
      '<div class="grid w-full max-w-sm gap-4 sm:grid-cols-2"><Field><FieldLabel for="compare-native">Browser picker</FieldLabel><NativeSelect id="compare-native"><NativeSelectOption value="personal" >Personal</NativeSelectOption><NativeSelectOption value="team" >Team</NativeSelectOption></NativeSelect></Field><Field><FieldLabel for="compare-custom">Styled picker</FieldLabel><Select defaultValue="personal"><SelectTrigger aria-label="Styled picker" id="compare-custom"><SelectValue placeholder="Choose an option" /></SelectTrigger><SelectContent ><SelectItem value="personal" >Personal</SelectItem><SelectItem value="team" >Team</SelectItem></SelectContent></Select></Field></div>',
      <div class="grid w-full max-w-sm gap-4 sm:grid-cols-2"><Field><FieldLabel for="compare-native">Browser picker</FieldLabel><NativeSelect id="compare-native"><NativeSelectOption value="personal" >Personal</NativeSelectOption><NativeSelectOption value="team" >Team</NativeSelectOption></NativeSelect></Field><Field><FieldLabel for="compare-custom">Styled picker</FieldLabel><Select defaultValue="personal"><SelectTrigger aria-label="Styled picker" id="compare-custom"><SelectValue placeholder="Choose an option" /></SelectTrigger><SelectContent ><SelectItem value="personal" >Personal</SelectItem><SelectItem value="team" >Team</SelectItem></SelectContent></Select></Field></div>),
    RTL: rtl("<NativeSelect dir=\"rtl\" aria-label=\"اختر فاكهة\" defaultValue=\"apple\" class=\"max-w-sm\"><NativeSelectOption value=\"\">اختر فاكهة</NativeSelectOption><NativeSelectOption value=\"apple\">تفاح</NativeSelectOption><NativeSelectOption value=\"banana\">موز</NativeSelectOption><NativeSelectOption value=\"blueberry\">توت أزرق</NativeSelectOption></NativeSelect>"),
  },
  "select": {
    "Composition": example("Open the trigger to choose from the available options.",
      '<div class="w-full max-w-sm"><Select defaultValue="system"><SelectTrigger aria-label="Theme mode" ><SelectValue placeholder="Choose an option" /></SelectTrigger><SelectContent ><SelectItem value="system" >System</SelectItem><SelectItem value="light" >Light</SelectItem><SelectItem value="dark" >Dark</SelectItem></SelectContent></Select></div>',
      <div class="w-full max-w-sm"><Select defaultValue="system"><SelectTrigger aria-label="Theme mode" ><SelectValue placeholder="Choose an option" /></SelectTrigger><SelectContent ><SelectItem value="system" >System</SelectItem><SelectItem value="light" >Light</SelectItem><SelectItem value="dark" >Dark</SelectItem></SelectContent></Select></div>),
    "Align Item With Trigger": example("Set alignItemWithTrigger to align the selected row with the trigger when space permits. The popup stays inside the viewport.",
      '<div class="w-full max-w-sm"><Select defaultValue="25"><SelectTrigger aria-label="Page length" ><SelectValue placeholder="Choose an option" /></SelectTrigger><SelectContent alignItemWithTrigger ><SelectItem value="10" >10 rows</SelectItem><SelectItem value="25" >25 rows</SelectItem><SelectItem value="50" >50 rows</SelectItem></SelectContent></Select></div>',
      <div class="w-full max-w-sm"><Select defaultValue="25"><SelectTrigger aria-label="Page length" ><SelectValue placeholder="Choose an option" /></SelectTrigger><SelectContent alignItemWithTrigger ><SelectItem value="10" >10 rows</SelectItem><SelectItem value="25" >25 rows</SelectItem><SelectItem value="50" >50 rows</SelectItem></SelectContent></Select></div>),
    "Groups": example("Group options under labels to make a longer list easier to scan.",
      '<div class="w-full max-w-sm"><Select ><SelectTrigger aria-label="Grocery item" ><SelectValue placeholder="Choose an option" /></SelectTrigger><SelectContent ><SelectGroup><SelectLabel>Fruit</SelectLabel><SelectItem value="apple" >Apple</SelectItem><SelectItem value="pear" >Pear</SelectItem></SelectGroup><SelectGroup><SelectLabel>Vegetables</SelectLabel><SelectItem value="carrot" >Carrot</SelectItem><SelectItem value="pepper" >Pepper</SelectItem></SelectGroup></SelectContent></Select></div>',
      <div class="w-full max-w-sm"><Select ><SelectTrigger aria-label="Grocery item" ><SelectValue placeholder="Choose an option" /></SelectTrigger><SelectContent ><SelectGroup><SelectLabel>Fruit</SelectLabel><SelectItem value="apple" >Apple</SelectItem><SelectItem value="pear" >Pear</SelectItem></SelectGroup><SelectGroup><SelectLabel>Vegetables</SelectLabel><SelectItem value="carrot" >Carrot</SelectItem><SelectItem value="pepper" >Pepper</SelectItem></SelectGroup></SelectContent></Select></div>),
    "Scrollable": example("Open the list and scroll or use the arrow keys to reach the later options.",
      '<div class="w-full max-w-sm"><Select ><SelectTrigger aria-label="Time slot" ><SelectValue placeholder="Choose an option" /></SelectTrigger><SelectContent class="max-h-40"><>{Array.from({ length: 30 }, (_, index) => <SelectItem key={index} value={String(index + 1)}>{\'Slot \' + (index + 1)}</SelectItem>)}</></SelectContent></Select></div>',
      <div class="w-full max-w-sm"><Select ><SelectTrigger aria-label="Time slot" ><SelectValue placeholder="Choose an option" /></SelectTrigger><SelectContent class="max-h-40"><>{Array.from({ length: 30 }, (_, index) => <SelectItem key={index} value={String(index + 1)}>{'Slot ' + (index + 1)}</SelectItem>)}</></SelectContent></Select></div>),
    "Disabled": example("The first control cannot open. In the second control, the unavailable option cannot be selected.",
      '<div class="grid w-full max-w-sm gap-3"><Select disabled defaultValue="nz"><SelectTrigger aria-label="Locked region" ><SelectValue placeholder="Choose an option" /></SelectTrigger><SelectContent ><SelectItem value="nz" >New Zealand</SelectItem></SelectContent></Select><Select ><SelectTrigger aria-label="Available region" ><SelectValue placeholder="Choose an option" /></SelectTrigger><SelectContent ><SelectItem value="nz" >New Zealand</SelectItem><SelectItem value="au" disabled>Australia</SelectItem></SelectContent></Select></div>',
      <div class="grid w-full max-w-sm gap-3"><Select disabled defaultValue="nz"><SelectTrigger aria-label="Locked region" ><SelectValue placeholder="Choose an option" /></SelectTrigger><SelectContent ><SelectItem value="nz" >New Zealand</SelectItem></SelectContent></Select><Select ><SelectTrigger aria-label="Available region" ><SelectValue placeholder="Choose an option" /></SelectTrigger><SelectContent ><SelectItem value="nz" >New Zealand</SelectItem><SelectItem value="au" disabled>Australia</SelectItem></SelectContent></Select></div>),
    "Invalid": example("Set aria-invalid on the trigger and associate it with the error.",
      '<Field data-invalid class="max-w-sm"><FieldLabel for="select-invalid-trigger">Time zone</FieldLabel><Select ><SelectTrigger aria-label="Time zone" id="select-invalid-trigger" aria-invalid="true" aria-describedby="select-invalid-error"><SelectValue placeholder="Choose an option" /></SelectTrigger><SelectContent ><SelectItem value="utc" >UTC</SelectItem><SelectItem value="nz" >Pacific/Auckland</SelectItem></SelectContent></Select><FieldError id="select-invalid-error">Choose a time zone.</FieldError></Field>',
      <Field data-invalid class="max-w-sm"><FieldLabel for="select-invalid-trigger">Time zone</FieldLabel><Select ><SelectTrigger aria-label="Time zone" id="select-invalid-trigger" aria-invalid="true" aria-describedby="select-invalid-error"><SelectValue placeholder="Choose an option" /></SelectTrigger><SelectContent ><SelectItem value="utc" >UTC</SelectItem><SelectItem value="nz" >Pacific/Auckland</SelectItem></SelectContent></Select><FieldError id="select-invalid-error">Choose a time zone.</FieldError></Field>),
    RTL: rtl("<div dir=\"rtl\" class=\"w-full max-w-sm\"><Select defaultValue=\"apple\" name=\"fruit-rtl\"><SelectTrigger aria-label=\"فاكهة\"><SelectValue placeholder=\"اختر فاكهة\" /></SelectTrigger><SelectContent><SelectGroup><SelectLabel>الفواكه</SelectLabel><SelectItem value=\"apple\">تفاح</SelectItem><SelectItem value=\"banana\">موز</SelectItem><SelectItem value=\"blueberry\">توت أزرق</SelectItem></SelectGroup></SelectContent></Select></div>"),
  },
  "slider": {
    "Range": example("Choose a temperature from 16 to 30 degrees in steps of one degree.",
      '<Field class="max-w-sm"><FieldLabel for="slider-temperature">Temperature (°C)</FieldLabel><Slider id="slider-temperature" min={16} max={30} step={1} defaultValue={23} /></Field>',
      <Field class="max-w-sm"><FieldLabel for="slider-temperature">Temperature (°C)</FieldLabel><Slider id="slider-temperature" min={16} max={30} step={1} defaultValue={23} /></Field>),
    "Multiple Thumbs": example("Set a minimum and maximum on one track. Each thumb supports native range input keys. The values cannot cross.",
      `import { useComputed, useSignal } from "@preact/signals";
import { FieldLegend, FieldSet, RangeSlider, type SliderRangeValue } from "${distribution.packageName}";

function RangeBoundsExample() {
  const bounds = useSignal<SliderRangeValue>([25, 75]);
  const summary = useComputed(() => bounds.value.join(" to "));
  return <FieldSet class="w-full max-w-sm">
    <FieldLegend>Price range</FieldLegend>
    <RangeSlider aria-label="Price limits" value={bounds} />
    <output class="text-sm text-muted-foreground">{summary}</output>
  </FieldSet>;
}`,
      <RangeBoundsExample />),
    "Vertical": example("Use a vertical writing mode for the native range control.",
      '<div class="grid justify-items-center gap-3"><Label for="slider-vertical">Audio level</Label><Slider id="slider-vertical" class="h-32 w-2 [writing-mode:vertical-lr]" dir="rtl" defaultValue={45} max={100} /></div>',
      <div class="grid justify-items-center gap-3"><Label for="slider-vertical">Audio level</Label><Slider id="slider-vertical" class="h-32 w-2 [writing-mode:vertical-lr]" dir="rtl" defaultValue={45} max={100} /></div>),
    "Controlled": example("The Signal updates the slider and its displayed value. Reset restores the original value.",
      `import { useSignal } from "@preact/signals";\nimport { Button, Field, FieldLabel, Slider } from "${distribution.packageName}";\n\nfunction ControlledSliderExample() {\n  const value = useSignal(25);\n  return <Field class="max-w-sm"><FieldLabel for="slider-controlled">Brightness</FieldLabel>\n    <Slider id="slider-controlled" max={100} value={value} />\n    <output class="text-sm text-muted-foreground">{value}%</output>\n    <Button type="button" size="sm" variant="outline" class="w-fit" onClick={() => { value.value = 25; }}>Reset</Button>\n  </Field>;\n}`,
      <ControlledSliderExample />),
    "Disabled": example("The reader can see the default position but cannot move it.",
      '<Field class="max-w-sm"><FieldLabel for="slider-locked">Locked volume</FieldLabel><Slider id="slider-locked" max={100} defaultValue={35} disabled /></Field>',
      <Field class="max-w-sm"><FieldLabel for="slider-locked">Locked volume</FieldLabel><Slider id="slider-locked" max={100} defaultValue={35} disabled /></Field>),
    RTL: rtl(`import { useSignal } from "@preact/signals";\nimport { Label, Slider } from "${distribution.packageName}";\n\nfunction Example() {\n  const value = useSignal(65);\n  return (\n    <div dir="rtl">\n      <Label for="volume-rtl">مستوى الصوت</Label>\n      <Slider id="volume-rtl" value={value} max={100} />\n      <output>{value}%</output>\n    </div>\n  );\n}`),
  },
};

export const formComponentPages: Record<string, () => JSX.Element> = {
  checkbox: CheckboxPage,
  field: FieldPage,
  input: InputPage,
  label: LabelPage,
  "native-select": NativeSelectPage,
  "radio-group": RadioPage,
  select: SelectPage,
  slider: SliderPage,
  switch: SwitchPage,
  textarea: TextareaPage,
};
