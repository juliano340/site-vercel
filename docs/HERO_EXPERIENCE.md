# Hero — experiência, áudio e decisões que funcionaram

Atualizado em 05/12/2026. Complementa o `docs/HERO_VIDEO.md` (que descreve o
pipeline antigo de scrub/one-shot; o hero atual usa loop ambiente).

## Arquivos

| Arquivo | Papel |
|---|---|
| `src/pages/components/HeroSectionView.js` | abertura cinética, gate de entrada, áudio, glitch, replay, puxão de rolagem |
| `src/pages/components/HeroVideoAmbient.jsx` | loop ambiente, poster estático (LCP), disparo do glitch na emenda do vídeo |
| `src/pages/components/PixelGlobe.jsx` | globo em canvas com mapa real |
| `src/lib/typingSound.js` | AudioContext, ticks de digitação, whooshes, preferência e destrave |
| `src/styles/globals.css` | classes `hk-*` (gate, kicker, glitch, replay, scroll hint) |
| `public/video/hero/` | vídeos, poster original e variantes 640/960/1280 |

## Fluxo da abertura

1. **Entrada:** o hero mostra nome, função, **Ver projetos** (ação principal),
   **▶ Ver abertura** e **Sem som**. Ninguém precisa assistir à abertura para
   saber de quem é o site. O clique em "Ver abertura" é o gesto que destrava o `AudioContext` **antes** de a digitação montar. Assim o som
   começa junto com a primeira tecla, sem entrar no meio.
2. **Cenas:** 4 cenas digitadas com ritmo humano, com pausa/saída entre elas.
   Cada troca toca um whoosh.
3. **Assinatura:** “Do papel. Para o mundo.” + globo. Ao completar, toca o
   `land` (whoosh grave + acorde baixo) e um `pop` para os botões.
4. **Glitch do texto:** só depois de `finalPhase === 2` **e** 2s de carência
   (`glitchReady`). Nunca durante a digitação.
5. **Puxão de rolagem:** 3,2s depois da assinatura, o bloco sobe 9px e volta
   uma vez, se a pessoa ainda não rolou. Fica desligado com o replay ativo.
6. **Replay:** botão abaixo do áudio, **desligado por padrão**. Ao ativar com a
   abertura já concluída, reinicia na hora; com o replay ligado, 5s depois do
   fim recomeça sozinha. Desativar cancela. O restart pula o gate e reseta
   `step`, `finalPhase`, `glitchReady`, `scrollHint` e os timers.
7. **Currículo:** foi removido do hero porque o salto para `#percurso` parecia
   um “pulo” no site. O currículo segue acessível por **SOBRE** no menu.

## Áudio — regras que não podem quebrar

- **Opt-in:** começa desligado em toda visita; não restaura preferência do
  `localStorage`. **Ver abertura** liga música + digitação juntos; **Sem som** fica
  mudo; o botão de som controla depois.
- O navegador **exige gesto**. Não iniciar o áudio em qualquer gesto (isso
  desincroniza a digitação): o início é o clique em Ver abertura ou no botão de som.
- O arquivo do tema é **pré-carregado** no mount e no hover/foco do Ver abertura,
  sem tocar nada; assim a música entra junto com a digitação no clique.
- **Sair do hero** (o case começa a cobrir a cena) ou clicar em **Ver projetos**
  desliga o áudio de vez (`setEnabled(false)`), não apenas pausa. Voltar ao
  hero não religa sozinho; o botão de som precisa ser acionado.
- O botão de som só fica **verde quando o `AudioContext` está `running`**
  (`isActive`), não apenas pela preferência. `subscribeActive` mantém esse
  estado em dia.
- **Tick por caractere** (digitação) + whooshes sintetizados:
  `startCue` (Ver abertura), `sceneIn` (troca de cena), `land` (assinatura) e
  `pop` (texto de apoio/botões entrando).
- **Sem som de glitch** — o MP3 e a síntese foram removidos. O glitch é só
  visual.
- Estética: ruído filtrado + tons baixos. Evitar chilros tipo “asa batendo”.
  Testar em aba em foreground: abas em background atrasam timers.

## Globo

- Canvas 64×64, mapa 144×72 embutido, `START_LON = -75`, giro lento e
  sombreamento; construção do centro para as bordas.
- Poster estático: `hero-ambient-poster-v2-{640,960,1280}.webp` + original
  1920. Usar `<img>` com `srcSet`, `loading="eager"` e
  `fetchpriority="high"` — **não** passar o poster pelo `/_next/image` (era o
  gargalo do LCP).

## Nav

- **Hambúrguer abaixo de 1024px** (evita logo e CTA quebrando em telas médias);
  menu completo a partir de `lg`.
- Desktop: item ativo em **verde**. Mobile: **X verde** ao abrir e **ícone do
  item ativo verde**.
- Logo e CTA com `shrink-0`/`whitespace-nowrap` no desktop.

## PageSpeed — o que funcionou e o que NÃO repetir

- Manter `experimental.inlineCss: true` no Pages Router.
- **NÃO reativar `optimizeCss`/critters**: o CSS vira `media="print"` e o layout
  troca depois do primeiro paint → **CLS 0,93 e Performance 71**. Foi revertido.
- Poster estático + `fetchpriority="high"` + `eager` remove o otimizador de
  imagem do caminho do LCP.
- Menu fechado com `inert` booleano (`aria-hidden` sem descendentes focáveis) →
  Acessibilidade 100 e Navegação agêntica 2/2.
- Resultado estável: **CLS 0**; Acessibilidade/Práticas/SEO 100; Agentic 2/2;
  Desempenho oscila ~93–100 por variação de FCP/LCP do laboratório.
- Não mover o texto durante a digitação (glitch e puxão são gateados) para não
  parecer quebrado.
- O Vercel roda o build sem os scripts npm; otimização de build precisa estar no
  `next.config.mjs`, não em pós-build.

## Gotchas

- `Grow` (grid `0fr → 1fr`) anima altura; liberar `overflow` após a animação
  para o `scale` do hover não cortar as laterais.
- `hk-glitching` só com `glitchReady` e após a assinatura. O vídeo dispara na
  emenda do loop (~15,8s) e no primeiro play.
- Cliques sintéticos (`el.click()`) **não** destravam áudio; para testar, usar
  clique real (DevTools/CDP) ou o próprio botão.
- Em aba em background os `setTimeout` são throttled; validação de timing do
  hero/replay deve ser em foreground.

## Referências

- `docs/FEATURED_CASE.md` — cena do case 01 e tema instrumental.
- `docs/HERO_VIDEO.md` — pipeline antigo de vídeo (scrub/one-shot).
- `docs/DESIGN_SYSTEM.md` — tokens e primitivas.
- `src/pages/components/HeroSectionView.js` — implementação atual.
