import { useSignal } from "@preact/signals";
import { Button, CodeBlock, Sparkline, Stepper, Input, Field, FieldLabel } from "@0xjimmy/preact-ui-components";
import { useId, useRef } from "preact/hooks";
import { SectionHeading } from "../../site/page";
import { ApiSection, ComponentPageLayout } from "../component-page-layout";

function GuidedForm() {
  const current = useSignal(1);
  const steps = ["Name", "Team", "Role", "Review"];
  const id = useId();
  const fields = useRef(["Casey", "Design", "Editor"]);
  const goTo = (index: number) => {
    current.value = index;
    requestAnimationFrame(() => document.getElementById(id + index)?.focus());
  };
  const review = current.value === fields.current.length;
  return (
    <form
      class="grid w-full max-w-md gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        goTo(review ? 0 : current.value + 1);
      }}
    >
      <Stepper steps={steps} current={current.value} onStepChange={goTo} />
      {review ? (
        <p id={id + current.value} tabIndex={-1} class="text-sm wrap-anywhere">
          {fields.current.join(" · ")}
        </p>
      ) : (
        <Field key={current.value}>
          <FieldLabel htmlFor={id + current.value}>{steps[current.value]}</FieldLabel>
          <Input
            id={id + current.value}
            name={steps[current.value]}
            defaultValue={fields.current[current.value]}
            onInput={(event) => {
              fields.current[current.peek()] = event.currentTarget.value;
            }}
            required
          />
        </Field>
      )}
      <div class="flex items-center justify-between">
        <Button type="button" variant="outline" disabled={current.value === 0} onClick={() => goTo(current.value - 1)}>
          Back
        </Button>
        <output class="text-xs text-muted-foreground">Step {current.value + 1} of 4</output>
        <Button type="submit">{review ? "Start over" : "Next"}</Button>
      </div>
    </form>
  );
}

const stepCode = `import { useSignal } from "@preact/signals";
import { useId, useRef } from "preact/hooks";
import { Stepper } from "@/components/ui/stepper";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel } from "@/components/ui/field";

function GuidedForm() {
  const current = useSignal(1);
  const steps = ["Name", "Team", "Role", "Review"];
  const id = useId();
  const fields = useRef(["Casey", "Design", "Editor"]);
  const goTo = (index: number) => {
    current.value = index;
    requestAnimationFrame(() => document.getElementById(id + index)?.focus());
  };
  const review = current.value === fields.current.length;
  return (
    <form
      class="grid w-full max-w-md gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        goTo(review ? 0 : current.value + 1);
      }}
    >
      <Stepper steps={steps} current={current.value} onStepChange={goTo} />
      {review ? (
        <p id={id + current.value} tabIndex={-1} class="text-sm wrap-anywhere">
          {fields.current.join(" · ")}
        </p>
      ) : (
        <Field key={current.value}>
          <FieldLabel htmlFor={id + current.value}>{steps[current.value]}</FieldLabel>
          <Input id={id + current.value} name={steps[current.value]} defaultValue={fields.current[current.value]}
            onInput={event => {fields.current[current.peek()] = event.currentTarget.value;}} required />
        </Field>
      )}
      <div class="flex items-center justify-between">
        <Button type="button" variant="outline" disabled={current.value === 0} onClick={() => goTo(current.value - 1)}>
          Back
        </Button>
        <output class="text-xs text-muted-foreground">Step {current.value + 1} of 4</output>
        <Button type="submit">{review ? "Start over" : "Next"}</Button>
      </div>
    </form>
  );
}`;
const sparkCode = `import { Sparkline } from "@/components/ui/sparkline";

<Sparkline values={[12, 17, 14, 20, 16, 22, 25]} aria-label="Visits rose from 12 to 25 this week" />`;
const spark = {
  slug: "sparkline",
  title: "Sparkline",
  category: "Display",
  exportName: "Sparkline",
  description: "Show a trend in a table cell or card. Give the line a short text summary.",
  preview: () => (
    <div class="flex items-center gap-5 rounded-xl border p-4">
      <div>
        <p class="text-xs text-muted-foreground">Visits</p>
        <strong class="text-xl tabular-nums">25</strong>
      </div>
      <Sparkline values={[12, 17, 14, 20, 16, 22, 25]} aria-label="Visits rose from 12 to 25 this week" />
    </div>
  ),
  code: sparkCode,
};
const step = {
  slug: "stepper",
  title: "Stepper",
  category: "Navigation",
  exportName: "Stepper",
  description: "Show progress through a form. Select a completed step to go back.",
  preview: () => <GuidedForm />,
  code: stepCode,
};
export const progressDocs = [spark, step];
export function SparklinePage() {
  return (
    <ComponentPageLayout {...spark} preview={spark.preview()} previewCode={sparkCode} sections={["Installation", "Usage", "API Reference", "Sparkline"]}>
      <SectionHeading id="usage">Usage</SectionHeading>
      <CodeBlock code={sparkCode} variant="muted" copyable />
      <p class="mt-3 text-sm">
        Samples have equal spacing. Use null for a gap.{" "}
        <a class="underline" href="/charts/sparklines">
          Compare all six variants and inspect readings
        </a>
        .
      </p>
      <SectionHeading id="api-reference">API Reference</SectionHeading>
      <ApiSection
        id="sparkline"
        title="Sparkline"
        description="The SVG inherits its text color. Set its width and height with CSS."
        rows={[
          ["variant", "line | area | bar | signed | status | range", "line"],
          ["values", "Reactive<readonly (number | null)[]>", "—"],
          ["aria-label", "string", "—"],
          ["class", "string", "h-6 w-24"],
        ]}
      />
    </ComponentPageLayout>
  );
}
export function StepperPage() {
  return (
    <ComponentPageLayout {...step} preview={step.preview()} previewCode={stepCode} sections={["Installation", "Usage", "API Reference", "Stepper"]}>
      <SectionHeading id="usage">Usage</SectionHeading>
      <CodeBlock code={stepCode} variant="muted" copyable />
      <p class="mt-3 text-sm">
        The form owns validation and forward navigation. Pass a writable signal to go back directly. For a number or read-only signal, accept or reject the request in onStepChange.
      </p>
      <SectionHeading id="api-reference">API Reference</SectionHeading>
      <ApiSection
        id="stepper"
        title="Stepper"
        description="Use a zero-based index. Only completed steps allow navigation."
        rows={[
          ["steps", "readonly string[]", "—"],
          ["current", "Reactive<number>", "—"],
          ["onStepChange", "(index: number) => void", "—"],
          ["disabled", "boolean", "false"],
        ]}
      />
    </ComponentPageLayout>
  );
}
