import { useState } from "react";
import { useCalcStore } from "../store";
import { encodeInputs } from "../../../../lib/url-state/codec";
import { Button } from "../../../../components/ui/Button";

export function CompartirButton() {
  const inputs = useCalcStore((s) => s.inputs);
  const [copiado, setCopiado] = useState(false);

  const onCopiar = async () => {
    const url = `${window.location.origin}${window.location.pathname}#k=${encodeInputs(inputs)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      prompt("Copia el link:", url);
    }
  };

  return (
    <Button variant="ghost" onClick={onCopiar} className="w-full">
      {copiado ? "✓ Copiado" : "🔗 Copiar link"}
    </Button>
  );
}
