# Calculadora de Notas

Calculadora para a turma conferir a média final da disciplina, feita com **React + Vite + Tailwind CSS**.

## Regras

```
Pt = (P1 + P2) ÷ 2              → nota da N2
MF = (N1 + Pt) ÷ 2              → passa com 6
```

Quem fica com MF abaixo de 6 vai para a **N3**:

```
Média com N3 = (N1 + Pt + N3) ÷ 3   → passa com 5
```

As duas médias (6 e 5) podem ser alteradas na própria página.

## O que ela faz

- Calcula Pt e MF enquanto o aluno digita, com um mostrador em arco de 0 a 10.
- Mostra **Passou!!!!** em verde, **Vai para a N3** em laranja ou **Reprovou** em vermelho.
- Se faltar alguma nota, mostra quanto falta para a MF e para o Pt, e qual nota precisa tirar.
- Quando a MF fica abaixo de 6, abre o cartão da N3 com a nota mínima e calcula a média com N3.
- Avisa quando já passou mesmo tirando 0, quando já vai para a N3 mesmo tirando 10, ou quando nem a N3 resolve.
- Aceita vírgula (7,5) e só notas de 0 a 10.
- Guarda as notas apenas no navegador de quem usa (localStorage). Nada vai para servidor.
- Layout para celular, tablet e computador, com tema claro e escuro automático.

## Estrutura

```
calculadora-notas/
├── index.html               ← página base (fontes, título, ícone)
├── public/
│   └── favicon.svg
├── src/
│   ├── main.jsx             ← liga o React na página
│   ├── App.jsx              ← monta a tela e guarda as notas digitadas
│   ├── index.css            ← Tailwind e as cores do projeto
│   ├── lib/
│   │   └── notas.js         ← TODAS as contas e regras (sem nada de tela)
│   └── components/
│       ├── Cabecalho.jsx    ← faixa azul com as fórmulas
│       ├── Cartao.jsx       ← cartão de cada etapa (N1, N2, N3)
│       ├── CampoNota.jsx    ← caixa de nota
│       ├── Resultado.jsx    ← painel escuro com status, conta e carimbo
│       ├── Mostrador.jsx    ← arco de 0 a 10 em SVG
│       ├── Atalho.jsx       ← barra fixa do celular
│       └── Texto.jsx        ← mostra textos com negrito e destaque
├── package.json
├── vite.config.js
├── vercel.json
└── README.md
```

Para mudar uma regra (por exemplo, o peso de uma nota), mexa só em `src/lib/notas.js`.

## Rodar no computador

Precisa do [Node.js](https://nodejs.org) 20.19 ou mais novo (ou 22.12+).

```bash
npm install
npm run dev
```

Abra o endereço que aparecer no terminal (normalmente `http://localhost:5173`). A página atualiza sozinha quando você salva um arquivo.

Para gerar a versão final (pasta `dist/`):

```bash
npm run build
npm run preview
```

## Subir no GitHub

**Pelo site:** crie um repositório novo, clique em *uploading an existing file* e arraste todos os arquivos e pastas do projeto, **menos `node_modules` e `dist`**. Depois clique em *Commit changes*.

**Pelo terminal:**

```bash
git init
git add .
git commit -m "Calculadora de notas em React"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/calculadora-notas.git
git push -u origin main
```

Se o repositório já existia com a versão antiga, apague os arquivos antigos (`public/app.js`, `public/index.html`, `public/styles.css` e `src/input.css`) antes de subir os novos.

## Hospedar na Vercel

1. Entre em [vercel.com](https://vercel.com) com a sua conta do GitHub.
2. Clique em **Add New → Project** e importe o repositório `calculadora-notas`.
3. A Vercel reconhece o Vite sozinha. O `vercel.json` já confirma o build (`npm run build`) e a pasta `dist`.
4. Clique em **Deploy**.

Cada `git push` na branch `main` atualiza o site automaticamente.

## Ajustes rápidos

- **Médias padrão (6 e 5):** `MEDIA_PADRAO` e `MEDIA_N3_PADRAO` em `src/lib/notas.js`.
- **Cores:** variáveis `--c-...` e `--color-luz-...` em `src/index.css`.
- **Fontes:** Fraunces (títulos e números) e Plus Jakarta Sans (textos), carregadas no `index.html`.
