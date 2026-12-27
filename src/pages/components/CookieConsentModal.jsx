import Link from 'next/link';
import { useCookieConsent } from '@/contexts/CookieConsentContext';

const CookieConsentModal = ({ enabled = true }) => {
  const { consentGiven, consentLoaded, acceptCookies } = useCookieConsent();

  const shouldShow = enabled && consentLoaded && !consentGiven;

  if (!shouldShow) return null;

  // No celular vira uma barra fina de borda a borda: o hero deixa só 56px
  // livres abaixo dos botões, e o aviso não pode cobri-los.
  return (
    <div className="fixed inset-x-0 bottom-0 z-[180] sm:p-4">
      <section
        role="region"
        aria-labelledby="lgpd-title"
        className="mx-auto w-full max-w-5xl px-4 pt-1 pb-[calc(0.25rem+env(safe-area-inset-bottom))] sm:rounded-lg sm:p-5"
        style={{
          background:   'var(--color-surface-alt)',
          boxShadow:    'var(--shadow-lift)',
        }}
      >
        <div className="flex items-center gap-3 sm:gap-4">

          {/* Ícone + Texto */}
          <div className="flex items-start gap-3 flex-1">
            <div
              className="mt-0.5 hidden h-9 w-9 flex-shrink-0 items-center justify-center sm:flex"
              style={{
                background: 'var(--color-surface-raised)',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                style={{ color: 'var(--color-muted)' }}
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h2
                id="lgpd-title"
                className="sr-only text-sm font-bold uppercase tracking-[0.12em] sm:not-sr-only"
                style={{ color: 'var(--color-text)' }}
              >
                Aviso de cookies (LGPD)
              </h2>
              <p
                className="hidden text-sm leading-relaxed sm:mt-1 sm:block"
                style={{ color: 'var(--color-muted)' }}
              >
                Utilizamos cookies para métricas e anúncios (Meta Pixel, Google Analytics e Google Ads).
                Esses recursos são ativados somente após o seu consentimento.
              </p>
              <p className="text-xs leading-tight text-muted sm:hidden">
                Cookies de métricas e anúncios, só com o seu aceite.{' '}
                <Link
                  href="/politica-de-privacidade"
                  prefetch={false}
                  className="mono-focus-ring font-semibold text-primary underline underline-offset-2"
                >
                  Política
                </Link>
              </p>
            </div>
          </div>

          {/* Botões */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <Link
              href="/politica-de-privacidade"
              prefetch={false}
              className="hidden items-center justify-center px-4 py-2 sm:inline-flex text-xs font-bold uppercase tracking-[0.1em] rounded-full transition-all duration-200"
              style={{
                background:     'transparent',
                border:         '1px solid var(--btn2-border)',
                color:          'var(--btn2-text)',
                textDecoration: 'none',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--btn2-hover-border)'; e.currentTarget.style.background = 'var(--btn2-hover-bg)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--btn2-border)'; e.currentTarget.style.background = 'transparent'; }}
            >
              Política
            </Link>

            <button
              type="button"
              onClick={acceptCookies}
              className="mono-button-primary min-h-11 text-xs sm:min-h-0"
            >
              Aceitar
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CookieConsentModal;
