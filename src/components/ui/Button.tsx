import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant };

export function Button({ variant = "primary", className = "", style, ...rest }: Props) {
  const base =
    "px-4 py-2 rounded-md text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed";
  const styleByVariant: Record<Variant, React.CSSProperties> = {
    primary: { background: "var(--color-primary)", color: "white" },
    secondary: { background: "var(--color-accent-warm)", color: "white" },
    ghost: { background: "transparent", color: "var(--color-text)", border: "1px solid var(--color-border)" },
  };
  return <button className={`${base} ${className}`} style={{ ...styleByVariant[variant], ...style }} {...rest} />;
}
