import { useState } from 'react';
import { SPOTIFY_EMBED_URL, SPOTIFY_PLAYLIST_NAME, SPOTIFY_PLAYLIST_URL } from '@/lib/spotifyPlaylist';

// Faixa "Trilha sonora" do rodapé.
//
// O iframe do Spotify não é renderizado no primeiro load: até o visitante
// clicar, nada de terceiro (cookies, JS, ~1 MB de player) é baixado. É o mesmo
// princípio do "Ver vídeo" do hero e resolve a parte de LGPD sem depender do
// banner de consentimento.
const SpotifyGlyph = ({ className = '' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.586 14.424a.75.75 0 0 1-1.032.247c-2.824-1.723-6.38-2.113-10.567-1.157a.75.75 0 1 1-.334-1.463c4.593-1.049 8.523-.6 11.686 1.34a.75.75 0 0 1 .247 1.033Zm1.223-2.723a.937.937 0 0 1-1.29.308c-3.232-1.986-8.161-2.561-11.985-1.4a.938.938 0 0 1-.544-1.795c4.37-1.325 9.796-.686 13.51 1.597a.937.937 0 0 1 .309 1.29Zm.106-2.871C14.171 8.549 8.164 8.35 5.051 9.295a1.125 1.125 0 1 1-.653-2.153c3.573-1.085 10.207-.85 14.235 1.541a1.125 1.125 0 1 1-1.143 1.947Z" />
  </svg>
);

const SpotifyCard = () => {
  const [loaded, setLoaded] = useState(false);

  if (!SPOTIFY_EMBED_URL) return null;

  return (
    <section aria-labelledby="spotify-title" className="border-t border-[var(--color-border)] py-5">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <div className="flex w-full min-w-0 items-center gap-4 sm:mr-auto sm:w-auto">
          <SpotifyGlyph className="h-7 w-7 shrink-0 text-accent" />
          <div className="min-w-0">
            <p className="text-xs text-muted">Trilha sonora</p>
            <h3 id="spotify-title" className="text-sm font-bold text-primary">
              {SPOTIFY_PLAYLIST_NAME}
            </h3>
          </div>
        </div>
        {!loaded && (
          <button
            type="button"
            onClick={() => setLoaded(true)}
            className="mono-focus-ring ml-11 inline-flex min-h-11 items-center text-sm font-bold text-primary underline-offset-4 hover:underline sm:ml-0"
          >
            Ouvir aqui
          </button>
        )}
        <a
          href={SPOTIFY_PLAYLIST_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={`mono-focus-ring inline-flex min-h-11 items-center gap-2 text-sm text-muted transition-colors duration-300 hover:text-primary ${loaded ? 'ml-11 sm:ml-0' : ''}`}
        >
          Abrir no Spotify
          <span aria-hidden="true">↗</span>
        </a>
      </div>

      {loaded && (
        <div className="mt-4 overflow-hidden bg-[var(--color-surface-alt)]" style={{ borderRadius: 'var(--radius-sm)' }}>
          <iframe
            src={SPOTIFY_EMBED_URL}
            title={`Playlist ${SPOTIFY_PLAYLIST_NAME} no Spotify`}
            width="100%"
            height="152"
            loading="lazy"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            style={{ border: 0, display: 'block', borderRadius: 'inherit' }}
          />
        </div>
      )}
    </section>
  );
};

export default SpotifyCard;
