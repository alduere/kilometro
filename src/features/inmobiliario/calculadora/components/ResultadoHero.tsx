type Tone = "primary" | "warm" | "yellow";

type Props = {
  label: string;
  value: string;
  tone: Tone;
};

const toneStyle: Record<Tone, React.CSSProperties> = {
  primary: { background: "linear-gradient(135deg, var(--color-primary), var(--color-primary-hover))", color: "white" },
  warm: { background: "linear-gradient(135deg, var(--color-accent-warm), var(--color-accent-warm-hover))", color: "white" },
  yellow: { background: "var(--color-accent-yellow)", color: "#5a3d00" },
};

export function ResultadoHero({ label, value, tone }: Props) {
  return (
    <div
      className="rounded-xl p-4 shadow-sm"
      style={toneStyle[tone]}
      aria-live="polite"
    >
      <div className="text-xs uppercase tracking-wide opacity-85 font-semibold">{label}</div>
      <div className="text-2xl font-bold num mt-1">{value}</div>
    </div>
  );
}
