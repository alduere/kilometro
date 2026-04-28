import { Section } from "../../../../components/ui/Section";
import { CurrencyInput } from "../../../../components/ui/CurrencyInput";
import { Switch } from "../../../../components/ui/Switch";
import { NumberInput } from "../../../../components/ui/NumberInput";
import { useCalcStore } from "../store";
import { calcular } from "../../../../lib/finance/calcular";
import { fmtSoles } from "../../../../lib/format/format";
import { aSoles } from "../../../../lib/finance/normalize";
import { estimarPredialMensual } from "../../../../lib/peru/predial";
import { estimarArbitriosMensual } from "../../../../lib/peru/arbitrios";
import type { CalcInputs } from "../types";

const SEGURO_FACTOR_ANUAL = 0.0005;

function precioSolesOf(i: CalcInputs): number {
  return aSoles(i.precio, i.monedaPrecio, i.tipoCambio);
}
function estimarPredialDe(i: CalcInputs): number {
  return estimarPredialMensual(precioSolesOf(i) * i.autoavaluoPct);
}
function estimarArbitriosDe(i: CalcInputs): number {
  return estimarArbitriosMensual(precioSolesOf(i));
}
function estimarSeguroDe(i: CalcInputs): number {
  return (precioSolesOf(i) * SEGURO_FACTOR_ANUAL) / 12;
}

type RowProps = {
  label: string;
  computed: number;
  override: number | null;
  onChange: (v: number | null) => void;
};

function GastoRow({ label, computed, override, onChange }: RowProps) {
  const editing = override !== null;
  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <span className="text-sm">{label}</span>
      <div className="flex items-center gap-3">
        {editing ? (
          <NumberInput label="" value={override ?? 0} onChange={(v) => onChange(v)} />
        ) : (
          <span className="text-sm num opacity-80">{fmtSoles(computed)}</span>
        )}
        <Switch
          label={editing ? "Editar" : "Auto"}
          value={editing}
          onChange={(b) => onChange(b ? computed : null)}
        />
      </div>
    </div>
  );
}

export function GastosSection() {
  const inputs = useCalcStore((s) => s.inputs);
  const setInput = useCalcStore((s) => s.setInput);
  const out = calcular(inputs);

  return (
    <Section title="Gastos operativos mensuales" icon="🔧" defaultOpen={false}>
      <div className="grid grid-cols-2 gap-3">
        <CurrencyInput
          label="Mantenimiento / HOA"
          value={inputs.mantenimientoSoles}
          onChange={(v) => setInput("mantenimientoSoles", v)}
          moneda="S/"
        />
        <CurrencyInput
          label="Otros"
          value={inputs.otrosGastosSoles}
          onChange={(v) => setInput("otrosGastosSoles", v)}
          moneda="S/"
        />
      </div>
      <GastoRow
        label="Predial mensual"
        computed={estimarPredialDe(inputs)}
        override={inputs.predialMensualOverride}
        onChange={(v) => setInput("predialMensualOverride", v)}
      />
      <GastoRow
        label="Arbitrios mensual"
        computed={estimarArbitriosDe(inputs)}
        override={inputs.arbitriosMensualOverride}
        onChange={(v) => setInput("arbitriosMensualOverride", v)}
      />
      <GastoRow
        label="Seguro multi-riesgo mensual"
        computed={estimarSeguroDe(inputs)}
        override={inputs.seguroMensualOverride}
        onChange={(v) => setInput("seguroMensualOverride", v)}
      />
      <div
        className="flex justify-between font-semibold pt-2 border-t mt-2"
        style={{ borderColor: "var(--color-border)" }}
      >
        <span>Total mensual</span>
        <span className="num">{fmtSoles(out.gastosMensualesTotal)}</span>
      </div>
    </Section>
  );
}
