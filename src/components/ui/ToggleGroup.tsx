type Option<T extends string> = { value: T; label: string };

type Props<T extends string> = {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (v: T) => void;
};

export function ToggleGroup<T extends string>({ label, value, options, onChange }: Props<T>) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs uppercase tracking-wide opacity-70">{label}</span>
      <div
        role="radiogroup"
        aria-label={label}
        className="inline-flex rounded-md border overflow-hidden"
        style={{ borderColor: "var(--color-border)" }}
      >
        {options.map((opt) => (
          <button
            key={opt.value}
            role="radio"
            aria-checked={value === opt.value}
            onClick={() => onChange(opt.value)}
            className="px-3 py-2 text-sm flex-1"
            style={{
              background: value === opt.value ? "var(--color-primary)" : "transparent",
              color: value === opt.value ? "white" : "var(--color-text-soft)",
            }}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
