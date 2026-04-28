import { NumberInput } from "./NumberInput";
import type { Moneda } from "../../lib/finance/normalize";

type Props = {
  label: string;
  value: number;
  onChange: (n: number) => void;
  moneda: Moneda;
  disabled?: boolean;
};

export function CurrencyInput({ label, value, onChange, moneda, disabled }: Props) {
  return <NumberInput label={label} value={value} onChange={onChange} suffix={moneda} disabled={disabled} />;
}
