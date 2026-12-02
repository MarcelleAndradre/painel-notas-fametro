// Caixa de nota: aceita vírgula, de 0 a 10. Enter pula para a próxima caixa.
export default function CampoNota({ id, rotulo, valor, onChange, erro, onEnter, ref, disabled = false }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="cursor-pointer text-sm font-semibold">{rotulo}</label>
      <input
        ref={ref}
        id={id}
        className="campo"
        type="text"
        inputMode="decimal"
        autoComplete="off"
        maxLength={5}
        placeholder={disabled ? '–' : '0 a 10'}
        value={valor}
        disabled={disabled}
        aria-invalid={erro ? 'true' : 'false'}
        aria-describedby={erro ? `${id}-erro` : undefined}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') { e.preventDefault(); onEnter?.(); }
        }}
      />
      {erro && <small id={`${id}-erro`} className="text-[13px] font-semibold text-verm">{erro}</small>}
    </div>
  );
}
