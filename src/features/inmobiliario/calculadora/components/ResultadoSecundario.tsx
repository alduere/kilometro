type Props = { label: string; value: string };

export function ResultadoSecundario({ label, value }: Props) {
  return (
    <div className="flex justify-between py-2 border-b" style={{ borderColor: "var(--color-border)" }}>
      <span className="text-sm opacity-80">{label}</span>
      <span className="text-sm num font-semibold">{value}</span>
    </div>
  );
}
