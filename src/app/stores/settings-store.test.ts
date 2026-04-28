import { describe, it, expect, beforeEach } from "vitest";
import { useSettingsStore } from "./settings-store";

describe("settings-store", () => {
  beforeEach(() => {
    localStorage.clear();
    useSettingsStore.setState(useSettingsStore.getInitialState(), true);
  });

  it("default theme = auto", () => {
    expect(useSettingsStore.getState().theme).toBe("auto");
  });

  it("setTheme cambia el theme", () => {
    useSettingsStore.getState().setTheme("dark");
    expect(useSettingsStore.getState().theme).toBe("dark");
  });

  it("default monedaDisplay = 'S/'", () => {
    expect(useSettingsStore.getState().monedaDisplay).toBe("S/");
  });

  it("setTipoCambio actualiza valor", () => {
    useSettingsStore.getState().setTipoCambio(4.0);
    expect(useSettingsStore.getState().tipoCambio).toBe(4.0);
  });
});
