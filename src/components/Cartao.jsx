// Cartão de cada etapa (N1, N2, N3). As classes ficam escritas por inteiro para o Tailwind encontrar.
const CORES = {
  azul: { topo: 'bg-azul-f/[0.07]', selo: 'bg-azul-f', borda: 'border-line' },
  verm: { topo: 'bg-verm-f/[0.07]', selo: 'bg-verm-f', borda: 'border-line' },
  amb: { topo: 'bg-amb-f/10', selo: 'bg-amb-f', borda: 'border-amb-f/45' },
};

export default function Cartao({ cor, sigla, titulo, sub, rodape, className = '', children }) {
  const c = CORES[cor];
  return (
    <section
      aria-label={titulo}
      className={`flex min-w-0 flex-col overflow-hidden rounded-[22px] border ${c.borda} bg-card shadow-[0_1px_2px_rgb(13_21_48/0.05),0_10px_28px_-18px_rgb(13_21_48/0.22)] ${className}`}
    >
      <header className={`flex items-center gap-3.5 px-4 py-4 sm:px-5 ${c.topo}`}>
        <span className={`grid size-12 shrink-0 place-items-center rounded-2xl font-display text-xl font-bold text-white ${c.selo}`}>{sigla}</span>
        <div className="min-w-0">
          <h2 className="font-display text-xl leading-tight font-semibold">{titulo}</h2>
          <p className="text-sm text-mut">{sub}</p>
        </div>
      </header>

      <div className="flex flex-1 flex-col justify-center px-4 py-4 sm:px-5">{children}</div>

      <footer className="grid gap-1.5 border-t border-line px-4 py-3 text-sm sm:px-5">
        {rodape.map(([rotulo, valor]) => (
          <div key={rotulo} className="flex items-center justify-between gap-3">
            <span className="text-mut">{rotulo}</span>
            <b className="font-display text-lg font-semibold lining-nums tabular-nums">{valor}</b>
          </div>
        ))}
      </footer>
    </section>
  );
}
