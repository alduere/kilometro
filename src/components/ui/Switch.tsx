import { useId } from "react";

type Props = { label: string; value: boolean; onChange: (b: boolean) => void };

export function Switch({ label, value, onChange }: Props) {
  const id = useId();
  return (
    <label htmlFor={id} className="flex items-center gap-2 cursor-pointer text-sm">
      <input
        id={id}
        type="checkbox"
        checked={value}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4"
      />
      <span>{label}</span>
    </label>
  );
}
