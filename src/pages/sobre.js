import { useRouter } from 'next/router';
import SEO from '@/pages/components/SEO';
import Breadcrumb from '@/pages/components/Breadcrumb';
import SmartImage from '@/pages/components/SmartImage';

const EXPERIENCES = [
  {
    period: 'Nov 2026 — Atual',
    role: 'Analista de Negócios e Sistemas',
    company: 'Webcontinental',
    description:
      'Sustentação de sistemas e monitoramento de integrações: fluxos de pedidos de venda entre plataformas e integradores, tratamento de falhas e análise de incidentes para continuidade dos serviços de TI.',
    stack: ['Sustentação', 'Integrações', 'Monitoramento', 'Análise de Incidentes'],
  },
  {
    period: 'Jun 2026 — Nov 2026',
    role: 'Técnico de Suporte N1',
    company: 'InterOp · TJRS',
    description:
      'Suporte técnico Nível 1 aos usuários do TJRS, com atendimento, diagnóstico inicial, resolução e escalonamento de chamados em sistemas judiciais e plataformas corporativas.',
    stack: ['Suporte N1', 'Service Desk', 'E-Proc', 'PPE', 'SEEU'],
  },
  {
    period: 'Ago 2025 — Dez 2025',
    role: 'Analista de Suporte Técnico',
    company: 'LWSA · Bling ERP',
    description:
      'Suporte técnico e integração de sistemas no Bling ERP — equipe de integração com lojas virtuais, marketplaces e serviços logísticos.',
    stack: ['ERP', 'Integrações', 'Marketplaces', 'API REST'],
  },
  {
    period: 'Dez 2022 — Jun 2025',
    role: 'Suporte → QA → Programador Full Stack',
    company: 'Dataweb Tecnologia',
    description:
      'Evolução interna em três frentes: comecei no help desk (instalação e configuração), migrei para QA com testes manuais em desktop, web e mobile, e finalizei como dev full-stack no ERP — backend C# (.NET) e frontend TypeScript/Angular.',
    stack: ['Angular', 'TypeScript', 'C# / .NET', 'Firebird', 'Dapper', 'Entity Framework'],
  },
  {
    period: 'Set 2022 — Dez 2022',
    role: 'Programador Web',
    company: 'Agexcom · Unisinos',
    description:
      'Agência de Comunicação Experimental da Unisinos — desenvolvimento de hotsites e blogs com Wordpress e manutenção de sites.',
    stack: ['WordPress', 'PHP', 'JavaScript'],
  },
  {
    period: 'Jan 2021 — Mar 2022',
    role: 'Customer Experience',
    company: 'Appmax',
    description:
      'Atendimento aos clientes da Appmax, intermediando contato entre empresas parceiras e consumidores finais em temas financeiros e acompanhamento de pedidos.',
    stack: ['CX', 'Atendimento', 'Pagamentos'],
  },
  {
    period: 'Fev 2009 — Jan 2020',
    role: 'Operador → Analista de Suporte',
    company: 'Sicredi',
    description:
      'Onze anos de evolução interna: de operador de atendimento a analista de suporte. Automatização de processos, criação de dashboards e suporte a sistemas críticos do banco.',
    stack: ['Automação', 'Dashboards', 'Suporte N2/N3'],
  },
  {
    period: 'Jan 2006 — Fev 2009',
    role: 'Assistente de Suporte a Internet',
    company: 'Atento Brasil',
    description:
      'Suporte técnico para clientes do provedor Terra, atuando por telefone, chat e e-mail em conexão, e-mail, VoIP e serviços online.',
    stack: ['Suporte Técnico', 'Internet', 'VoIP'],
  },
];

const Sobre = () => {
  const router = useRouter();

  // Quem abriu a página direto (link, aba nova) não tem para onde voltar.
  const goBack = () => {
    if (window.history.length > 1) router.back();
    else router.push('/home');
  };

  return (
    <>
      <SEO
        title="Juliano Pereira | Sobre, stack e trajetória"
        seoTitle="Sobre — Juliano Pereira | Desenvolvedor Full Stack em Porto Alegre"
        description="Trajetória de Juliano Pereira (@juliano340) — desenvolvedor full stack: experiência profissional, stack e formação."
        path="/sobre"
        type="profile"
        profile={{
          firstName: 'Juliano',
          lastName: 'Pereira',
          username: '/sobre',
        }}
      />

      <main className="bg-background text-primary">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-x-6">
            <button
              type="button"
              onClick={goBack}
              className="mono-focus-ring mb-6 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-primary underline-offset-4 hover:underline"
            >
              <span aria-hidden="true">←</span> Voltar
            </button>
            <Breadcrumb paths={[{ label: 'Home', href: '/' }, { label: 'Sobre', href: '/sobre' }]} />
          </div>

          <header
            className="mb-16 mt-6 overflow-hidden"
            style={{
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              background: 'var(--color-surface)',
            }}
          >
            <div className="grid lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_340px]">
              <div className="p-6 sm:p-8 lg:p-10">
                <p className="ds-label mb-3">Currículo</p>
                <h1 className="ds-h1">Sobre mim</h1>
                <p className="ds-body-lg mt-5 max-w-xl text-muted">
                  Sou graduado em <strong className="text-primary">Sistemas para Internet</strong> pela
                  <strong className="text-primary"> Unisinos</strong> e pós-graduando em
                  <strong className="text-primary"> Engenharia de Qualidade e Teste de Software</strong> na
                  <strong className="text-primary"> PUC Minas</strong>. Tenho experiência prática com front-end,
                  back-end, testes e suporte técnico — e gosto de transformar ideias em soluções digitais funcionais.
                </p>

                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Áreas de atuação">
                  {['Full Stack', 'QA & Testes', 'IA & Produtividade'].map((area) => (
                    <li key={area} className="mono-tag">{area}</li>
                  ))}
                </ul>
              </div>

              <div
                className="relative min-h-[300px] overflow-hidden sm:min-h-[340px] lg:min-h-0"
                style={{ borderLeft: '1px solid rgba(255,255,255,0.05)' }}
              >
                <SmartImage
                  src="/images/retrato-escritorio.png"
                  alt="Retrato de Juliano Pereira, desenvolvedor full stack, sorrindo em um escritório claro"
                  fill
                  sizes="(max-width: 1024px) 100vw, 340px"
                  quality={85}
                  priority
                  className="object-cover [object-position:50%_26%]"
                />
                {/* No mobile a foto entra abaixo do texto: fade no topo para fundir com o card */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 lg:hidden"
                  style={{ background: 'linear-gradient(to bottom, #181818 0%, rgba(24,24,24,0) 16%)' }}
                />
              </div>
            </div>
          </header>

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1.6fr)_minmax(300px,1fr)]">
            <div>
              <h2 className="ds-h3 mb-8 text-primary">Experiência profissional</h2>

              <ol className="space-y-8 border-l border-subtle pl-6">
                {EXPERIENCES.map((exp) => (
                  <li key={`${exp.company}-${exp.period}`} className="relative">
                    <span aria-hidden="true" className="absolute -left-[27px] top-1.5 h-2 w-2 rounded-full bg-[var(--color-accent)]" />
                    <p className="text-xs font-bold uppercase tracking-[0.07em] text-muted">{exp.period}</p>
                    <h3 className="mt-1 text-lg font-semibold text-primary">{exp.role}</h3>
                    <p className="text-sm text-muted">{exp.company}</p>
                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{exp.description}</p>
                    <p className="mt-3 text-xs leading-5 text-muted">{exp.stack.join(' · ')}</p>
                  </li>
                ))}
              </ol>
            </div>

            <aside className="space-y-12">
              <div>
                <h2 className="ds-h3 mb-8 text-primary">Formação</h2>
                <ol className="space-y-8 border-l border-subtle pl-6">
                  <li className="relative">
                    <span aria-hidden="true" className="absolute -left-[27px] top-1.5 h-2 w-2 rounded-full bg-[var(--color-accent)]" />
                    <p className="text-xs font-bold uppercase tracking-[0.07em] text-muted">2026 — Atual</p>
                    <h3 className="mt-1 text-lg font-semibold text-primary">Engenharia de Qualidade e Teste de Software</h3>
                    <p className="text-sm text-muted">PUC Minas · Especialização</p>
                  </li>
                  <li className="relative">
                    <span aria-hidden="true" className="absolute -left-[27px] top-1.5 h-2 w-2 rounded-full bg-[var(--color-accent)]" />
                    <p className="text-xs font-bold uppercase tracking-[0.07em] text-muted">2025</p>
                    <h3 className="mt-1 text-lg font-semibold text-primary">Sistemas para Internet</h3>
                    <p className="text-sm text-muted">Unisinos</p>
                    <p className="mt-3 text-xs leading-5 text-muted">
                      Projetista de Interfaces · Gestor de Projetos · Analista de Sistemas · Programador de
                      Sistemas · Programador de Dispositivos Móveis
                    </p>
                  </li>
                  <li className="relative">
                    <span aria-hidden="true" className="absolute -left-[27px] top-1.5 h-2 w-2 rounded-full bg-[var(--color-accent)]" />
                    <p className="text-xs font-bold uppercase tracking-[0.07em] text-muted">2019</p>
                    <h3 className="mt-1 text-lg font-semibold text-primary">MBA Gestão Comercial e Marketing Digital</h3>
                    <p className="text-sm text-muted">Uninter</p>
                  </li>
                  <li className="relative">
                    <span aria-hidden="true" className="absolute -left-[27px] top-1.5 h-2 w-2 rounded-full bg-[var(--color-accent)]" />
                    <p className="text-xs font-bold uppercase tracking-[0.07em] text-muted">2018</p>
                    <h3 className="mt-1 text-lg font-semibold text-primary">Tecnólogo em Marketing</h3>
                    <p className="text-sm text-muted">Uninter</p>
                  </li>
                </ol>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </>
  );
};

export default Sobre;
