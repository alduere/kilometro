import { useEffect, useState } from "react";
import { decodeInputs } from "../../../../lib/url-state/codec";
import { useCalcStore } from "../store";

/**
 * Si la URL trae #k=<encoded>, carga los inputs decodificados al montar.
 * Devuelve true si se cargó algo desde URL (para mostrar el banner).
 */
export function useUrlInputs(): boolean {
  const setInputs = useCalcStore((s) => s.setInputs);
  const [cargadoDesdeUrl, setCargado] = useState(false);

  useEffect(() => {
    const hash = window.location.hash;
    const match = /^#k=(.+)$/.exec(hash);
    if (!match) return;
    const decoded = decodeInputs(match[1]);
    if (decoded) {
      setInputs(decoded);
      // Sincroniza con state externo (window.location.hash) una sola vez al montar.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCargado(true);
      // Limpia el hash para que recargas no re-disparen
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, [setInputs]);

  return cargadoDesdeUrl;
}
