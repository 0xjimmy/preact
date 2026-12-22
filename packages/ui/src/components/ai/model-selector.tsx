import type { JSX } from "preact";
import { NativeSelect } from "../ui/native-select";

export type ModelOption = { id: string; name: string; group?: string; disabled?: boolean };
type ModelSelectorProps = JSX.IntrinsicElements["select"] & { children?: never } & { models: readonly ModelOption[] };

export function ModelSelector({ models, ...props }: ModelSelectorProps) {
  const groups = [...new Set(models.map((model) => model.group))];
  return (
    <NativeSelect aria-label="Model" {...props}>
      {groups.map((group) => {
        const options = models
          .filter((model) => model.group === group)
          .map(({ id, name, disabled }) => (
            <option key={id} value={id} disabled={disabled}>
              {name}
            </option>
          ));
        return group === undefined ? (
          options
        ) : (
          <optgroup key={group} label={group}>
            {options}
          </optgroup>
        );
      })}
    </NativeSelect>
  );
}
