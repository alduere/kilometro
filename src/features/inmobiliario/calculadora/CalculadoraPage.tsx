import { ChipBar } from "./components/ChipBar";
import { PropiedadSection } from "./components/PropiedadSection";
import { CostosCierreSection } from "./components/CostosCierreSection";
import { FinanciamientoSection } from "./components/FinanciamientoSection";
import { AlquilerSection } from "./components/AlquilerSection";
import { GastosSection } from "./components/GastosSection";
import { ResultadosPanel } from "./components/ResultadosPanel";
import { useUrlInputs } from "./hooks/useUrlInputs";
import { useEscenariosStore } from "./escenarios-store";
import { useCalcStore } from "./store";
import { Button } from "../../../components/ui/Button";

export default function CalculadoraPage() {
  const cargadoUrl = useUrlInputs();
  const inputs = useCalcStore((s) => s.inputs);
  const crear = useEscenariosStore((s) => s.crear);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Calculadora de rendimiento</h1>
      {cargadoUrl && (
        <div
          className="mb-4 px-4 py-3 rounded-md border flex items-center justify-between"
          style={{
            background: "var(--color-accent-yellow)",
            borderColor: "var(--color-accent-yellow)",
            color: "#5a3d00",
          }}
        >
          <span className="text-sm">
            Escenario compartido cargado. ¿Quieres guardarlo localmente?
          </span>
          <Button
            variant="ghost"
            onClick={() => {
              const nombre = prompt("Nombre del escenario:");
              if (nombre) crear(nombre, inputs);
            }}
          >
            Guardar como escenario
          </Button>
        </div>
      )}
      <ChipBar />
      <div className="grid grid-cols-1 lg:grid-cols-[1.7fr_1fr] gap-6">
        <div className="space-y-3">
          <PropiedadSection />
          <CostosCierreSection />
          <FinanciamientoSection />
          <AlquilerSection />
          <GastosSection />
        </div>
        <ResultadosPanel />
      </div>
    </div>
  );
}
