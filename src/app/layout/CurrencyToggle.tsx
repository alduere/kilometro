import { useSettingsStore } from "../stores/settings-store";
import type { Moneda } from "../../lib/finance/normalize";

const OPTIONS: Moneda[] = ["S/", "US$"];

export function CurrencyToggle() {
  const moneda = useSettingsStore((s) => s.monedaDisplay);
  const setMoneda = useSettingsStore((s) => s.setMonedaDisplay);
  return (
    <div
      role="radiogroup"
      aria-label="Moneda de visualización"
      className="inline-flex rounded-md border overflow-hidden text-sm"
      style={{ borderColor: "var(--color-border)" }}
    >
      {OPTIONS.map((m) => (
        <button
          key={m}
          role="radio"
          aria-checked={moneda === m}
          onClick={() => setMoneda(m)}
          className="px-2 py-1 num"
          style={{
            background: moneda === m ? "var(--color-primary)" : "transparent",
            color: moneda === m ? "white" : "var(--color-text-soft)",
          }}
        >
          {m}
        </button>
      ))}
    </div>
  );
}
