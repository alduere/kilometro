import { useSearchParams, useNavigate } from "react-router";
import { useEscenariosStore } from "./escenarios-store";
import { useCalcStore } from "./store";
import { useSettingsStore } from "../../../app/stores/settings-store";
import { calcular } from "../../../lib/finance/calcular";
import { fmtSoles, fmtDolares, fmtPercent, fmtAnios } from "../../../lib/format/format";
import { Button } from "../../../components/ui/Button";

const MAX = 4;

type Row = {
  label: string;
  values: number[];          // por escenario, en soles para money rows o decimal para percent
  format: (n: number) => string;
  betterIsHigher: boolean;
};

function fmtMoney(soles: number, moneda: "S/" | "US$", tc: number): string {
  return moneda === "S/" ? fmtSoles(soles) : fmtDolares(soles / tc);
}

export default function ComparadorEscenarios() {
  const [params] = useSearchParams();
  const ids = (params.get("ids") ?? "").split(",").filter(Boolean).slice(0, MAX);
  const escenarios = useEscenariosStore((s) => s.escenarios).filter((e) => ids.includes(e.id));
  const moneda = useSettingsStore((s) => s.monedaDisplay);
  const setActivo = useEscenariosStore((s) => s.setActivo);
  const setInputs = useCalcStore((s) => s.setInputs);
  const navigate = useNavigate();

  if (escenarios.length === 0) {
    return (
      <div className="p-6 max-w-3xl mx-auto">
        <p>Selecciona al menos 2 escenarios desde la calculadora para comparar.</p>
      </div>
    );
  }

  const outs = escenarios.map((e) => calcular(e.inputs));

  const rows: Row[] = [
    { label: "Yield bruto", values: outs.map((o) => o.yieldBruto), format: fmtPercent, betterIsHigher: true },
    { label: "Yield neto", values: outs.map((o) => o.yieldNeto), format: fmtPercent, betterIsHigher: true },
    { label: "Cap rate", values: outs.map((o) => o.capRate), format: fmtPercent, betterIsHigher: true },
    { label: "Cash-on-cash", values: outs.map((o) => o.cashOnCash), format: fmtPercent, betterIsHigher: true },
    {
      label: "Cashflow / mes",
      values: outs.map((o) => o.cashflowMensual),
      format: (n) => fmtMoney(n, moneda, escenarios[0].inputs.tipoCambio),
      betterIsHigher: true,
    },
    {
      label: "Inversión inicial",
      values: outs.map((o) => o.inversionInicial),
      format: (n) => fmtMoney(n, moneda, escenarios[0].inputs.tipoCambio),
      betterIsHigher: false,
    },
    {
      label: "Cuota mensual",
      values: outs.map((o) => o.cuotaMensual),
      format: (n) => fmtMoney(n, moneda, escenarios[0].inputs.tipoCambio),
      betterIsHigher: false,
    },
    {
      label: "Payback simple",
      values: outs.map((o) => o.paybackAnios),
      format: fmtAnios,
      betterIsHigher: false, // menos es mejor
    },
  ];

  function bestIndex(values: number[], higherIsBetter: boolean): number {
    if (values.every((v) => !isFinite(v))) return -1;
    let best = 0;
    for (let i = 1; i < values.length; i++) {
      const a = values[i];
      const b = values[best];
      if (!isFinite(a)) continue;
      if (!isFinite(b) || (higherIsBetter ? a > b : a < b)) best = i;
    }
    return best;
  }

  const onVolverEditar = (id: string) => {
    const e = escenarios.find((x) => x.id === id);
    if (!e) return;
    setActivo(id);
    setInputs(e.inputs);
    navigate("/inmobiliario/calculadora");
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Comparar escenarios</h1>
      <div className="overflow-x-auto">
        <table
          className="w-full border-collapse"
          style={{ background: "var(--color-surface)" }}
        >
          <thead>
            <tr>
              <th className="text-left p-3 text-sm uppercase opacity-70">&nbsp;</th>
              {escenarios.map((e) => (
                <th key={e.id} className="text-left p-3">
                  <div className="font-semibold">{e.nombre}</div>
                  <Button variant="ghost" className="mt-1 text-xs" onClick={() => onVolverEditar(e.id)}>
                    Editar
                  </Button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const winner = bestIndex(row.values, row.betterIsHigher);
              return (
                <tr key={row.label} className="border-t" style={{ borderColor: "var(--color-border)" }}>
                  <td className="p-3 text-sm">{row.label}</td>
                  {row.values.map((v, i) => (
                    <td key={i} className="p-3 num">
                      <span style={{ color: i === winner ? "var(--color-success)" : undefined, fontWeight: i === winner ? 700 : 500 }}>
                        {row.format(v)}{i === winner && " 🥇"}
                      </span>
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
