import { Section } from "../../../../components/ui/Section";
import { Switch } from "../../../../components/ui/Switch";
import { NumberInput } from "../../../../components/ui/NumberInput";
import { useCalcStore } from "../store";
import { calcular } from "../../../../lib/finance/calcular";
import { fmtSoles } from "../../../../lib/format/format";

type CostoOverrideKey =
  | "alcabalaOverride"
  | "notariaOverride"
  | "sunarpOverride"
  | "igvOverride";

type CostoRowProps = {
  label: string;
  computed: number;
  overrideKey: CostoOverrideKey;
  override: number | null;
  onSetOverride: (v: number | null) => void;
};

function CostoRow({ label, computed, override, onSetOverride }: CostoRowProps) {
  const editing = override !== null;
  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <span className="text-sm">{label}</span>
      <div className="flex items-center gap-3">
        {editing ? (
          <NumberInput
            label=""
            value={override ?? 0}
            onChange={(v) => onSetOverride(v)}
          />
        ) : (
          <span className="text-sm num opacity-80">{fmtSoles(computed)}</span>
        )}
        <Switch
          label={editing ? "Editar" : "Auto"}
          value={editing}
          onChange={(b) => onSetOverride(b ? computed : null)}
        />
      </div>
    </div>
  );
}

export function CostosCierreSection() {
  const inputs = useCalcStore((s) => s.inputs);
  const setInput = useCalcStore((s) => s.setInput);
  const out = calcular(inputs);
  const c = out.costosCierre;

  return (
    <Section title="Costos de cierre" icon="💰" defaultOpen={false}>
      <CostoRow
        label={
          inputs.tipoInmueble === "nuevo"
            ? "Alcabala (exonerada — primera venta)"
            : "Alcabala"
        }
        computed={c.alcabala}
        overrideKey="alcabalaOverride"
        override={inputs.alcabalaOverride}
        onSetOverride={(v) => setInput("alcabalaOverride", v)}
      />
      <CostoRow
        label="Notaría"
        computed={c.notaria}
        overrideKey="notariaOverride"
        override={inputs.notariaOverride}
        onSetOverride={(v) => setInput("notariaOverride", v)}
      />
      <CostoRow
        label="SUNARP (registros)"
        computed={c.sunarp}
        overrideKey="sunarpOverride"
        override={inputs.sunarpOverride}
        onSetOverride={(v) => setInput("sunarpOverride", v)}
      />
      <CostoRow
        label={(() => {
          if (inputs.tipoInmueble === "usado") return "IGV (no aplica en usados)";
          if (inputs.tipoComprador === "natural") return "IGV (inafecto a persona natural)";
          return "IGV (50% del valor × 18%)";
        })()}
        computed={c.igv}
        overrideKey="igvOverride"
        override={inputs.igvOverride}
        onSetOverride={(v) => setInput("igvOverride", v)}
      />
      <div className="flex items-center justify-between py-1">
        <Switch
          label="Comisión inmobiliaria 3% + IGV"
          value={inputs.comisionInmobiliaria}
          onChange={(b) => setInput("comisionInmobiliaria", b)}
        />
        <span className="text-sm num opacity-80">{fmtSoles(c.comisionInmobiliaria)}</span>
      </div>
      <div className="flex items-center justify-between py-1">
        <span className="text-sm">Tasación</span>
        <NumberInput
          label=""
          value={inputs.tasacionSoles}
          onChange={(v) => setInput("tasacionSoles", v)}
        />
      </div>
      <div className="flex items-center justify-between py-1 opacity-70">
        <span className="text-sm">ITF (0.005%)</span>
        <span className="text-sm num">{fmtSoles(c.itf)}</span>
      </div>
      <div
        className="flex items-center justify-between font-semibold pt-2 border-t mt-2"
        style={{ borderColor: "var(--color-border)" }}
      >
        <span>Total</span>
        <span className="num">{fmtSoles(c.total)}</span>
      </div>
    </Section>
  );
}
