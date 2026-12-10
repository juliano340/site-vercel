// Beats da história do case. Ficam fora de src/pages para não virarem
// rota (todo arquivo em pages é uma página no Next.js).
//
// A cena 0 é uma pré-introdução: o problema, sem celular nem cards.
// As cenas 1–3 são o produto, uma tela e um fato por cena:
// dashboard → transações → visão conjunta.
export const BEATS = [
  {
    kicker: 'O problema',
    title: 'Planilhas não controlam suas finanças.',
    lines: [
      [{ text: 'Planilhas' }],
      [{ text: 'não controlam', accent: true }],
      [{ text: 'suas finanças.' }],
    ],
    text: 'Controlar receitas, despesas e metas em abas que não conversam.',
  },
  {
    kicker: 'A virada',
    title: 'Um dashboard que fala a sua língua.',
    lines: [
      [{ text: 'Um' }, { text: 'dashboard', accent: true }],
      [{ text: 'que fala' }],
      [{ text: 'a sua língua.' }],
    ],
    text: 'Categorização inteligente e gráficos que mostram o que importa.',
  },
  {
    kicker: 'O controle',
    title: 'Cada entrada e saída no lugar.',
    lines: [
      [{ text: 'Cada' }, { text: 'entrada', accent: true }],
      [{ text: 'e saída' }],
      [{ text: 'no lugar.' }],
    ],
    text: 'Transações por categoria, filtro e período.',
  },
  {
    kicker: 'O resultado',
    title: 'Clareza para decidir.',
    lines: [
      [{ text: 'Clareza' }],
      [{ text: 'para' }],
      [{ text: 'decidir.', accent: true }],
    ],
    text: 'Do extrato ao plano do mês, tudo no mesmo lugar.',
  },
];

// A pré-introdução ganha mais fôlego: um scroll rápido de mouse não deve
// atropelar a cena do problema e cair direto no produto.
export const BEAT_STOPS = [0.24, 0.48, 0.7];

export const beatIndexForProgress = (value) => {
  let index = 0;
  while (index < BEAT_STOPS.length && value >= BEAT_STOPS[index]) index += 1;
  return index;
};

export const beatFill = (index, progress) => {
  if (progress == null) return 0;
  const start = index === 0 ? 0 : BEAT_STOPS[index - 1];
  const end = index === BEATS.length - 1 ? 1 : BEAT_STOPS[index];
  return Math.min(1, Math.max(0, (progress - start) / (end - start)));
};
