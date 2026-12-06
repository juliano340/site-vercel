// Beats da história do case. Ficam fora de src/pages para não virarem
// rota (todo arquivo em pages é uma página no Next.js) e para o
// orquestrador (scroll/timer) e a apresentação usarem a mesma lista.
//
// `lines` é o texto quebrado como um anúncio: cada linha é uma lista de
// segmentos, e `accent` pinta a palavra de verde.
export const BEATS = [
  {
    kicker: 'O problema',
    title: 'Planilhas não contam a história.',
    lines: [
      [{ text: 'Planilhas' }],
      [{ text: 'não contam', accent: true }],
      [{ text: 'a história.' }],
    ],
    text: 'Receitas, despesas e metas espalhadas em abas que não conversam.',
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

export const BEAT_SPAN = 1 / BEATS.length;
