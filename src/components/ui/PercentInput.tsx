import { NumberInput } from "./NumberInput";

type Props = {
  label: string;
  /** Valor decimal: 0.20 = 20%. */
  value: number;
  onChange: (decimal: number) => void;
  disabled?: boolean;
};

/** Internamente trabaja en escala 0–100, pero devuelve 0–1. */
export function PercentInput({ label, value, onChange, disabled }: Props) {
  return (
    <NumberInput
      label={label}
      value={Math.round(value * 10000) / 100}
      onChange={(pct) => onChange(pct / 100)}
      step={0.1}
      suffix="%"
      disabled={disabled}
    />
  );
}
