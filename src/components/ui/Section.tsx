import { useState, type ReactNode } from "react";

type Props = {
  title: string;
  icon?: string;
  defaultOpen?: boolean;
  children: ReactNode;
};

export function Section({ title, icon, defaultOpen = true, children }: Props) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section
      className="rounded-lg border"
      style={{ borderColor: "var(--color-border)", background: "var(--color-surface)" }}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full px-4 py-3 flex items-center justify-between text-left"
      >
        <span className="font-semibold">
          {icon && <span className="mr-2">{icon}</span>}
          {title}
        </span>
        <span aria-hidden className="opacity-60">{open ? "▾" : "▸"}</span>
      </button>
      {open && <div className="px-4 pb-4 space-y-3">{children}</div>}
    </section>
  );
}
