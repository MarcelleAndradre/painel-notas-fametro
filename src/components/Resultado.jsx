import Mostrador from './Mostrador.jsx';
import Texto from './Texto.jsx';

// Classes por situação (escritas por inteiro para o Tailwind encontrar)
const STATUS = { empty: 'text-white', wait: 'text-luz-azul', ok: 'text-luz-ok', bad: 'text-luz-bad', n3: 'text-luz-amb' };
const ANEL = { empty: 'ring-white/10', wait: 'ring-luz-azul/25', ok: 'ring-luz-ok/45', bad: 'ring-luz-bad/45', n3: 'ring-luz-amb/45' };
const BRILHO = {
  empty: 'opacity-0',
  wait: 'opacity-100 bg-[radial-gradient(90%_55%_at_50%_0%,rgb(169_193_255/0.16),transparent_70%)]',
  ok: 'opacity-100 bg-[radial-gradient(90%_55%_at_50%_0%,rgb(74_222_128/0.2),transparent_70%)]',
  bad: 'opacity-100 bg-[radial-gradient(90%_55%_at_50%_0%,rgb(255_122_126/0.2),transparent_70%)]',
  n3: 'opacity-100 bg-[radial-gradient(90%_55%_at_50%_0%,rgb(251_191_36/0.2),transparent_70%)]',
};
const CARIMBO = { ok: 'text-luz-ok', bad: 'text-luz-bad', n3: 'text-luz-amb' };
const AMOSTRA = { n1: 'bg-luz-n1', n2: 'bg-luz-n2', n3: 'bg-luz-n3', falta: 'listra-ok', max: 'listra-max' };
const MARCA = 'rounded-md bg-white/15 px-1.5 font-bold text-white';

export default function Resultado({ r, ref }) {
  return (
    <section
      ref={ref}
      id="resultado"
      aria-live="polite"
      className={`relative isolate flex min-w-0 scroll-mt-4 flex-col gap-5 overflow-hidden rounded-[28px] bg-noite p-5 text-white shadow-[0_30px_60px_-30px_rgb(11_27_77/0.6)] ring-2 transition-shadow duration-300 sm:p-7 lg:sticky lg:top-6 ${ANEL[r.cor]}`}
    >
      <div aria-hidden="true" className={`pointer-events-none absolute inset-0 -z-10 transition-opacity duration-500 ${BRILHO[r.cor]}`} />

      <div>
        <h2 className="text-sm font-semibold text-white/60">Resultado</h2>
        <p className={`mt-1 font-display text-[clamp(2.1rem,5vw,3rem)] leading-[1.02] font-bold tracking-[-0.02em] ${STATUS[r.cor]}`}>{r.status}</p>
      </div>

      <Mostrador dial={r.dial} num={r.num} lbl={r.lbl} />

      {r.dial.legenda.length > 0 && (
        <div className="-mt-1 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-white/70">
          {r.dial.legenda.map((l) => (
            <span key={l.tipo} className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <i className={`inline-block size-3 rounded-[3px] ${AMOSTRA[l.tipo]}`} />
              {l.texto}
            </span>
          ))}
        </div>
      )}

      <ul className="grid gap-2 text-[17px] text-white/90">
        {r.linhas.map((l, i) => (
          <li key={i} className="relative pl-[18px] before:absolute before:top-[.62em] before:left-0 before:size-2 before:rounded-full before:bg-white/45">
            <Texto partes={l} marca={MARCA} />
          </li>
        ))}
      </ul>

      {r.conta && (
        <div className="grid gap-1.5 border-t border-white/12 pt-4">
          <h3 className="text-sm font-semibold text-white/60">{r.conta.titulo}</h3>
          {r.conta.linhas.map((l, i) => (
            <div key={i} className="text-[17px] tabular-nums [overflow-wrap:anywhere]">
              <Texto partes={l} marca={MARCA} />
            </div>
          ))}
          {r.selo && (
            <div className={`mt-3 inline-flex -rotate-2 flex-col self-start rounded-xl border-[2.5px] border-current px-4 py-2 outline-2 outline-offset-[3px] outline-current/30 ${CARIMBO[r.selo.tipo]}`}>
              <span className="text-xs font-semibold opacity-80">Resultado</span>
              <span className="font-display text-2xl leading-tight font-bold">{r.selo.txt}</span>
            </div>
          )}
        </div>
      )}

      <p className="text-[13px] text-white/50">Quando a calculadora diz quanto falta, o valor é arredondado para cima na segunda casa decimal.</p>
    </section>
  );
}
