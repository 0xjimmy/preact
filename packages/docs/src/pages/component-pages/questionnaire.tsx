import type { ComponentChildren } from "preact";
import { useComputed, useSignal } from "@preact/signals";
import { Button, Card, CardContent, CodeBlock, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, Progress,
  Questionnaire, QuestionnaireActions, QuestionnaireChoice, QuestionnaireChoiceDescription,
  QuestionnaireChoices, QuestionnaireDescription, QuestionnaireError, QuestionnaireInput, QuestionnaireItem,
  QuestionnaireNext, QuestionnairePrevious, QuestionnaireProgress, QuestionnaireSkip, QuestionnaireSubmit,
  QuestionnaireTitle, type QuestionnaireItemDefinition,
} from "@0xjimmy/preact-ui-components";
import type { ComponentDoc } from "../../docs/registry";
import { Preview, SectionHeading } from "../../site/page";
import { ApiSection, ComponentPageLayout } from "../component-page-layout";

type Choice = { value: string; label: string; description?: string; disabled?: boolean };
type Question = Omit<QuestionnaireItemDefinition, "choices"> & {
  title: string;
  description: string;
  choices: readonly Choice[];
  multiple?: boolean;
  input?: string;
};
const questions: readonly Question[] = [
  {
    name: "direction", title: "What should we prototype next?", description: "Choose a direction or write your own.", required: true,
    choices: [
      { value: "delegation", label: "Delegation", description: "Show how work moves to a specialist." },
      { value: "questions", label: "Question prompts", description: "Show choices while the interface waits." },
      { value: "both", label: "Both together" },
    ],
    input: "Another answer",
  },
  {
    name: "detail", title: "How much detail should it include?", description: "Skip this question if you are not sure yet.",
    choices: [
      { value: "focused", label: "Focused" },
      { value: "complete", label: "Complete flow" },
    ],
  },
];
const extraQuestion: Question = {
  name: "format", title: "Which format should we use?", description: "Choose a format for the complete flow.",
  choices: [{ value: "site", label: "Website" }, { value: "code", label: "Code example" }],
};

type Mode = "basic" | "multiple" | "freeform" | "skip" | "shortcuts" | "validate" | "controlled" | "resume" | "conditional" | "progress" | "animate";

function QuestionnaireDemo({ mode = "basic" }: { mode?: Mode }) {
  const saved = mode === "resume";
  const controlled = mode === "controlled";
  const item = useSignal("direction");
  const detail = useSignal("");
  const result = useSignal<string[]>([]);
  const hideExtra = useComputed(() => detail.value !== "complete");
  const items = mode === "conditional"
    ? [...questions, { ...extraQuestion, disabled: hideExtra }]
    : questions;

  return (
    <div class="w-full max-w-md">
      <Questionnaire
        items={items}
        {...(saved ? { defaultItem: "detail" } : {})}
        {...(controlled ? { item, onItemChange: (name: string) => { item.value = name; } } : {})}
        {...(mode === "shortcuts" || mode === "basic" ? { shortcuts: "letters" } : {})}
        {...(mode === "validate" ? { validateItem: (name: string, data: FormData) => {
          const value = data.get(name);
          return name === "direction" && typeof value === "string" && value.length < 3 ? "Enter at least three characters." : undefined;
        } } : {})}
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          result.value = [...data.entries()].map(([key, value]) => `${key}: ${String(value)}`);
        }}
        onReset={() => { detail.value = ""; result.value = []; }}
        onChange={(event) => {
          if (mode !== "conditional") return;
          const next = new FormData(event.currentTarget).get("detail");
          detail.value = typeof next === "string" ? next : "";
        }}
      >
        {mode === "progress"
          ? <QuestionnaireProgress render={({ current, total }) => <div class="grid w-40 gap-2"><span>Question {current} of {total}</span><Progress value={(current / Math.max(total, 1)) * 100} aria-label="Question progress" /></div>} />
          : <QuestionnaireProgress />}
        {items.map((question) => (
          <QuestionnaireItem key={question.name} name={question.name}
            multiple={question.name === "direction" && mode === "multiple"}
            class={mode === "animate" ? "motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200" : undefined}>
            <QuestionnaireTitle>{question.title}</QuestionnaireTitle>
            <QuestionnaireDescription>{question.description}</QuestionnaireDescription>
            <QuestionnaireChoices>
              {question.choices.map((choice) => (
                <QuestionnaireChoice key={choice.value} value={choice.value} defaultChecked={saved && choice.value === "delegation"}>
                  <span class="font-medium">{choice.label}</span>
                  {choice.description && <QuestionnaireChoiceDescription>{choice.description}</QuestionnaireChoiceDescription>}
                </QuestionnaireChoice>
              ))}
              {question.input && mode !== "multiple" && <QuestionnaireInput aria-label={question.input} placeholder="Type another answer…" />}
            </QuestionnaireChoices>
            <QuestionnaireError />
          </QuestionnaireItem>
        ))}
        <QuestionnaireActions>
          <QuestionnairePrevious />
          <QuestionnaireSkip />
          <QuestionnaireNext />
          <QuestionnaireSubmit />
        </QuestionnaireActions>
        {saved && <Button type="reset" variant="secondary" size="sm" class="self-start">Reset to saved answers</Button>}
      </Questionnaire>
      {controlled && <Button type="button" variant="ghost" size="sm" class="mt-3" onClick={() => { item.value = "direction"; }}>Return to the first question</Button>}
      {result.value.length > 0 && <p role="status" class="mt-3 text-sm text-muted-foreground">Saved {result.value.join(", ")}.</p>}
    </div>
  );
}

const code = `<Questionnaire items={questions} onSubmit={handleSubmit}>
  <QuestionnaireProgress />
  {questions.map((question) => (
    <QuestionnaireItem key={question.name} name={question.name}>
      <QuestionnaireTitle>{question.title}</QuestionnaireTitle>
      <QuestionnaireChoices>
        {question.choices.map((choice) => (
          <QuestionnaireChoice key={choice.value} value={choice.value}>{choice.label}</QuestionnaireChoice>
        ))}
      </QuestionnaireChoices>
      <QuestionnaireError />
    </QuestionnaireItem>
  ))}
  <QuestionnaireActions>
    <QuestionnairePrevious />
    <QuestionnaireSkip />
    <QuestionnaireNext />
    <QuestionnaireSubmit />
  </QuestionnaireActions>
</Questionnaire>`;

export const questionnaireDoc: ComponentDoc = {
  slug: "questionnaire", title: "Questionnaire", category: "Forms",
  description: "Guide a reader through questions with native answers, validation, and progress.",
  exportName: "Questionnaire", preview: () => <QuestionnaireDemo />, code,
};

function Example({ title, source, children }: { title: string; source: string; children: ComponentChildren }) {
  return <section><SectionHeading id={title.toLowerCase().replaceAll(" ", "-")}>{title}</SectionHeading><Preview code={source} className="mt-3">{children}</Preview></section>;
}

const examples = [
  { title: "Multiple Selection", source: '<QuestionnaireItem name="direction" multiple>…</QuestionnaireItem>', mode: "multiple" },
  { title: "Freeform Answer", source: '<QuestionnaireInput aria-label="Another answer" placeholder="Type another answer…" />', mode: "freeform" },
  { title: "Explicit Skip", source: '<QuestionnaireActions><QuestionnaireSkip /><QuestionnaireNext /></QuestionnaireActions>', mode: "skip" },
  { title: "Shortcuts", source: '<Questionnaire items={questions} shortcuts="letters">…</Questionnaire>', mode: "shortcuts" },
  { title: "Custom Validation", source: '<Questionnaire items={questions} validateItem={validate}>…</Questionnaire>', mode: "validate" },
  { title: "Controlled", source: '<Questionnaire items={questions} item={item} onItemChange={setItem}>…</Questionnaire>', mode: "controlled" },
  { title: "Resume", source: '<Questionnaire items={questions} defaultItem="detail">…</Questionnaire>', mode: "resume" },
  { title: "Conditional Items", source: 'const items = [...questions, { ...extraQuestion, disabled: hideExtra }];', mode: "conditional" },
  { title: "Navigation State", source: '<QuestionnairePrevious /><QuestionnaireSkip /><QuestionnaireNext /><QuestionnaireSubmit />', mode: "skip" },
  { title: "Custom Progress", source: '<QuestionnaireProgress render={({ current, total }) => <Progress value={(current / total) * 100} />} />', mode: "progress" },
  { title: "Animated Items", source: '<QuestionnaireItem name="direction" class="motion-safe:animate-in motion-safe:fade-in">…</QuestionnaireItem>', mode: "animate" },
] as const satisfies readonly { title: string; source: string; mode: Mode }[];

export function QuestionnaireComponentPage() {
  return (
    <ComponentPageLayout slug={questionnaireDoc.slug} title={questionnaireDoc.title} description={questionnaireDoc.description}
      preview={<QuestionnaireDemo />} previewCode={code}
      sections={["Installation", "Usage", "Composition", "Server Rendering", ...examples.map(({ title }) => title), "Card", "Dialog", "Accessibility", "Unstyled", "API Reference"]}
    >
      <SectionHeading id="usage">Usage</SectionHeading>
      <p class="pt-2 text-sm text-muted-foreground">Declare the questions once and pass the same definitions to the form. Use <code>new FormData(event.currentTarget)</code> to read the answers. Use <code>getAll</code> for a question with multiple answers.</p>
      <CodeBlock variant="muted" code={code} class="mt-3" />
      <SectionHeading id="composition">Composition</SectionHeading>
      <CodeBlock syntaxHighlighting={false} class="mt-3" code={"Questionnaire\n├── QuestionnaireProgress\n├── QuestionnaireItem\n│   ├── QuestionnaireTitle\n│   ├── QuestionnaireDescription\n│   ├── QuestionnaireChoices\n│   │   ├── QuestionnaireChoice\n│   │   └── QuestionnaireInput\n│   └── QuestionnaireError\n└── QuestionnaireActions"} />
      <SectionHeading id="server-rendering">Server Rendering</SectionHeading>
      <p class="pt-2 text-sm text-muted-foreground">The list of items sets the initial question and progress during server rendering. Supply stable names for choices and steps.</p>
      {examples.map(({ title, source, mode }) => <Example key={title} title={title} source={source}><QuestionnaireDemo mode={mode} /></Example>)}
      <Example title="Card" source={'<Card><CardContent><Questionnaire items={questions}>…</Questionnaire></CardContent></Card>'}>
        <Card class="w-full max-w-md"><CardContent class="pt-4"><QuestionnaireDemo /></CardContent></Card>
      </Example>
      <Example title="Dialog" source={'<Dialog><DialogTrigger>Open questionnaire</DialogTrigger><DialogContent><Questionnaire items={questions}>…</Questionnaire></DialogContent></Dialog>'}>
        <Dialog>
          <DialogTrigger>Open questionnaire</DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Prototype feedback</DialogTitle><DialogDescription>Tell us what to build next.</DialogDescription></DialogHeader>
            <QuestionnaireDemo />
          </DialogContent>
        </Dialog>
      </Example>
      <SectionHeading id="accessibility">Accessibility</SectionHeading>
      <p class="pt-2 text-sm text-muted-foreground">Use the item title as the fieldset legend. Label each freeform input. The form moves keyboard focus to the new question and announces errors. Letter and number shortcuts work only while focus is inside the form and outside text inputs.</p>
      <SectionHeading id="unstyled">Unstyled</SectionHeading>
      <p class="pt-2 text-sm text-muted-foreground">The parts use native form controls. Pass classes to change appearance without changing how answers submit.</p>
      <SectionHeading id="api-reference">API Reference</SectionHeading>
      <ApiSection id="questionnaire-root" title="Questionnaire" description="The form and navigation owner." rows={[
        ["items", "readonly QuestionnaireItemDefinition[]", "-"], ["item", "string | ReadonlySignal<string>", "-"], ["defaultItem", "string", "First item"],
        ["shortcuts", '"letters" | "numbers"', "-"], ["onItemChange", "(item: string) => void", "-"], ["validateItem", "(item: string, answers: FormData) => string | undefined", "-"],
      ]} />
      <ApiSection id="questionnaire-item" title="QuestionnaireItem" description="A question fieldset." rows={[["name", "string", "-"], ["multiple", "boolean", "false"], ["required", "boolean", "false"]]} />
      <ApiSection id="questionnaire-choice" title="QuestionnaireChoice" description="A labeled radio or checkbox answer." rows={[["value", "string", "-"], ["defaultChecked", "boolean", "false"], ["checked", "boolean | ReadonlySignal<boolean>", "-"]]} />
      <ApiSection id="questionnaire-progress" title="QuestionnaireProgress" description="The visible progress and action position." rows={[["render", "(state: QuestionnaireProgressState) => ComponentChildren", "-"]]} />
    </ComponentPageLayout>
  );
}
