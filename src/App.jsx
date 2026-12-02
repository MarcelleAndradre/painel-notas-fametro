import { useEffect, useMemo, useRef, useState } from 'react';
import { calcular, fmt, MEDIA_PADRAO, MEDIA_N3_PADRAO } from './lib/notas.js';
import Cabecalho from './components/Cabecalho.jsx';
import Cartao from './components/Cartao.jsx';
import CampoNota from './components/CampoNota.jsx';
import Resultado from './components/Resultado.jsx';
import Atalho from './components/Atalho.jsx';

const CHAVE = 'calc-notas-v1';
const VAZIO = { n1: '', p1: '', p2: '', n3: '', min: String(MEDIA_PADRAO), min3: String(MEDIA_N3_PADRAO) };
const ORDEM = ['n1', 'p1', 'p2', 'n3', 'min', 'min3'];

// Recupera as notas da última visita (ficam só neste navegador). Na primeira vez, mostra um exemplo.
function carregar() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) || 'null');
    if (salvo && typeof salvo === 'object') {
      const valores = { ...VAZIO };
      ORDEM.forEach((k) => { if (typeof salvo[k] === 'string') valores[k] = salvo[k]; });
      return { valores, exemplo: false };
    }
  } catch { /* sem armazenamento: começa do zero */ }
  return { valores: { ...VAZIO, n1: '10' }, exemplo: true };
}

export default function App() {
  const inicio = useRef(null);
  if (!inicio.current) inicio.current = carregar();
  const [valores, setValores] = useState(inicio.current.valores);
  const [exemplo, setExemplo] = useState(inicio.current.exemplo);
  const [atalho, setAtalho] = useState(false);
  const campos = useRef({});
  const resultado = useRef(null);

  const r = useMemo(() => calcular(valores), [valores]);

  useEffect(() => {
    if (exemplo) return;
    try { localStorage.setItem(CHAVE, JSON.stringify(valores)); } catch { /* segue sem salvar */ }
  }, [valores, exemplo]);

  // Mostra a barra do celular só enquanto o resultado está abaixo da tela
  useEffect(() => {
    const alvo = resultado.current;
    if (!alvo || !('IntersectionObserver' in window)) return;
    const obs = new IntersectionObserver(([e]) => setAtalho(!e.isIntersecting && e.boundingClientRect.top > 0), { threshold: 0.15 });
    obs.observe(alvo);
    return () => obs.disconnect();
  }, []);

  const mudar = (k) => (texto) => {
    setValores((v) => ({ ...v, [k]: texto }));
    setExemplo(false);
  };

  const proximo = (k) => () => {
    const depois = ORDEM.slice(ORDEM.indexOf(k) + 1);
    const el = depois.map((d) => campos.current[d]).find((c) => c && !c.disabled && c.offsetParent !== null);
    if (el) el.focus(); else campos.current[k]?.blur();
  };

  const campo = (k, rotulo, extra = {}) => (
    <CampoNota
      id={k}
      rotulo={rotulo}
      valor={valores[k]}
      onChange={mudar(k)}
      erro={r.erros[k]}
      onEnter={proximo(k)}
      ref={(el) => { campos.current[k] = el; }}
      {...extra}
    />
  );

  const limpar = () => {
    setValores((v) => ({ ...v, n1: '', p1: '', p2: '', n3: '' }));
    setExemplo(false);
    campos.current.n1?.focus();
  };

  const media = (k, rotulo) => (
    <label htmlFor={k} className="flex items-center gap-2.5 text-[15px] text-mut">
      {rotulo}
      <input
        ref={(el) => { campos.current[k] = el; }}
        id={k}
        className="campo !h-11 !w-[4.4em] !rounded-xl !text-xl"
        type="text"
        inputMode="decimal"
        autoComplete="off"
        maxLength={5}
        value={valores[k]}
        aria-invalid={r.erros[k] ? 'true' : 'false'}
        onChange={(e) => mudar(k)(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); proximo(k)(); } }}
      />
    </label>
  );

  return (
    <>
      <Cabecalho M={r.medias.M} M3={r.medias.M3} />

      <main className="gutter pt-8 pb-10 sm:pb-14 md:pt-12">
        <div className="mx-auto grid max-w-[1160px] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-start lg:gap-8">
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] lg:grid-cols-1">
            <Cartao cor="azul" sigla="N1" titulo="Nota 1" sub="Vale 50% da média final" rodape={[['Soma na MF', r.cartoes.c1]]}>
              <div className="grid grid-cols-2 items-center gap-3 sm:grid-cols-1 lg:grid-cols-2">
                {campo('n1', 'Nota da N1')}
                <p className="pt-6 text-sm text-mut sm:hidden lg:block">Primeira avaliação. Cada ponto nela soma 0,5 na média final.</p>
              </div>
            </Cartao>

            <Cartao
              cor="verm" sigla="N2" titulo="Parciais" sub="Média das parciais (Pt), vale 50% da média final"
              rodape={[['Pt = (P1 + P2) ÷ 2', r.cartoes.pt], ['Soma na MF', r.cartoes.c2]]}
            >
              <div className="grid grid-cols-2 gap-3">
                {campo('p1', 'Parcial 1')}
                {campo('p2', 'Parcial 2')}
              </div>
            </Cartao>

            {r.n3.vis && (
              <Cartao
                cor="amb" sigla="N3" titulo="Nota 3"
                sub={`Nova média = (N1 + Pt + N3) ÷ 3, precisa de ${fmt(r.medias.M3)}`}
                rodape={[['Média com N3', r.n3.media]]}
                className="animate-entrar motion-reduce:animate-none sm:col-span-2 lg:col-span-1"
              >
                <div className="grid grid-cols-2 items-center gap-3">
                  {campo('n3', 'Nota da N3', { disabled: r.n3.dis })}
                  <p className="pt-6 text-sm text-mut">
                    {r.n3.info.map((p, i) => (typeof p === 'string' ? <span key={i}>{p}</span> : <b key={i} className="font-bold text-ink">{p.b}</b>))}
                  </p>
                </div>
              </Cartao>
            )}

            <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[22px] bg-soft px-4 py-3.5 sm:col-span-2 sm:px-5 lg:col-span-1">
              {exemplo && <p className="w-full text-sm text-mut">Exemplo preenchido com N1 = 10. Toque em Limpar notas para começar.</p>}
              {media('min', 'Média para passar')}
              {media('min3', 'Média na N3')}
              <button
                type="button"
                onClick={limpar}
                className="ml-auto h-11 cursor-pointer rounded-xl border-[1.5px] border-line bg-card px-4.5 text-[15px] font-bold text-ink transition hover:border-azul hover:text-azul active:translate-y-px"
              >
                Limpar notas
              </button>
            </div>
          </div>

          <Resultado r={r} ref={resultado} />
        </div>
      </main>

      <footer className="gutter pb-[calc(env(safe-area-inset-bottom,0px)+6.5rem)] sm:pb-[calc(env(safe-area-inset-bottom,0px)+2.5rem)]">
        <p className="mx-auto max-w-[1160px] border-t border-line pt-5 text-sm text-mut">
          As notas ficam salvas só no seu navegador. Ninguém mais vê o que você digitou.
        </p>
      </footer>

      <Atalho
        visivel={atalho}
        status={r.status}
        cor={r.cor}
        num={r.num}
        rotulo={r.lbl === 'Média com N3' ? 'N3' : 'MF'}
        onIr={() => resultado.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
      />
    </>
  );
}
