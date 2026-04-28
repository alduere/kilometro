import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Moneda } from "../../lib/finance/normalize";
import { TIPO_CAMBIO_DEFAULT } from "../../lib/peru/tipo-cambio";

export type Theme = "light" | "dark" | "auto";

type SettingsState = {
  theme: Theme;
  monedaDisplay: Moneda;
  tipoCambio: number;
  setTheme: (t: Theme) => void;
  setMonedaDisplay: (m: Moneda) => void;
  setTipoCambio: (n: number) => void;
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: "auto",
      monedaDisplay: "S/",
      tipoCambio: TIPO_CAMBIO_DEFAULT,
      setTheme: (theme) => set({ theme }),
      setMonedaDisplay: (monedaDisplay) => set({ monedaDisplay }),
      setTipoCambio: (tipoCambio) => set({ tipoCambio }),
    }),
    { name: "kilometro:settings" },
  ),
);
