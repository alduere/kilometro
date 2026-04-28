import { Section } from "../../../../components/ui/Section";
import { CurrencyInput } from "../../../../components/ui/CurrencyInput";
import { ToggleGroup } from "../../../../components/ui/ToggleGroup";
import { PercentInput } from "../../../../components/ui/PercentInput";
import { useCalcStore } from "../store";

export function AlquilerSection() {
  const inputs = useCalcStore((s) => s.inputs);
  const setInput = useCalcStore((s) => s.setInput);
  return (
    <Section title="Alquiler" icon="🏘️">
      <div className="grid grid-cols-2 gap-3">
        <CurrencyInput
          label="Renta mensual"
          value={inputs.rentaMensual}
          onChange={(v) => setInput("rentaMensual", v)}
          moneda={inputs.monedaRenta}
        />
        <ToggleGroup
          label="Moneda renta"
          value={inputs.monedaRenta}
          options={[
            { value: "S/", label: "S/" },
            { value: "US$", label: "US$" },
          ]}
          onChange={(v) => setInput("monedaRenta", v)}
        />
        <PercentInput
          label="Vacancia anual"
          value={inputs.vacanciaPct}
          onChange={(v) => setInput("vacanciaPct", v)}
        />
      </div>
    </Section>
  );
}
