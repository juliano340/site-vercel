# Case 01 — vitrine do Finly

A segunda seção da home (`#featured-project`) é uma **cena de produto** no estilo
Apple: o hero fica preso atrás, o case sobe como uma folha clara, o iPhone entra
de fora e a história é contada em **quatro cenas**.

## Entrada de cena (hero → case)

- O hero fica `position: sticky` dentro de `.scene-intro` e o case sobe por
  cima como uma folha arredondada (`.scene-intro-next`).
- Quando a folha cobre boa parte da tela, `.scene-intro.is-covering` aplica no
  hero `scale(0.94)` + `translateY(-1.25rem)` + `brightness(0.52)` com easing de
  mola (`cubic-bezier(0.16, 1.35, 0.3, 1)`).
- O iPhone entra de fora da cena: no desktop vem da direita (`--fp-in-x: 50vw`),
  no celular sobe de baixo (`--fp-in-y: 32vh`).
- As transições de cena continuam ativas mesmo com `prefers-reduced-motion`; só
  o float do aparelho fica mais lento.

## Saída de cena (case → Portfólio)

- O Portfólio é a folha escura (`.scene-outro`) que sobe por cima do case,
  espelhando a entrada: o case continua `sticky` e a folha cresce por baixo.
- Antes de cobrir, o **case sobe 5rem** junto com a chegada da folha — o mesmo
  "leve scroll para cima" que o hero faz antes de prender. Nesse trecho a base
  do case e o topo da folha ficam exatamente encaixados, então a próxima cena
  aparece na base sem ser empurrada.
- Só depois dessa subida a folha começa a cobrir o case; quanto mais cobre,
  mais o case escurece (`--cover`). O progresso é contínuo e vem do scroll
  (`--exit` e `--cover` em `.scene-flow`), não de um pulo no fim.
- O trecho de saída é reservado por `.fp-exit-runway` (100vh) no fim do
  `.fp-track`: o progresso da história ignora esse pedaço (`data-progress-ignore`).
- A folha e o case compartilham o mesmo raio (`--scene-sheet-radius`) e a mesma
  sombra; por isso as curvas dos dois componentes batem.
- No celular o case não é pinado: o fluxo continua natural, com a folha
  encostando 1rem por cima da cena anterior.

## Estrutura

```
#featured-project
└─ .fp-track            (340vh no desktop: 240vh de história + 100vh de saída)
   └─ .fp-stage         (sticky, 100svh)
      ├─ .fp-stage-halo
      ├─ .fp-ghost      ("problema." → "virada." → "controle." → "resultado.")
      └─ .fp-stage-inner
         ├─ FeaturedHeader
         └─ .fp-grid    (história + fatos + CTA | iPhone)
   └─ .fp-exit-runway   (100vh, absoluto, invisível)
```

## As quatro cenas

| Cena | Título | iPhone | Fato | CTA |
|---|---|---|---|---|
| 0 · O problema | “Planilhas não controlam suas finanças.” | oculto | — | oculto |
| 1 · A virada | “Um dashboard que fala a sua língua.” | Dashboard | Dashboard em tempo real | oculto |
| 2 · O controle | “Cada entrada e saída no lugar.” | Transações | Transações no lugar | oculto |
| 3 · O resultado | “Clareza para decidir.” | Visão conjunta | PF e PJ sem mistura | visível |

- **Cena 0 é uma pré-introdução**: só o título grande, o texto de apoio e as
  barrinhas. Sem celular, sem fatos e sem CTA. O produto começa na cena 1.
- A partir da cena 1, cada tela do iPhone tem o **fato correspondente** e a
  manchete correspondente. Nada aparece adiantado.
- O CTA “Abrir o Finly” só entra no resultado, com glow curto.
- No desktop os fatos formam uma **lista vertical** na coluna esquerda; no
  celular viram uma faixa compacta depois do CTA.

## Comportamento

- **Desktop**: `position: sticky` puro; o scroll move o progresso 0..1.
  Stops dos beats em `0.24`, `0.48` e `0.70` — a pré-introdução tem fôlego
  para uma scrollada rápida não atropelar a cena do problema. Nada de wheel
  hijack.
- **Toque**: sem pin; o fluxo é normal e um timeout de 4,8 s troca a cena.
- **Círculo de troca de tela**: a captura ativa é revelada por
  `clip-path: circle(0% at 50% 112%)` → `circle(170% at 50% 112%)`; a tela
  anterior fica visível em volta do círculo. Sem cortina branca/degradê.
- **Saída de cena**: ao trocar de beat, as palavras da manchete saem em
  stagger (desconstrução: sobem, giram e borram) antes de a próxima cena
  entrar. O beat só é comitado depois da saída (~520 ms), então a informação
  acumulada tem tempo de se desfazer; rolar de volta cancela a saída.
- **Texto de fundo**: sting único de 1,8 s (entra deslizando de lado, segura e
  sai rápido). O scroll só dispara o beat; não move o texto frame a frame.
- **Fatos**: entram com giro 3D (`rotateX`) e a lista cresce um por cena.
- **prefers-reduced-motion**: o pin continua. As transições únicas de cena
  (entrada do case, recuo do hero, câmera, círculo das telas, fundo, ghost,
  manchete e fatos) continuam; só o float do iPhone fica mais lento.

## Arquivos

| Arquivo | Papel |
|---|---|
| `src/pages/components/FeaturedProject.jsx` | orquestra scroll, timer, cenas e som |
| `src/lib/useStickyProgress.js` | progresso do trilho sticky (rAF + passive) |
| `src/lib/featuredStory.js` | textos/linhas dos beats e stops do progresso |
| `src/pages/components/featured/*` | header, história, iPhone, CTAs e fatos |
| `src/styles/globals.css` | bloco `.fp-*` |

## Regras que não podem quebrar

- Todo arquivo em `src/pages` vira rota no build: os micro-componentes têm
  guarda para renderizar sozinhos e `featuredStory` fica em `src/lib`.
- O primeiro fold precisa caber em `100svh` no desktop (padding 4,25rem para
  não ficar sob o header fixo quando ele reaparece).
- Os fatos não usam `Reveal`: são revelados por `activeCount`/classe.
- A pré-introdução usa `display:none` para fatos/CTA e esconde o iPhone em
  `position:absolute`; a cena 1 restaura o grid.
- `#featured-project` começa no topo do trilho; os dots usam
  `getBoundingClientRect().top + scrollY` (não `offsetTop`).

## Som

O tema instrumental do hero (`public/audio/hero-theme.webm` + `.mp3`) é
pré-carregado por `src/lib/typingSound.js` (sem tocar) e só começa depois do
gesto “Iniciar”:

- loop de 48 s, mixado a ~-19 LUFS e tocado com ganho 0.4;
- fade-in de 1,2 s e fade-out de 0,6 s no botão de som;
- o áudio nasce desligado em toda visita; “Iniciar” liga música + digitação;
- clicar em “Ver projetos” ou sair do hero desliga o áudio de vez;
- “Sem som” não toca o arquivo; o tema pode ter sido pré-carregado.
