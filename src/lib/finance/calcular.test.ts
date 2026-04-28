import { describe, it, expect } from "vitest";
import { calcular } from "./calcular";
import type { CalcInputs } from "../../features/inmobiliario/calculadora/types";

const baseInputs: CalcInputs = {
  precio: 80_000,            // ~ US$ 80k
  monedaPrecio: "US$",
  tipoInmueble: "usado",
  tipoComprador: "natural",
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
  tipoCambio: 3.78,
};

describe("calcular", () => {
  it("retorna outputs con campos esperados", () => {
    const out = calcular(baseInputs);
    expect(out.precioSoles).toBeCloseTo(80_000 * 3.78, 0);
    expect(out.cuotaMensual).toBeGreaterThan(0);
    expect(out.yieldBruto).toBeGreaterThan(0);
    expect(out.yieldNeto).toBeLessThan(out.yieldBruto);
    expect(out.costosCierre.alcabala).toBeGreaterThanOrEqual(0);
    expect(out.costosCierre.igv).toBe(0); // usado
  });

  it("nuevo + persona natural: NO incluye IGV (inafecto)", () => {
    const out = calcular({ ...baseInputs, tipoInmueble: "nuevo", tipoComprador: "natural" });
    expect(out.costosCierre.igv).toBe(0);
  });

  it("nuevo + persona jurídica: incluye IGV en costos de cierre", () => {
    const out = calcular({ ...baseInputs, tipoInmueble: "nuevo", tipoComprador: "juridica" });
    expect(out.costosCierre.igv).toBeGreaterThan(0);
  });

  it("nuevo: alcabala = 0 (primera venta exonerada)", () => {
    const out = calcular({ ...baseInputs, tipoInmueble: "nuevo" });
    expect(out.costosCierre.alcabala).toBe(0);
  });

  it("usado: alcabala se calcula normal cuando supera 10 UIT", () => {
    const out = calcular({ ...baseInputs, tipoInmueble: "usado", precio: 200_000, monedaPrecio: "S/" });
    expect(out.costosCierre.alcabala).toBeGreaterThan(0);
  });

  it("alContado: cuota 0, credito 0, inversion = precio + cierre", () => {
    const out = calcular({ ...baseInputs, alContado: true });
    expect(out.cuotaMensual).toBe(0);
    expect(out.credito).toBe(0);
    expect(out.inversionInicial).toBeCloseTo(out.precioSoles + out.costosCierre.total, 0);
  });

  it("override de alcabala se respeta", () => {
    const out = calcular({ ...baseInputs, alcabalaOverride: 5000 });
    expect(out.costosCierre.alcabala).toBe(5000);
  });

  it("payback Infinity si cashflow ≤ 0", () => {
    const out = calcular({ ...baseInputs, rentaMensual: 100 });
    expect(out.paybackAnios).toBe(Infinity);
  });
});
