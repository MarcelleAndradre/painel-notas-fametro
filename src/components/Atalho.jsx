// Barra fixa no celular: mostra a situação enquanto o cartão de resultado está abaixo da tela.
const STATUS = { empty: 'text-white', wait: 'text-luz-azul', ok: 'text-luz-ok', bad: 'text-luz-bad', n3: 'text-luz-amb' };

export default function Atalho({ visivel, status, cor, num, rotulo, onIr }) {
  return (
    <button
      type="button"
      onClick={onIr}
      inert={!visivel}
      aria-label="Ver resultado"
      className={`gutter fixed inset-x-0 bottom-0 z-20 flex cursor-pointer items-center justify-between gap-3 bg-noite/95 pt-3 pb-[calc(env(safe-area-inset-bottom,0px)+0.75rem)] text-left text-white shadow-[0_-8px_24px_rgb(11_27_77/0.25)] backdrop-blur transition-transform duration-300 motion-reduce:transition-none sm:hidden ${visivel ? 'translate-y-0' : 'translate-y-[110%]'}`}
    >
      <span className={`min-w-0 truncate font-display text-xl font-bold ${STATUS[cor]}`}>{status}</span>
      <span className="flex shrink-0 items-baseline gap-1.5">
        <span className="text-xs font-semibold text-white/60">{rotulo}</span>
        <b className="font-display text-2xl font-bold lining-nums tabular-nums">{num}</b>
      </span>
    </button>
  );
}
