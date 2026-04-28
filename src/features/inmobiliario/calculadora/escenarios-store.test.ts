import { describe, it, expect, beforeEach } from "vitest";
import { useEscenariosStore } from "./escenarios-store";
import { calcInputsDefault } from "./defaults";

describe("escenarios-store", () => {
  beforeEach(() => {
    localStorage.clear();
    useEscenariosStore.setState(useEscenariosStore.getInitialState(), true);
  });

  it("agregar escenario", () => {
    const id = useEscenariosStore.getState().crear("Surco 320k", calcInputsDefault);
    const e = useEscenariosStore.getState().escenarios.find((x) => x.id === id);
    expect(e?.nombre).toBe("Surco 320k");
  });

  it("renombrar", () => {
    const id = useEscenariosStore.getState().crear("Surco", calcInputsDefault);
    useEscenariosStore.getState().renombrar(id, "Surco 320k");
    expect(useEscenariosStore.getState().escenarios[0].nombre).toBe("Surco 320k");
  });

  it("actualizar inputs", () => {
    const id = useEscenariosStore.getState().crear("Surco", calcInputsDefault);
    useEscenariosStore.getState().actualizar(id, { ...calcInputsDefault, precio: 999 });
    expect(useEscenariosStore.getState().escenarios[0].inputs.precio).toBe(999);
  });

  it("eliminar", () => {
    const id = useEscenariosStore.getState().crear("Surco", calcInputsDefault);
    useEscenariosStore.getState().eliminar(id);
    expect(useEscenariosStore.getState().escenarios).toHaveLength(0);
  });

  it("toggleSeleccion + multi-select para comparar", () => {
    const a = useEscenariosStore.getState().crear("A", calcInputsDefault);
    const b = useEscenariosStore.getState().crear("B", calcInputsDefault);
    useEscenariosStore.getState().toggleSeleccion(a);
    useEscenariosStore.getState().toggleSeleccion(b);
    expect(useEscenariosStore.getState().seleccionIds).toEqual([a, b]);
  });
});
