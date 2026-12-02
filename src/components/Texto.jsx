import { Fragment } from 'react';

// Mostra um trecho de texto vindo da lógica: string normal, { b } em negrito, { m } destacado.
export default function Texto({ partes, marca }) {
  return partes.map((p, i) => {
    if (typeof p === 'string') return <Fragment key={i}>{p}</Fragment>;
    if (p.b != null) return <b key={i} className="font-bold">{p.b}</b>;
    return <mark key={i} className={marca}>{p.m}</mark>;
  });
}
