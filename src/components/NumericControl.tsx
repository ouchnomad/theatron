import { useId } from "react";
import { Input } from "@alfalab/core-components-input";

export function px(value: string, maximum: number) {
  return Math.min(maximum, Math.max(0, Number(value) || 0));
}

export function NumericControl({ label, value, max, onChange }: {
  label: string;
  value: string;
  max: number;
  onChange?: (value: string) => void;
}) {
  const id = useId();
  return (
    <div className="workspace__numeric-control">
      <label htmlFor={id}>{label}</label>
      <Input
        className="numeric-field"
        id={id}
        size={40}
        clear={false}
        inputMode="numeric"
        autoComplete="off"
        value={value}
        readOnly={!onChange}
        onChange={onChange && ((_, { value: next }) => {
          if (/^\d*$/.test(next)) onChange(next);
        })}
        onBlur={onChange && (() => onChange(String(px(value, max))))}
      />
    </div>
  );
}
