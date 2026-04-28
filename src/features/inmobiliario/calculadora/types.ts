import type { Moneda } from "../../../lib/finance/normalize";

export type CalcInputs = {
  // Propiedad
  precio: number;
  monedaPrecio: Moneda;
  tipoInmueble: "nuevo" | "usado";
  tipoComprador: "natural" | "juridica";
  autoavaluoPct: number;        // % del precio (default 0.7)
  // Financiamiento
  alContado: boolean;
  inicialPct: number;           // 0..1
  teaPct: number;               // 0..1
  plazoAnios: number;
  // Costos cierre (overrides; null = usar default calculado)
  alcabalaOverride: number | null;
  notariaOverride: number | null;
  sunarpOverride: number | null;
  comisionInmobiliaria: boolean;
  comisionPct: number;          // 0.03 default
  tasacionSoles: number;        // 600 default
  igvOverride: number | null;
  // Alquiler
  rentaMensual: number;
  monedaRenta: Moneda;
  vacanciaPct: number;
  // Gastos operativos mensuales
  mantenimientoSoles: number;
  predialMensualOverride: number | null;
  arbitriosMensualOverride: number | null;
  seguroMensualOverride: number | null;
  otrosGastosSoles: number;
  // Tipo de cambio (snapshot del escenario)
  tipoCambio: number;
};

export type CalcOutputs = {
  // Insumos derivados (en soles)
  precioSoles: number;
  autoavaluoSoles: number;
  costosCierre: {
    alcabala: number;
    notaria: number;
    sunarp: number;
    comisionInmobiliaria: number;
    tasacion: number;
    igv: number;
    itf: number;
    total: number;
  };
  credito: number;
  cuotaMensual: number;
  totalInteresesPlazo: number;
  inversionInicial: number;
  gastosMensualesTotal: number;
  // Métricas
  yieldBruto: number;
  yieldNeto: number;
  capRate: number;
  cashOnCash: number;
  cashflowMensual: number;
  cashflowAnual: number;
  paybackAnios: number;          // Infinity si cashflow ≤ 0
  multiplicadorAlquiler: number;
};
