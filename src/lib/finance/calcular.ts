import { aSoles } from "./normalize";
import { cuotaMensualFrances, montoCredito, totalIntereses } from "./cuota";
import {
  noi,
  yieldBruto,
  yieldNeto,
  capRate,
  cashOnCash,
  paybackSimple,
  multiplicadorAlquiler,
} from "./yield";
import { cashflowMensual } from "./cashflow";
import { calcularAlcabala } from "../peru/alcabala";
import { estimarNotaria } from "../peru/notaria";
import { calcularSunarp } from "../peru/sunarp";
import { calcularIgvCompra } from "../peru/igv";
import { estimarPredialMensual } from "../peru/predial";
import { estimarArbitriosMensual } from "../peru/arbitrios";
import { ITF_PCT, IGV_PCT } from "../peru/constants";
import type {
  CalcInputs,
  CalcOutputs,
} from "../../features/inmobiliario/calculadora/types";

const SEGURO_FACTOR_ANUAL = 0.0005;

function pickOrDefault(override: number | null, computed: number): number {
  return override ?? computed;
}

export function calcular(inputs: CalcInputs): CalcOutputs {
  const precioSoles = aSoles(inputs.precio, inputs.monedaPrecio, inputs.tipoCambio);
  const rentaMensualSoles = aSoles(inputs.rentaMensual, inputs.monedaRenta, inputs.tipoCambio);
  const autoavaluoSoles = precioSoles * inputs.autoavaluoPct;

  // --- costos cierre ---
  // Primera venta del constructor (nuevo) está inafecta de alcabala —
  // la transferencia ya está afecta a IGV (cuando aplica) y la
  // alcabala no se aplica a operaciones gravadas con IGV.
  const alcabalaCalculada =
    inputs.tipoInmueble === "nuevo" ? 0 : calcularAlcabala(autoavaluoSoles);
  const alcabala = pickOrDefault(inputs.alcabalaOverride, alcabalaCalculada);
  const notaria = pickOrDefault(inputs.notariaOverride, estimarNotaria(precioSoles));
  const sunarp = pickOrDefault(inputs.sunarpOverride, calcularSunarp(precioSoles));
  const comisionBase = inputs.comisionInmobiliaria ? precioSoles * inputs.comisionPct : 0;
  const comisionInmobiliaria = comisionBase * (1 + IGV_PCT); // comisión + IGV
  const igv = pickOrDefault(
    inputs.igvOverride,
    calcularIgvCompra(precioSoles, inputs.tipoInmueble, inputs.tipoComprador),
  );
  const itf = precioSoles * ITF_PCT;
  const tasacion = inputs.tasacionSoles;

  const costosCierreTotal = alcabala + notaria + sunarp + comisionInmobiliaria + tasacion + igv + itf;

  // --- financiamiento ---
  const credito = inputs.alContado ? 0 : montoCredito(precioSoles, inputs.inicialPct);
  const cuotaMensual = inputs.alContado
    ? 0
    : cuotaMensualFrances(credito, inputs.teaPct, inputs.plazoAnios);
  const totalInteresesPlazo = inputs.alContado
    ? 0
    : totalIntereses(cuotaMensual, inputs.plazoAnios * 12, credito);

  const inicialMonto = inputs.alContado ? precioSoles : precioSoles * inputs.inicialPct;
  const inversionInicial = inicialMonto + costosCierreTotal;

  // --- gastos operativos ---
  const predial = pickOrDefault(inputs.predialMensualOverride, estimarPredialMensual(autoavaluoSoles));
  const arbitrios = pickOrDefault(inputs.arbitriosMensualOverride, estimarArbitriosMensual(precioSoles));
  const seguro = pickOrDefault(
    inputs.seguroMensualOverride,
    (precioSoles * SEGURO_FACTOR_ANUAL) / 12,
  );
  const gastosMensualesTotal =
    inputs.mantenimientoSoles + predial + arbitrios + seguro + inputs.otrosGastosSoles;

  // --- métricas (renta normalizada a soles) ---
  const yieldB = yieldBruto(rentaMensualSoles, precioSoles);
  const yieldN = yieldNeto(rentaMensualSoles, inputs.vacanciaPct, gastosMensualesTotal, precioSoles);
  const cap = capRate(rentaMensualSoles, inputs.vacanciaPct, gastosMensualesTotal, precioSoles, costosCierreTotal);
  const coc = cashOnCash(rentaMensualSoles, inputs.vacanciaPct, gastosMensualesTotal, cuotaMensual, inversionInicial);
  const cfMensual = cashflowMensual(rentaMensualSoles, cuotaMensual, gastosMensualesTotal, inputs.vacanciaPct);
  const cfAnual =
    noi(rentaMensualSoles, inputs.vacanciaPct, gastosMensualesTotal) - cuotaMensual * 12;
  const payback = paybackSimple(inversionInicial, cfAnual);
  const mult = multiplicadorAlquiler(precioSoles, rentaMensualSoles);

  return {
    precioSoles,
    autoavaluoSoles,
    costosCierre: {
      alcabala,
      notaria,
      sunarp,
      comisionInmobiliaria,
      tasacion,
      igv,
      itf,
      total: costosCierreTotal,
    },
    credito,
    cuotaMensual,
    totalInteresesPlazo,
    inversionInicial,
    gastosMensualesTotal,
    yieldBruto: yieldB,
    yieldNeto: yieldN,
    capRate: cap,
    cashOnCash: coc,
    cashflowMensual: cfMensual,
    cashflowAnual: cfAnual,
    paybackAnios: payback,
    multiplicadorAlquiler: mult,
  };
}
