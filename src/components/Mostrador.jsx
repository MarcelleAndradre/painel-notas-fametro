// Mostrador em arco de 0 a 10: cada nota preenche a sua parte, a linha branca marca a média para passar.
const CX = 180, CY = 186, R = 134, ESP = 26;
const ARCO = `M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`;
const TINTA = { n1: '#6f98ff', n2: '#ff5a61', n3: '#f6a92c', falta: 'url(#listra-ok)', max: 'url(#listra-max)' };
const GIRO = 'transition-transform duration-500 ease-out motion-reduce:transition-none';

const ponto = (valor, raio) => {
  const a = Math.PI - (valor / 10) * Math.PI;
  return [CX + raio * Math.cos(a), CY - raio * Math.sin(a)];
};
const girar = (valor) => ({ transformBox: 'view-box', transformOrigin: `${CX}px ${CY}px`, transform: `rotate(${valor * 18}deg)` });

export default function Mostrador({ dial, num, lbl }) {
  let inicio = 0;
  const partes = dial.partes.map((p) => {
    const s = { ...p, inicio };
    inicio += p.valor;
    return s;
  });

  const [lx, ly] = ponto(dial.linha, R + ESP / 2 + 18);
  const ancora = lx > 262 ? 'end' : lx < 98 ? 'start' : 'middle';

  return (
    <div className="relative mx-auto w-full max-w-[440px]">
      <svg viewBox="0 0 360 214" className="block w-full" role="img" aria-label={`${lbl}: ${num}`}>
        <defs>
          <pattern id="listra-ok" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="8" height="8" fill="#4ade80" fillOpacity="0.16" />
            <rect width="4" height="8" fill="#4ade80" fillOpacity="0.7" />
          </pattern>
          <pattern id="listra-max" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="8" height="8" fill="#ffffff" fillOpacity="0.08" />
            <rect width="4" height="8" fill="#ffffff" fillOpacity="0.4" />
          </pattern>
        </defs>

        {/* marquinhas de 0 a 10 */}
        {Array.from({ length: 11 }, (_, i) => {
          const [x1, y1] = ponto(i, R + ESP / 2 + 3);
          const [x2, y2] = ponto(i, R + ESP / 2 + (i % 5 === 0 ? 10 : 7));
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#ffffff" strokeOpacity={i % 5 === 0 ? 0.5 : 0.25} strokeWidth="1.5" />;
        })}

        <path d={ARCO} fill="none" stroke="#ffffff" strokeOpacity="0.1" strokeWidth={ESP} />

        {partes.map((p) => (
          <path
            key={p.tipo}
            d={ARCO}
            pathLength="100"
            fill="none"
            stroke={TINTA[p.tipo]}
            strokeWidth={ESP}
            strokeDasharray={`${Math.max(0, p.valor * 10 - 0.5)} 200`}
            strokeDashoffset={-p.inicio * 10}
            className="transition-[stroke-dasharray,stroke-dashoffset] duration-500 ease-out motion-reduce:transition-none"
          />
        ))}

        {/* linha da média para passar */}
        <line
          x1={CX - R - ESP / 2 - 6} y1={CY} x2={CX - R + ESP / 2 + 6} y2={CY}
          stroke="#ffffff" strokeWidth="3" strokeLinecap="round"
          style={girar(dial.linha)} className={GIRO}
        />
        <text x={lx} y={ly + 4} textAnchor={ancora} fill="#ffffff" fontSize="13" fontWeight="700">{dial.rotulo}</text>

        {/* ponta: onde a média está agora */}
        {dial.ponta > 0.001 && (
          <circle cx={CX - R} cy={CY} r="8" fill="#ffffff" stroke="#0b1b4d" strokeWidth="3" style={girar(Math.min(dial.ponta, 10))} className={GIRO} />
        )}

        <text x={CX - R} y={CY + 24} textAnchor="middle" fill="#ffffff" fillOpacity="0.55" fontSize="13">0</text>
        <text x={CX + R} y={CY + 24} textAnchor="middle" fill="#ffffff" fillOpacity="0.55" fontSize="13">10</text>
      </svg>

      <div className="pointer-events-none absolute inset-x-0 bottom-[11%] flex flex-col items-center">
        <span className="font-display text-[clamp(3.25rem,14vw,4.75rem)] leading-[0.9] font-bold tracking-[-0.03em] lining-nums tabular-nums">{num}</span>
        <span className="mt-1.5 text-sm text-white/60">{lbl}</span>
      </div>
    </div>
  );
}
