import { useId, useState } from "react";

type Props = {
  label: string;
  value: number;
  onChange: (n: number) => void;
  step?: number;
  min?: number;
  max?: number;
  suffix?: string;
  disabled?: boolean;
};

export function NumberInput({ label, value, onChange, step, min, max, suffix, disabled }: Props) {
  const id = useId();
  const [text, setText] = useState<string>(() =>
    Number.isFinite(value) ? String(value) : "",
  );
  const [prevValue, setPrevValue] = useState<number>(value);

  // Adjust derived state on prop change (React's documented pattern).
  if (value !== prevValue) {
    setPrevValue(value);
    const parsed = text === "" ? 0 : Number(text);
    if (Number.isNaN(parsed) || parsed !== value) {
      setText(Number.isFinite(value) ? String(value) : "");
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs uppercase tracking-wide opacity-70">
        {label}
      </label>
      <div className="flex items-center gap-1">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          value={text}
          step={step ?? "any"}
          min={min}
          max={max}
          disabled={disabled}
          onChange={(e) => {
            const v = e.target.value;
            setText(v);
            if (v === "") {
              onChange(0);
              return;
            }
            const parsed = Number(v);
            if (!Number.isNaN(parsed)) {
              onChange(parsed);
            }
          }}
          className="w-full px-3 py-2 rounded-md border bg-transparent num"
          style={{ borderColor: "var(--color-border)", color: "var(--color-text)" }}
        />
        {suffix && <span className="text-sm opacity-70">{suffix}</span>}
      </div>
    </div>
  );
}
