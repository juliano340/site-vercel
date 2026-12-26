# Case 01 — Finly

Segunda seção da home (`#featured-project`), em
`src/pages/components/FeaturedProject.jsx`. Só Tailwind, sem CSS próprio.

## Estrutura

- **Abertura**: o que é o Finly, quem fez, botão "Abrir o Finly" e stack.
  Tudo visível de imediato.
- **Três capítulos**: Dashboard, Transações e Visão conjunta.
- **Desktop (≥1024px)**: o texto rola no fluxo normal à esquerda; o celular fica
  `sticky` à direita e troca de tela em 300 ms.
- **Mobile**: cada capítulo traz a própria imagem. Sem troca automática.

## Regras que não podem quebrar

- O capítulo ativo é o último que passou do meio da viewport, calculado pela
  posição a cada frame de scroll. Não usar timers (faziam cenas sumirem numa
  rolagem rápida) nem `IntersectionObserver` (a tela ficava presa ao voltar).
- Nenhum conteúdo depende de animação para aparecer.
- Uma seção não cobre a outra: hero, case e portfólio seguem o fluxo normal.
- `prefers-reduced-motion` vale aqui sem exceções; a troca vira instantânea.
- O repositório do Finly não é público: não adicionar link de código.

## Som

O tema do hero (`src/lib/typingSound.js`) nasce desligado e só começa depois do
gesto "Ver abertura". Clicar em "Ver projetos" ou sair do hero desliga o áudio de vez
(observer em `HeroSectionView.js`). A seção do Finly não tem som.
