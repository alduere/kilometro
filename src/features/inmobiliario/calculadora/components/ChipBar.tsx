import { useNavigate } from "react-router";
import { useCalcStore } from "../store";
import { useEscenariosStore } from "../escenarios-store";
import { Chip } from "../../../../components/ui/Chip";
import { Button } from "../../../../components/ui/Button";

function isModified(activo: { inputs: unknown } | undefined, current: unknown): boolean {
  if (!activo) return false;
  return JSON.stringify(activo.inputs) !== JSON.stringify(current);
}

export function ChipBar() {
  const inputs = useCalcStore((s) => s.inputs);
  const setInputs = useCalcStore((s) => s.setInputs);
  const reset = useCalcStore((s) => s.reset);

  const escenarios = useEscenariosStore((s) => s.escenarios);
  const activoId = useEscenariosStore((s) => s.activoId);
  const seleccionIds = useEscenariosStore((s) => s.seleccionIds);
  const crear = useEscenariosStore((s) => s.crear);
  const actualizar = useEscenariosStore((s) => s.actualizar);
  const renombrar = useEscenariosStore((s) => s.renombrar);
  const eliminar = useEscenariosStore((s) => s.eliminar);
  const setActivo = useEscenariosStore((s) => s.setActivo);
  const toggle = useEscenariosStore((s) => s.toggleSeleccion);

  const activo = escenarios.find((e) => e.id === activoId);
  const modificado = isModified(activo, inputs);
  const navigate = useNavigate();

  const onNuevo = () => {
    setActivo(null);
    reset();
  };

  const onCargar = (id: string) => {
    const e = escenarios.find((x) => x.id === id);
    if (!e) return;
    setActivo(id);
    setInputs(e.inputs);
  };

  const onGuardar = () => {
    if (activoId) {
      actualizar(activoId, inputs);
    } else {
      const nombre = prompt("Nombre del escenario:");
      if (nombre) crear(nombre, inputs);
    }
  };

  const onGuardarComo = () => {
    const nombre = prompt("Nombre del nuevo escenario:");
    if (nombre) crear(nombre, inputs);
  };

  const onRenombrar = (id: string) => {
    const actual = escenarios.find((e) => e.id === id);
    if (!actual) return;
    const nombre = prompt("Nuevo nombre:", actual.nombre);
    if (nombre) renombrar(id, nombre);
  };

  const onEliminar = (id: string) => {
    if (confirm("¿Eliminar este escenario?")) eliminar(id);
  };

  const onComparar = () => {
    if (seleccionIds.length < 2) return;
    navigate(`/inmobiliario/calculadora/comparar?ids=${seleccionIds.join(",")}`);
  };

  return (
    <div className="flex items-center gap-2 flex-wrap mb-4">
      <Button variant="ghost" onClick={onNuevo}>+ Nuevo</Button>
      {escenarios.map((e) => (
        <span key={e.id} className="inline-flex items-center gap-1">
          <Chip
            active={e.id === activoId}
            selected={seleccionIds.includes(e.id)}
            modified={e.id === activoId && modificado}
            onClick={() => onCargar(e.id)}
          >
            {e.nombre}
          </Chip>
          <button
            type="button"
            aria-label={`Comparar ${e.nombre}`}
            title="Comparar"
            className="text-xs px-1 opacity-60 hover:opacity-100"
            onClick={() => toggle(e.id)}
          >
            {seleccionIds.includes(e.id) ? "☑" : "☐"}
          </button>
          <button
            type="button"
            aria-label={`Renombrar ${e.nombre}`}
            title="Renombrar"
            className="text-xs px-1 opacity-60 hover:opacity-100"
            onClick={() => onRenombrar(e.id)}
          >
            ✏️
          </button>
          <button
            type="button"
            aria-label={`Eliminar ${e.nombre}`}
            title="Eliminar"
            className="text-xs px-1 opacity-60 hover:opacity-100"
            onClick={() => onEliminar(e.id)}
          >
            🗑
          </button>
        </span>
      ))}
      <div className="ml-auto flex gap-2">
        <Button variant="ghost" onClick={onGuardar} disabled={!modificado && !!activoId}>
          {activoId ? "Guardar" : "Guardar..."}
        </Button>
        <Button variant="ghost" onClick={onGuardarComo}>Guardar como</Button>
        <Button onClick={onComparar} disabled={seleccionIds.length < 2}>
          Comparar ({seleccionIds.length})
        </Button>
      </div>
    </div>
  );
}
