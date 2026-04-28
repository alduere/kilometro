import { useId } from "react";

type Props = {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (n: number) => void;
  format?: (n: number) => string;
};

export function Slider({ label, value, min, max, step, onChange, format }: Props) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between items-baseline">
        <label htmlFor={id} className="text-xs uppercase tracking-wide opacity-70">
          {label}
        </label>
        <span className="text-sm num">{format ? format(value) : value}</span>
      </div>
      <input
        id={id}
        type="range"
        value={value}
        min={min}
        max={max}
        step={step ?? 1}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full"
        style={{ accentColor: "var(--color-primary)" }}
      />
    </div>
  );
}
