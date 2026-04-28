import { useSettingsStore, type Theme } from "../stores/settings-store";

const OPTIONS: { value: Theme; label: string }[] = [
  { value: "light", label: "☀" },
  { value: "auto", label: "⚙" },
  { value: "dark", label: "🌙" },
];

export function ThemeToggle() {
  const theme = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);

  return (
    <div
      role="radiogroup"
      aria-label="Tema"
      className="inline-flex rounded-md border overflow-hidden"
      style={{ borderColor: "var(--color-border)" }}
    >
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          role="radio"
          aria-checked={theme === opt.value}
          aria-label={opt.value}
          onClick={() => setTheme(opt.value)}
          className="px-2 py-1 text-sm"
          style={{
            background: theme === opt.value ? "var(--color-primary)" : "transparent",
            color: theme === opt.value ? "white" : "var(--color-text-soft)",
          }}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
