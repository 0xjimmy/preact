import { useSignal, type Signal } from "@preact/signals";
import { useId } from "preact/hooks";
import { Paperclip, Send, X } from "lucide-preact";
import { Button } from "../ui/button";
import { InputGroup, InputGroupAddon, InputGroupTextarea } from "../ui/input-group";
import { NativeSelect } from "../ui/native-select";
import { ModelSelector, type ModelOption } from "./model-selector";

export type PromptSubmission = { text: string; files: readonly File[]; model: string; effort: string };
export type PromptInputProps = {
  onSend: (value: PromptSubmission) => void;
  models?: readonly ModelOption[];
  efforts?: readonly string[];
  accept?: string;
  disabled?: boolean;
  placeholder?: string;
  defaultValue?: string;
  draft?: Signal<string>;
};

export function PromptInput({ onSend, models, efforts, accept, disabled = false, placeholder = "Ask a question…", defaultValue = "", draft }: PromptInputProps) {
  const files = useSignal<readonly File[]>([]);
  const localDraft = useSignal(defaultValue);
  const text = draft ?? localDraft;
  const inputId = useId();

  return (
    <form aria-label="Compose prompt" onSubmit={(event) => {
      event.preventDefault();
      const message = text.peek().trim();
      if (disabled || (!message && files.peek().length === 0)) return;
      const fields = new FormData(event.currentTarget);
      const submission = { text: message, files: files.peek(), model: String(fields.get("model") ?? ""), effort: String(fields.get("effort") ?? "") };
      text.value = "";
      files.value = [];
      onSend(submission);
    }}>
      <InputGroup class="w-full" aria-label="Prompt input">
        {files.value.length > 0 && <InputGroupAddon align="block-start" class="flex-wrap">
          {files.value.map((file, index) => <span key={`${file.name}:${index}`} class="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs">
            {file.name}
            <Button type="button" variant="ghost" size="icon-xs" aria-label={`Remove ${file.name}`}
              onClick={() => { files.value = files.value.filter((_, i) => i !== index); }}><X /></Button>
          </span>)}
        </InputGroupAddon>}
        <InputGroupTextarea aria-label="Prompt" placeholder={placeholder} value={text}
          disabled={disabled} onInput={(event) => { text.value = event.currentTarget.value; }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }} />
        <InputGroupAddon align="block-end" class="justify-between">
          <div class="flex min-w-0 flex-wrap items-center gap-2">
            <Button asChild variant="ghost" size="icon-sm"><label for={inputId}><Paperclip /><span class="sr-only">Attach files</span></label></Button>
            <input id={inputId} type="file" multiple accept={accept} class="sr-only" aria-label="Attach files" onChange={(event) => {
              files.value = [...files.peek(), ...Array.from(event.currentTarget.files ?? [])];
              event.currentTarget.value = "";
            }} />
            {models !== undefined && <ModelSelector name="model" models={models} />}
            {efforts !== undefined && <NativeSelect name="effort" aria-label="Effort">{efforts.map((value) => <option key={value}>{value}</option>)}</NativeSelect>}
          </div>
          <Button size="icon-sm" type="submit" aria-label="Send prompt" disabled={disabled || (!text.value.trim() && files.value.length === 0)}><Send /></Button>
        </InputGroupAddon>
      </InputGroup>
    </form>
  );
}
