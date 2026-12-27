// `showcase` alimenta as faixas de "Projetos selecionados":
// - tone: token --project-* (globals.css) usado como fundo da faixa
// - frame: moldura do print ('browser' ou 'phone')
const projects = [
  {
    title: 'Finly',
    projectUrl: 'https://finly.juliano340.com/',
    repoUrl: 'https://github.com/juliano340/finly',
    tags: ['Next.js', 'TypeScript', 'Prisma', 'PostgreSQL', 'Auth.js', 'Tailwind CSS'],
  },
  {
    title: 'TaskMaster',
    projectUrl: 'https://tasks.juliano340.com/',
    repoUrl: 'https://github.com/juliano340/gr-tasks',
    tags: ['Next.js', 'TypeScript', 'Prisma', 'SQLite', 'Stripe', 'Auth.js', 'Tailwind CSS', 'PM2', 'Nginx'],
    showcase: {
      headline: 'As tarefas do dia em ordem, do plano grátis ao premium.',
      description: 'SaaS de gestão de tarefas com login, dois planos e pagamento pelo Stripe. Da primeira tela ao deploy.',
      tone: 'indigo',
      frame: 'browser',
      image: '/images/taskmaster-home.webp',
      alt: 'Página inicial do TaskMaster com a lista de tarefas do dia',
    },
  },
  {
    title: 'Barbearia Moderna',
    projectUrl: 'https://barbearia-moderna.juliano340.com/login',
    repoUrl: 'https://github.com/juliano340/webapp',
    tags: ['Next.js', 'Prisma', 'SQLite', 'NextAuth', 'Bot de WhatsApp'],
    showcase: {
      headline: 'A agenda da barbearia inteira em uma tela.',
      description: 'Agendamentos, clientes e serviços em um só painel, com automações pelo WhatsApp.',
      tone: 'blue',
      frame: 'browser',
      image: '/images/barbearia-agenda.webp',
      alt: 'Agenda do dia da Barbearia Moderna com quatro barbeiros, em dados de demonstração',
    },
  },
  {
    title: 'RunLab',
    projectUrl: 'https://www.juliano340.com/runlab',
    repoUrl: 'https://github.com/juliano340/RunLabAG',
    tags: ['Flutter', 'Dart', 'GPS', 'SQLite'],
    showcase: {
      headline: 'Cada corrida registrada e salva no seu celular.',
      description: 'App de corrida com GPS, histórico e recordes. Os treinos ficam no aparelho, com backup quando você quiser.',
      tone: 'green',
      frame: 'phone',
      image: '/images/runlab-inicio.webp',
      alt: 'Tela inicial do RunLab com meta semanal, último treino e quilômetros totais',
    },
  },
];

// Projeto fixo em destaque na home. Ele não aparece nas faixas do
// portfólio — um projeto, um lugar.
export const FEATURED_PROJECT_TITLE = 'Finly';

export default projects;
