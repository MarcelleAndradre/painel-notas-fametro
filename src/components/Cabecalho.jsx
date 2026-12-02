import { fmt } from '../lib/notas.js';

export default function Cabecalho({ M, M3 }) {
  const FORMULAS = [
    { sigla: 'MF', cor: 'bg-luz-n1', texto: '= (N1 + Pt) ÷ 2', nota: `passa com ${fmt(M)}` },
    { sigla: 'Pt', cor: 'bg-luz-n2', texto: '= (P1 + P2) ÷ 2', nota: 'nota da N2' },
    { sigla: 'N3', cor: 'bg-luz-n3', texto: '(N1 + Pt + N3) ÷ 3', nota: `passa com ${fmt(M3)}` },
  ];
  return (
    <header id="topo" className="bg-faixa text-white">
      <div className="gutter pt-[calc(env(safe-area-inset-top,0px)+2rem)] pb-9 md:pt-[calc(env(safe-area-inset-top,0px)+3.5rem)] md:pb-14">
        <div className="mx-auto flex max-w-[1160px] flex-col gap-7 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div className="max-w-[40rem]">
            <h1 className="font-display text-[clamp(2.5rem,6.4vw,4.25rem)] leading-[0.98] font-bold tracking-[-0.025em]">
              Calculadora de Notas
            </h1>
            <p className="mt-4 max-w-[34rem] text-[15px] leading-relaxed text-white/80 sm:text-[17px]">
              Coloque a N1 e as duas parciais da N2 e veja na hora se passou, quanto falta e, se for o caso, quanto precisa tirar na N3.
            </p>
          </div>

          <dl className="grid w-full max-w-[24rem] shrink-0 gap-2.5 rounded-2xl border border-white/15 bg-white/[0.06] p-4 sm:p-5">
            {FORMULAS.map((f) => (
              <div key={f.sigla} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                <dt className="flex items-center gap-2 font-display text-lg font-bold">
                  <i className={`inline-block size-2.5 rounded-full ${f.cor}`} />
                  {f.sigla}
                </dt>
                <dd className="text-[15px] whitespace-nowrap tabular-nums">{f.texto}</dd>
                <dd className="text-right text-[13px] whitespace-nowrap text-white/55">{f.nota}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div className="h-1.5 bg-verm-f" />
    </header>
  );
}
