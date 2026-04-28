import { useCalcStore } from "../store";
import { calcular } from "../../../../lib/finance/calcular";
import { fmtSoles, fmtDolares, fmtPercent, fmtAnios } from "../../../../lib/format/format";
import { useSettingsStore } from "../../../../app/stores/settings-store";
import { ResultadoHero } from "./ResultadoHero";
import { ResultadoSecundario } from "./ResultadoSecundario";
import { CompartirButton } from "./CompartirButton";

function fmtMoney(soles: number, moneda: "S/" | "US$", tc: number): string {
  return moneda === "S/" ? fmtSoles(soles) : fmtDolares(soles / tc);
}

export function ResultadosPanel() {
  const inputs = useCalcStore((s) => s.inputs);
  const moneda = useSettingsStore((s) => s.monedaDisplay);
  const out = calcular(inputs);
  const tc = inputs.tipoCambio;

  return (
    <aside
      className="lg:sticky lg:top-4 self-start space-y-3"
      aria-label="Resultados de la calculadora"
    >
      <ResultadoHero label="Yield neto" value={fmtPercent(out.yieldNeto)} tone="primary" />
      <ResultadoHero label="Cash-on-cash" value={fmtPercent(out.cashOnCash)} tone="warm" />
      <ResultadoHero label="Cashflow / mes" value={fmtMoney(out.cashflowMensual, moneda, tc)} tone="yellow" />

      <div
        className="rounded-lg border p-4"
        style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
      >
        <ResultadoSecundario label="Yield bruto" value={fmtPercent(out.yieldBruto)} />
        <ResultadoSecundario label="Cap rate" value={fmtPercent(out.capRate)} />
        <ResultadoSecundario label="Inversión inicial" value={fmtMoney(out.inversionInicial, moneda, tc)} />
        <ResultadoSecundario label="Costos de cierre" value={fmtMoney(out.costosCierre.total, moneda, tc)} />
        <ResultadoSecundario label="Cuota hipoteca" value={fmtMoney(out.cuotaMensual, moneda, tc)} />
        <ResultadoSecundario label="Cashflow anual" value={fmtMoney(out.cashflowAnual, moneda, tc)} />
        <ResultadoSecundario label="Payback simple" value={fmtAnios(out.paybackAnios)} />
        <ResultadoSecundario label="Multiplicador alquiler" value={out.multiplicadorAlquiler.toFixed(1)} />
      </div>
      <CompartirButton />
    </aside>
  );
}
