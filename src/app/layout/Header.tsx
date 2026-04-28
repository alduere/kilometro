import { ThemeToggle } from "./ThemeToggle";
import { CurrencyToggle } from "./CurrencyToggle";

export function Header() {
  return (
    <header
      className="border-b px-6 py-4 flex items-center justify-between"
      style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
    >
      <div className="flex items-center gap-2">
        <span className="text-2xl">📐</span>
        <span className="font-bold text-lg" style={{ color: "var(--color-primary)" }}>
          Kilometro
        </span>
      </div>
      <div className="flex items-center gap-3 text-sm">
        <CurrencyToggle />
        <ThemeToggle />
      </div>
    </header>
  );
}
