import type { ReactNode } from "react";

type Props = {
  active?: boolean;
  selected?: boolean;
  modified?: boolean;
  onClick?: () => void;
  children: ReactNode;
};

export function Chip({ active, selected, modified, onClick, children }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="px-3 py-1.5 rounded-full text-sm border whitespace-nowrap"
      style={{
        borderColor: active ? "var(--color-primary)" : "var(--color-border)",
        background: selected ? "var(--color-primary)" : "var(--color-surface)",
        color: selected ? "white" : "var(--color-text)",
      }}
    >
      {children}
      {active && !selected && " ✓"}
      {modified && <span className="ml-1" aria-label="modificado">●</span>}
    </button>
  );
}
