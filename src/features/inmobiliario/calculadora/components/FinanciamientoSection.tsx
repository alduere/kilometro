import { Section } from "../../../../components/ui/Section";
import { Switch } from "../../../../components/ui/Switch";
import { Slider } from "../../../../components/ui/Slider";
import { PercentInput } from "../../../../components/ui/PercentInput";
import { NumberInput } from "../../../../components/ui/NumberInput";
import { useCalcStore } from "../store";
import { calcular } from "../../../../lib/finance/calcular";
import { fmtSoles, fmtPercent } from "../../../../lib/format/format";

export function FinanciamientoSection() {
  const inputs = useCalcStore((s) => s.inputs);
  const setInput = useCalcStore((s) => s.setInput);
  const out = calcular(inputs);

  return (
    <Section title="Financiamiento" icon="🏦">
      <Switch
        label="Compra al contado (sin hipoteca)"
        value={inputs.alContado}
        onChange={(b) => setInput("alContado", b)}
      />
      <div
        className="grid grid-cols-2 gap-3"
        style={{ opacity: inputs.alContado ? 0.4 : 1, pointerEvents: inputs.alContado ? "none" : "auto" }}
      >
        <Slider
          label="Cuota inicial"
          value={Math.round(inputs.inicialPct * 100)}
          min={0}
          max={100}
          step={1}
          onChange={(v) => setInput("inicialPct", v / 100)}
          format={(v) => `${v}%`}
        />
        <PercentInput
          label="TEA"
          value={inputs.teaPct}
          onChange={(v) => setInput("teaPct", v)}
        />
        <NumberInput
          label="Plazo (años)"
          value={inputs.plazoAnios}
          onChange={(v) => setInput("plazoAnios", Math.max(1, Math.floor(v)))}
          step={1}
          min={1}
          max={40}
        />
      </div>
      <div
        className="text-sm grid grid-cols-3 gap-3 pt-2 border-t"
        style={{ borderColor: "var(--color-border)" }}
      >
        <div>
          <div className="text-xs uppercase opacity-70">Crédito</div>
          <div className="num">{fmtSoles(out.credito)}</div>
        </div>
        <div>
          <div className="text-xs uppercase opacity-70">Cuota mensual</div>
          <div className="num font-semibold">{fmtSoles(out.cuotaMensual)}</div>
        </div>
        <div>
          <div className="text-xs uppercase opacity-70">Total intereses</div>
          <div className="num">{fmtSoles(out.totalInteresesPlazo)}</div>
        </div>
      </div>
      <p className="text-xs opacity-60">TEA actual: {fmtPercent(inputs.teaPct)}</p>
    </Section>
  );
}
