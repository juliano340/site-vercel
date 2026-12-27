import React from 'react';
import Link from 'next/link';
import Reveal from '@/pages/components/Reveal';

const EMAIL = ['juliano340', 'gmail.com'].join('@');

// Abre o encerramento da home: mesmo fundo do rodapé, sem emenda entre os dois.
const CtaSection = () => {
  return (
    <section
      aria-labelledby="cta-title"
      className="pb-16 pt-24 sm:pb-24 sm:pt-32"
      style={{
        background:
          'radial-gradient(ellipse 70% 60% at 85% 20%, rgba(var(--accent-rgb), 0.1) 0%, transparent 70%), var(--color-background-deep)',
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <p className="ds-label mb-6 flex items-center gap-3">
            <span
              className="inline-flex h-6 items-center rounded-full px-2 font-mono text-[0.65rem]"
              style={{
                background: 'rgba(var(--accent-rgb), 0.08)',
                color: 'var(--color-accent)',
                border: '1px solid rgba(var(--accent-rgb), 0.2)',
              }}
            >
              04
            </span>
            Próximo passo
          </p>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 id="cta-title" className="ds-closing text-primary">
            Tem um projeto travado?<br />
            Vamos destravar.
          </h2>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="ds-body mt-8 max-w-xl text-muted">
            Conta o problema e o que você precisa. Eu respondo com uma proposta de escopo, stack e próximos
            passos — comunicação direta, sem reunião desnecessária.
          </p>
        </Reveal>
        <Reveal delay={0.24}>
          <div className="mt-10 flex flex-col items-start gap-x-8 gap-y-4 sm:flex-row sm:items-center">
            <Link href="/contato" className="mono-focus-ring mono-button-primary min-h-12 px-6 py-3">
              Começar meu projeto
            </Link>
            <a
              href={`mailto:${EMAIL}`}
              className="mono-focus-ring inline-flex min-h-11 items-center font-semibold text-primary underline decoration-[var(--color-muted-dim)] underline-offset-8 transition-colors duration-300 hover:decoration-[var(--color-text)]"
            >
              {EMAIL}
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default CtaSection;
