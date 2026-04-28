import { create } from "zustand";
import type { CalcInputs } from "./types";
import { calcInputsDefault } from "./defaults";

type State = {
  inputs: CalcInputs;
  setInput: <K extends keyof CalcInputs>(key: K, value: CalcInputs[K]) => void;
  setInputs: (inputs: CalcInputs) => void;
  reset: () => void;
};

export const useCalcStore = create<State>((set) => ({
  inputs: calcInputsDefault,
  setInput: (key, value) => set((s) => ({ inputs: { ...s.inputs, [key]: value } })),
  setInputs: (inputs) => set({ inputs }),
  reset: () => set({ inputs: calcInputsDefault }),
}));
