import { create } from "zustand";
import { persist } from "zustand/middleware";
import { nanoid } from "nanoid";
import type { CalcInputs } from "./types";

export type Escenario = {
  id: string;
  nombre: string;
  creadoEn: number;
  actualizadoEn: number;
  inputs: CalcInputs;
};

type State = {
  escenarios: Escenario[];
  activoId: string | null;
  seleccionIds: string[];
  crear: (nombre: string, inputs: CalcInputs) => string;
  actualizar: (id: string, inputs: CalcInputs) => void;
  renombrar: (id: string, nombre: string) => void;
  eliminar: (id: string) => void;
  setActivo: (id: string | null) => void;
  toggleSeleccion: (id: string) => void;
  limpiarSeleccion: () => void;
};

export const useEscenariosStore = create<State>()(
  persist(
    (set) => ({
      escenarios: [],
      activoId: null,
      seleccionIds: [],
      crear: (nombre, inputs) => {
        const id = nanoid(8);
        const now = Date.now();
        set((s) => ({
          escenarios: [
            ...s.escenarios,
            { id, nombre, creadoEn: now, actualizadoEn: now, inputs },
          ],
          activoId: id,
        }));
        return id;
      },
      actualizar: (id, inputs) =>
        set((s) => ({
          escenarios: s.escenarios.map((e) =>
            e.id === id ? { ...e, inputs, actualizadoEn: Date.now() } : e,
          ),
        })),
      renombrar: (id, nombre) =>
        set((s) => ({
          escenarios: s.escenarios.map((e) => (e.id === id ? { ...e, nombre } : e)),
        })),
      eliminar: (id) =>
        set((s) => ({
          escenarios: s.escenarios.filter((e) => e.id !== id),
          activoId: s.activoId === id ? null : s.activoId,
          seleccionIds: s.seleccionIds.filter((sid) => sid !== id),
        })),
      setActivo: (id) => set({ activoId: id }),
      toggleSeleccion: (id) =>
        set((s) => ({
          seleccionIds: s.seleccionIds.includes(id)
            ? s.seleccionIds.filter((x) => x !== id)
            : [...s.seleccionIds, id],
        })),
      limpiarSeleccion: () => set({ seleccionIds: [] }),
    }),
    { name: "kilometro:inmobiliario:calculadora:escenarios" },
  ),
);
