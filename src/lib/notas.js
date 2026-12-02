// Regras das notas
//   Pt = (P1 + P2) ÷ 2          (Pt é a nota da N2)
//   MF = (N1 + Pt) ÷ 2          passa com MF >= 6
//   Abaixo de 6 vai para a N3:  média = (N1 + Pt + N3) ÷ 3, passa com 5
// Este arquivo só faz contas: recebe o que foi digitado e devolve tudo o que a tela mostra.

export const MEDIA_PADRAO = 6;
export const MEDIA_N3_PADRAO = 5;

const CAMPOS = ['n1', 'p1', 'p2'];
const PESO = { n1: 0.5, p1: 0.25, p2: 0.25 };
const NOME = { n1: 'N1', p1: 'P1', p2: 'P2' };

// Formatação no padrão brasileiro (vírgula, até 2 casas)
export const fmt = (x) => (Math.abs(x) < 1e-9 ? 0 : x).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
const paraCima = (x) => Math.ceil(x * 100 - 1e-6) / 100;
const arred = (x) => Math.round(x * 100 + 1e-9) / 100;
const pontos = (x) => (x < 2 ? 'ponto' : 'pontos');
const falta = (x) => (x < 2 ? 'Falta' : 'Faltam');
const faltou = (x) => (x < 2 ? 'Faltou' : 'Faltaram');
const lista = (ks) => ks.map((k) => NOME[k]).join(' e ');

// Trechos de texto: string normal, { b } em negrito, { m } destacado (valor que a calculadora preencheu)
const b = (t) => ({ b: t });
const m = (t) => ({ m: t });

export function ler(bruto) {
  const s = String(bruto ?? '').trim().replace(',', '.');
  if (s === '') return { v: null, erro: '' };
  const v = Number(s);
  if (!Number.isFinite(v)) return { v: null, erro: 'Só números' };
  if (v < 0 || v > 10) return { v: null, erro: 'De 0 a 10' };
  return { v, erro: '' };
}

function montarConta(titulo, u, marcar, n3) {
  const val = (k) => (marcar.includes(k) ? m(fmt(u[k])) : fmt(u[k]));
  const pt = (u.p1 + u.p2) / 2;
  const md = arred((u.n1 + pt) / 2);
  const linhas = [
    ['Pt = (P1 + P2) ÷ 2 = (', val('p1'), ' + ', val('p2'), ') ÷ 2 = ', b(fmt(arred(pt)))],
    ['MF = (N1 + Pt) ÷ 2 = (', val('n1'), ' + ', fmt(arred(pt)), ') ÷ 2 = ', b(fmt(md))],
  ];
  let m3 = null;
  if (n3) {
    m3 = arred((u.n1 + pt + n3.valor) / 3);
    linhas.push(['Média com N3 = (N1 + Pt + N3) ÷ 3 = (', val('n1'), ' + ', fmt(arred(pt)), ' + ', n3.marcado ? m(fmt(n3.valor)) : fmt(n3.valor), ') ÷ 3 = ', b(fmt(m3))]);
  }
  return { titulo, linhas, md, m3 };
}

export function calcular(entrada) {
  const lido = {};
  ['n1', 'p1', 'p2', 'n3', 'min', 'min3'].forEach((k) => (lido[k] = ler(entrada[k])));
  const erros = Object.fromEntries(Object.entries(lido).map(([k, r]) => [k, r.erro]));
  const v = { n1: lido.n1.v, p1: lido.p1.v, p2: lido.p2.v, n3: lido.n3.v };
  const M = lido.min.v ?? MEDIA_PADRAO;
  const M3 = lido.min3.v ?? MEDIA_N3_PADRAO;

  // Resumo que aparece nos cartões N1 e N2
  const temP = v.p1 != null || v.p2 != null;
  const somaN2 = ((v.p1 || 0) + (v.p2 || 0)) / 4;
  const cartoes = {
    c1: v.n1 == null ? '–' : fmt(arred(v.n1 / 2)),
    pt: v.p1 != null && v.p2 != null ? fmt(arred((v.p1 + v.p2) / 2)) : '–',
    c2: temP ? fmt(arred(somaN2)) : '–',
  };

  const tem = CAMPOS.filter((k) => v[k] != null);
  const sem = CAMPOS.filter((k) => v[k] == null);
  const atual = tem.reduce((s, k) => s + v[k] * PESO[k], 0); // MF contando o que falta como 0
  const pesoSem = sem.reduce((s, k) => s + PESO[k], 0);
  const gap = M - atual;
  const maxima = atual + 10 * pesoSem;

  let estado;
  if (!tem.length) estado = 'vazio';
  else if (!sem.length) estado = arred(atual) >= M - 1e-9 ? 'completo' : 'n3';
  else if (gap <= 1e-9) estado = 'garantido';
  else if (maxima < M - 1e-9) estado = 'impossivel';
  else estado = 'falta';

  const g = paraCima(gap);
  const x = pesoSem ? paraCima(gap / pesoSem) : 0; // mesma nota em cada campo vazio

  const r = {
    estado,
    cor: 'wait',
    status: '',
    num: estado === 'vazio' ? '–' : fmt(arred(atual)),
    lbl: ['vazio', 'completo', 'n3'].includes(estado) ? 'Média final (MF)' : 'Média até agora',
    linhas: [],
    conta: null,
    selo: null,
    cartoes,
    erros,
    medias: { M, M3 },
    n3: { vis: false, dis: true, info: [], media: '–' },
    dial: { linha: M, rotulo: `${fmt(M)} para passar`, partes: [], legenda: [], ponta: atual },
  };
  const selo = (txt, tipo) => (r.selo = { txt, tipo });

  if (estado === 'vazio') {
    r.cor = 'empty';
    r.status = 'Digite suas notas';
    r.linhas = [['Preencha a N1 e as parciais da N2.'], ['Se faltar alguma nota, aparece aqui quanto você precisa tirar.']];
  } else if (estado === 'completo') {
    r.conta = montarConta('A conta', v, [], null);
    r.cor = 'ok';
    r.status = 'Passou!!!!';
    r.linhas = [r.conta.md > M + 1e-9
      ? ['Ficou ', b(fmt(arred(r.conta.md - M))), ` acima da média ${fmt(M)}.`]
      : [`Bem no limite: exatamente ${fmt(M)}.`]];
    selo('Passou!!!!', 'ok');
  } else if (estado === 'garantido') {
    const u = { ...v }; sem.forEach((k) => (u[k] = 0));
    r.conta = montarConta(`Mesmo tirando 0 em ${lista(sem)}`, u, sem, null);
    r.cor = 'ok';
    r.status = 'Já passou!!!!';
    r.linhas = [[`Mesmo tirando 0 em ${lista(sem)}, a MF fica `, b(fmt(arred(atual))), '.']];
    selo('Passou!!!!', 'ok');
  } else if (estado === 'falta') {
    const u = { ...v }; sem.forEach((k) => (u[k] = x));
    r.conta = montarConta('Tirando o que falta', u, sem, null);
    r.status = `${falta(g)} ${fmt(g)} ${pontos(g)}`;
    r.linhas.push([`${falta(g)} `, b(`${fmt(g)} ${pontos(g)}`), ' para a MF']);
    if (v.n1 != null) {
      const ptPrecisa = paraCima(2 * M - v.n1);
      const ptAtual = ((v.p1 || 0) + (v.p2 || 0)) / 2;
      const f = paraCima(ptPrecisa - ptAtual);
      if (f > 0) r.linhas.push([`${falta(f)} `, b(`${fmt(f)} ${pontos(f)}`), ' para o Pt' + (ptAtual > 0 ? ` (o Pt tem que chegar a ${fmt(ptPrecisa)})` : '')]);
    }
    if (sem.length === 1) r.linhas.push(['Tire pelo menos ', b(fmt(x)), ` na ${NOME[sem[0]]}`]);
    else if (!sem.includes('n1')) r.linhas.push(['Tire pelo menos ', b(fmt(x)), ' em cada parcial']);
    else r.linhas.push(['Tirando a mesma nota nas duas, precisa de pelo menos ', b(fmt(x)), ` na ${lista(sem).replace(' e ', ' e na ')}`]);
    selo('Passou!!!!', 'ok');
  } else if (estado === 'impossivel') {
    // Ainda falta nota, mas nem com 10 chega na média: já vai para a N3
    const u = { ...v }; sem.forEach((k) => (u[k] = 10));
    r.conta = montarConta(`Mesmo tirando 10 em ${lista(sem)}`, u, sem, null);
    const precisaMelhor = paraCima(3 * M3 - u.n1 - (u.p1 + u.p2) / 2);
    r.n3 = { vis: true, dis: true, info: [`Preencha ${lista(sem)} para saber quanto precisa na N3.`], media: '–' };
    r.linhas = [[`Mesmo tirando 10 em ${lista(sem)}, a MF máxima é `, b(fmt(arred(maxima))), `, abaixo de ${fmt(M)}.`]];
    if (precisaMelhor <= 10) {
      r.cor = 'n3';
      r.status = 'Vai para a N3';
      r.linhas.push([`Na N3 a média é (N1 + Pt + N3) ÷ 3 e precisa chegar a ${fmt(M3)}.`]);
      r.linhas.push([`Tirando 10 em ${lista(sem)}, vai precisar de pelo menos `, b(fmt(Math.max(0, precisaMelhor))), ' na N3.']);
      selo('Vai para a N3', 'n3');
    } else {
      r.cor = 'bad';
      r.status = 'Reprovou';
      r.linhas.push([`Nem tirando 10 em tudo dá para chegar a ${fmt(M3)} na N3.`]);
      selo('Reprovou', 'bad');
    }
  } else {
    // estado n3: todas as notas preenchidas e MF abaixo da média
    const pt = (v.p1 + v.p2) / 2;
    const md = arred(atual);
    const precisa = paraCima(3 * M3 - v.n1 - pt);
    const base = (v.n1 + pt) / 3;
    r.n3 = { vis: true, dis: false, info: [], media: '–' };
    r.linhas = [['A MF ficou ', b(fmt(md)), `, abaixo de ${fmt(M)}. Você vai para a N3.`]];
    r.dial.linha = M3;
    r.dial.rotulo = `${fmt(M3)} na N3`;
    r.dial.ponta = base;

    if (v.n3 != null) {
      r.conta = montarConta('A conta com a N3', v, [], { valor: v.n3, marcado: false });
      const m3 = r.conta.m3;
      const passou = m3 >= M3 - 1e-9;
      r.cor = passou ? 'ok' : 'bad';
      r.status = passou ? 'Passou na N3!!!!' : 'Reprovou';
      r.num = fmt(m3);
      r.lbl = 'Média com N3';
      r.n3.media = fmt(m3);
      r.dial.ponta = base + v.n3 / 3;
      if (passou) {
        r.linhas.push(m3 > M3 + 1e-9
          ? ['Com a N3, a média ficou ', b(fmt(m3)), `, ${fmt(arred(m3 - M3))} acima de ${fmt(M3)}.`]
          : [`Com a N3, a média ficou exatamente ${fmt(M3)}.`]);
        r.n3.info = [`Passou! Precisava de pelo menos ${fmt(Math.max(0, precisa))}.`];
      } else {
        const f = paraCima(M3 - m3);
        r.linhas.push(['Com a N3, a média ficou ', b(fmt(m3)), `. ${faltou(f)} `, b(`${fmt(f)} ${pontos(f)}`), ` para chegar a ${fmt(M3)}.`]);
        r.n3.info = precisa <= 10 ? ['Precisava de pelo menos ', b(fmt(precisa)), ' na N3.'] : [`Nem com 10 dava para chegar a ${fmt(M3)}.`];
      }
      selo(passou ? 'Passou na N3!!!!' : 'Reprovou', passou ? 'ok' : 'bad');
    } else if (precisa <= 10) {
      r.conta = montarConta('Tirando o que falta na N3', v, [], { valor: Math.max(0, precisa), marcado: true });
      r.cor = 'n3';
      r.status = 'Vai para a N3';
      r.linhas.push([`Na N3 a média é (N1 + Pt + N3) ÷ 3 e precisa chegar a ${fmt(M3)}.`]);
      r.linhas.push(['Tire pelo menos ', b(fmt(Math.max(0, precisa))), ' na N3']);
      r.n3.info = ['Precisa de pelo menos ', b(fmt(Math.max(0, precisa))), ' para passar.'];
      selo('Passou na N3!!!!', 'ok');
    } else {
      r.conta = montarConta('Mesmo tirando 10 na N3', v, [], { valor: 10, marcado: true });
      r.cor = 'bad';
      r.status = 'Reprovou';
      r.linhas.push(['Mesmo tirando 10 na N3, a média fica ', b(fmt(r.conta.m3)), `, abaixo de ${fmt(M3)}.`]);
      r.n3.info = [`Nem com 10 dá para chegar a ${fmt(M3)}.`];
      selo('Reprovou', 'bad');
    }
  }

  // Partes do mostrador (em pontos de 0 a 10, uma depois da outra)
  const d = r.dial;
  const parte = (tipo, nome, valor, onde) => {
    d.legenda.push({ tipo, texto: `${nome}: ${fmt(arred(valor))} ${onde}` });
    if (valor > 0) d.partes.push({ tipo, valor });
  };
  if (estado === 'n3') {
    const pt = (v.p1 + v.p2) / 2;
    const base = (v.n1 + pt) / 3;
    const precisa = paraCima(3 * M3 - v.n1 - pt);
    parte('n1', 'N1', v.n1 / 3, 'na média');
    parte('n2', 'N2', pt / 3, 'na média');
    if (v.n3 != null) parte('n3', 'N3', v.n3 / 3, 'na média');
    else if (precisa <= 10) {
      d.partes.push({ tipo: 'falta', valor: Math.min(Math.max(0, precisa) / 3, 10 - base) });
      d.legenda.push({ tipo: 'falta', texto: 'o que a N3 precisa somar' });
    } else {
      d.partes.push({ tipo: 'max', valor: 10 / 3 });
      d.legenda.push({ tipo: 'max', texto: 'máximo da N3' });
    }
  } else {
    if (v.n1 != null) parte('n1', 'N1', v.n1 / 2, 'na MF');
    if (temP) parte('n2', 'N2', somaN2, 'na MF');
    if (estado === 'falta') {
      d.partes.push({ tipo: 'falta', valor: Math.min(x * pesoSem, 10 - atual) });
      d.legenda.push({ tipo: 'falta', texto: 'o que falta' });
    }
    if (estado === 'impossivel') {
      d.partes.push({ tipo: 'max', valor: pesoSem * 10 });
      d.legenda.push({ tipo: 'max', texto: 'máximo possível' });
    }
  }

  return r;
}
