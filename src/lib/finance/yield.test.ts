import { describe, it, expect } from "vitest";
import {
  noi,
  yieldBruto,
  yieldNeto,
  capRate,
  cashOnCash,
  paybackSimple,
  multiplicadorAlquiler,
} from "./yield";

describe("yields y métricas", () => {
  const precio = 300_000;
  const renta = 1500;          // mensual
  const vacancia = 0.05;
  const gastosMensuales = 250;
  const inversionInicial = 90_000;
  const cuotaMensual = 1100;

  it("NOI = renta efectiva anual - gastos anuales", () => {
    const rentaEfectivaAnual = 1500 * 12 * 0.95; // 17_100
    const gastosAnuales = 250 * 12;              // 3_000
    expect(noi(renta, vacancia, gastosMensuales)).toBeCloseTo(rentaEfectivaAnual - gastosAnuales, 2);
  });

  it("yield bruto = renta_anual / precio", () => {
    expect(yieldBruto(renta, precio)).toBeCloseTo((1500 * 12) / 300_000, 4);
  });

  it("yield neto = NOI / precio", () => {
    const expected = noi(renta, vacancia, gastosMensuales) / precio;
    expect(yieldNeto(renta, vacancia, gastosMensuales, precio)).toBeCloseTo(expected, 4);
  });

  it("cap rate = NOI / (precio + costos cierre)", () => {
    const expected = noi(renta, vacancia, gastosMensuales) / (precio + 10_000);
    expect(capRate(renta, vacancia, gastosMensuales, precio, 10_000)).toBeCloseTo(expected, 4);
  });

  it("cash-on-cash = (NOI - cuota_anual) / inversion_inicial", () => {
    const cashflowAnual = noi(renta, vacancia, gastosMensuales) - cuotaMensual * 12;
    const expected = cashflowAnual / inversionInicial;
    expect(cashOnCash(renta, vacancia, gastosMensuales, cuotaMensual, inversionInicial)).toBeCloseTo(expected, 4);
  });

  it("payback simple = inversion_inicial / cashflow_anual_neto positivo", () => {
    const cashflowAnual = noi(renta, vacancia, gastosMensuales) - cuotaMensual * 12;
    expect(paybackSimple(inversionInicial, cashflowAnual)).toBeCloseTo(inversionInicial / cashflowAnual, 2);
  });

  it("payback retorna Infinity si cashflow ≤ 0", () => {
    expect(paybackSimple(50_000, 0)).toBe(Infinity);
    expect(paybackSimple(50_000, -100)).toBe(Infinity);
  });

  it("multiplicador alquiler = precio / renta_anual", () => {
    expect(multiplicadorAlquiler(300_000, 1500)).toBeCloseTo(300_000 / (1500 * 12), 2);
  });
});
