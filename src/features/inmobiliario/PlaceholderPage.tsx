type Props = { titulo: string };

export function PlaceholderPage({ titulo }: Props) {
  return (
    <div className="p-8 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold">{titulo}</h1>
      <div
        className="mt-6 rounded-lg border-2 border-dashed p-12 text-center"
        style={{ borderColor: "var(--color-border)", color: "var(--color-text-soft)" }}
      >
        <div className="text-5xl mb-4">🚧</div>
        <p className="text-lg">Próximamente</p>
        <p className="text-sm mt-2 opacity-80">
          Esta herramienta está en la lista de pendientes y se construirá en una próxima iteración.
        </p>
      </div>
    </div>
  );
}
