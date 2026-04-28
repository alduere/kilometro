import { Section } from "../../../../components/ui/Section";
import { CurrencyInput } from "../../../../components/ui/CurrencyInput";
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
          value={inputs.rentaMensualSoles}
          onChange={(v) => setInput("rentaMensualSoles", v)}
          moneda="S/"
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
