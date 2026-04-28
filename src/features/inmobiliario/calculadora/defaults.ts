import type { CalcInputs } from "./types";
import { TIPO_CAMBIO_DEFAULT } from "../../../lib/peru/tipo-cambio";

export const calcInputsDefault: CalcInputs = {
  precio: 80_000,
  monedaPrecio: "US$",
  tipoInmueble: "usado",
  autoavaluoPct: 0.7,
  alContado: false,
  inicialPct: 0.20,
  teaPct: 0.085,
  plazoAnios: 20,
  alcabalaOverride: null,
  notariaOverride: null,
  sunarpOverride: null,
  comisionInmobiliaria: false,
  comisionPct: 0.03,
  tasacionSoles: 600,
  igvOverride: null,
  rentaMensual: 1500,
  monedaRenta: "S/",
  vacanciaPct: 0.05,
  mantenimientoSoles: 80,
  predialMensualOverride: null,
  arbitriosMensualOverride: null,
  seguroMensualOverride: null,
  otrosGastosSoles: 0,
  tipoCambio: TIPO_CAMBIO_DEFAULT,
};
