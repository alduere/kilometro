import { PropiedadSection } from "./components/PropiedadSection";
import { CostosCierreSection } from "./components/CostosCierreSection";
import { FinanciamientoSection } from "./components/FinanciamientoSection";
import { AlquilerSection } from "./components/AlquilerSection";
import { GastosSection } from "./components/GastosSection";
import { ResultadosPanel } from "./components/ResultadosPanel";

export default function CalculadoraPage() {
  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Calculadora de rendimiento</h1>
      {/* ChipBar lo agregamos en Phase 10 */}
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
