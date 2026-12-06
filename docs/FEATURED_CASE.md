# Case 01 — vitrine do Finly

A segunda seção da home (`#featured-project`) deixou de ser um card escuro e
virou uma **cena de produto** no estilo Apple: folha clara sobre o hero, iPhone
com captura de demonstração e uma história em três beats.

## Entrada de cena (hero → case)

- O hero fica `position: sticky` dentro de `.scene-intro` e o case sobe por
  cima como uma folha arredondada (`.scene-intro-next`).
- Quando a folha cobre boa parte da tela, `.scene-intro.is-covering` aplica no
  hero `scale(0.94)` + `translateY(-1.25rem)` + `brightness(0.52)` com easing
  de mola (`cubic-bezier(0.16, 1.35, 0.3, 1)`). Ao subir de volta, o hero
  volta ao normal.
- O iPhone entra de fora da cena: no desktop vem da direita (`--fp-in-x: 50vw`),
  no celular sobe de baixo (`--fp-in-y: 32vh`), com o mesmo easing de mola.
- As transições únicas de cena (entrada do case, recuo do hero, câmera,
  crossfade de telas, troca de fundo, ghost e manchete) continuam ativas mesmo
  com `prefers-reduced-motion`; só o float do aparelho fica mais lento.

## Estrutura

```
#featured-project
└─ .fp-track            (320vh no desktop = 3 telas de scroll)
   └─ .fp-stage         (sticky, 100svh)
      ├─ .fp-stage-halo
      ├─ .fp-ghost      ("problema." → "virada." → "resultado.")
      └─ .fp-stage-inner
         ├─ FeaturedHeader
         └─ .fp-grid    (história + CTA + fatos | iPhone)
```

- No desktop os fatos viram uma **lista vertical** na coluna esquerda; no
  celular continuam como uma faixa compacta depois do CTA.
- **Desktop**: `position: sticky` puro; o scroll do usuário move o progresso
  0..1 e os beats trocam em `1/3` e `2/3`. Nada de wheel hijack.
- **Toque**: sem pin; o fluxo é normal e um timeout de 4,8 s troca o beat.
- **prefers-reduced-motion**: o pin continua (é scroll do usuário). As
  transições de cena continuam suaves (fundo, câmera, crossfade das telas,
  ghost e manchete), mas nada pisca nem faz loop rápido; o float do iPhone
  fica mais lento. O conteúdo segue navegável e os três beats aparecem um por vez.
- **Cores**: o stage troca de `#f5f5f7` para `#0a0b0d` no beat 1 e volta no
  beat 2. Tudo usa variáveis `--fp-*` para texto/borda/acento acompanharem.
- **iPhone**: três capturas demo em `public/images/finly-dashboard.webp`,
  `finly-transactions.webp` e `finly-consolidado.webp` (390×780, conta demo do
  repositório Finly). A imagem nunca usa dados reais.
- **Câmera**: as telas trocam com crossfade; o aparelho tem deslocamento,
  rotação e escala por beat + float lento. Sem o zoom antigo que cortava a tela.

## Arquivos

| Arquivo | Papel |
|---|---|
| `src/pages/components/FeaturedProject.jsx` | orquestra scroll, timer, beats e som |
| `src/lib/useStickyProgress.js` | progresso do trilho sticky (rAF + passive) |
| `src/lib/featuredStory.js` | texto dos beats (fora de `pages` para não virar rota) |
| `src/pages/components/featured/*` | header, história, iPhone, CTAs e fatos |
| `src/styles/globals.css` | bloco `.fp-*` |

## Regras que não podem quebrar

- Todo arquivo em `src/pages` vira rota no build: os micro-componentes têm
  guarda para renderizar sozinhos e `featuredStory` fica em `src/lib`.
- O primeiro fold precisa caber em `100svh` no desktop (padding 4,25rem para
  não ficar sob o header fixo quando ele reaparece).
- Os fatos não usam `Reveal`: ficam no rodapé de uma cena pinada e precisam
  estar visíveis no primeiro frame.
- O header esconde ao descer e volta ao subir; o topo do stage tem padding
  suficiente para o título não ficar atrás dele.
- `#featured-project` começa no topo do trilho; o link do menu e os dots
  usam `getBoundingClientRect().top + scrollY` (não `offsetTop`, que é
  relativo à seção posicionada).

## Som

O tema instrumental do hero (`public/audio/hero-theme.webm` + `.mp3`) é
pré-carregado por `src/lib/typingSound.js` (sem tocar) e só começa depois do
gesto "Iniciar":

- loop de 48 s, mixado a ~-19 LUFS e tocado com ganho 0.4;
- fade-in de 1,2 s e fade-out de 0,6 s no botão de som;
- pausa quando o hero sai da viewport (IntersectionObserver) e quando a aba
  fica oculta; retoma ao voltar;
- "Sem som" não toca o arquivo; o tema pode ter sido pré-carregado.
