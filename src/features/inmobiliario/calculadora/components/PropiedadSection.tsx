import { Section } from "../../../../components/ui/Section";
import { CurrencyInput } from "../../../../components/ui/CurrencyInput";
import { ToggleGroup } from "../../../../components/ui/ToggleGroup";
import { PercentInput } from "../../../../components/ui/PercentInput";
import { NumberInput } from "../../../../components/ui/NumberInput";
import { useCalcStore } from "../store";
import { useSettingsStore } from "../../../../app/stores/settings-store";

export function PropiedadSection() {
  const inputs = useCalcStore((s) => s.inputs);
  const setInput = useCalcStore((s) => s.setInput);
  const setInputs = useCalcStore((s) => s.setInputs);
  const tipoCambioGlobal = useSettingsStore((s) => s.tipoCambio);

  return (
    <Section title="Propiedad" icon="🏠">
      <div className="grid grid-cols-2 gap-3">
        <CurrencyInput
          label="Precio de compra"
          value={inputs.precio}
          onChange={(v) => setInput("precio", v)}
          moneda={inputs.monedaPrecio}
        />
        <ToggleGroup
          label="Moneda"
          value={inputs.monedaPrecio}
          options={[
            { value: "S/", label: "S/" },
            { value: "US$", label: "US$" },
          ]}
          onChange={(v) => setInput("monedaPrecio", v)}
        />
        <ToggleGroup
          label="Tipo"
          value={inputs.tipoInmueble}
          options={[
            { value: "usado", label: "Usado" },
            { value: "nuevo", label: "Nuevo" },
          ]}
          onChange={(v) => setInput("tipoInmueble", v)}
        />
        <ToggleGroup
          label="Comprador"
          value={inputs.tipoComprador}
          options={[
            { value: "natural", label: "P. natural" },
            { value: "juridica", label: "P. jurídica" },
          ]}
          onChange={(v) => setInput("tipoComprador", v)}
        />
        <PercentInput
          label="Autoavalúo (% del precio)"
          value={inputs.autoavaluoPct}
          onChange={(v) => setInput("autoavaluoPct", v)}
        />
      </div>
      <div className="pt-2 border-t" style={{ borderColor: "var(--color-border)" }}>
        <NumberInput
          label="Tipo de cambio S/ por US$"
          value={inputs.tipoCambio}
          onChange={(v) => {
            // mantenemos en sync con el global por conveniencia; el escenario guarda su snapshot
            setInputs({ ...inputs, tipoCambio: v });
          }}
        />
        <p className="text-xs opacity-70 mt-1">
          Default global: {tipoCambioGlobal.toFixed(2)}
        </p>
      </div>
    </Section>
  );
}
