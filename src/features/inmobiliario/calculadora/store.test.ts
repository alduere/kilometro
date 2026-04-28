import { describe, it, expect, beforeEach } from "vitest";
import { useCalcStore } from "./store";
import { calcInputsDefault } from "./defaults";

describe("calc store", () => {
  beforeEach(() => {
    useCalcStore.setState(useCalcStore.getInitialState(), true);
  });

  it("default inputs match defaults", () => {
    expect(useCalcStore.getState().inputs).toEqual(calcInputsDefault);
  });

  it("setInput actualiza un campo", () => {
    useCalcStore.getState().setInput("precio", 100_000);
    expect(useCalcStore.getState().inputs.precio).toBe(100_000);
  });

  it("setInputs reemplaza todos los inputs", () => {
    useCalcStore.getState().setInputs({ ...calcInputsDefault, precio: 200_000 });
    expect(useCalcStore.getState().inputs.precio).toBe(200_000);
  });

  it("reset restaura defaults", () => {
    useCalcStore.getState().setInput("precio", 999);
    useCalcStore.getState().reset();
    expect(useCalcStore.getState().inputs).toEqual(calcInputsDefault);
  });
});
