import { BEAT_SPAN, BEATS } from '@/lib/featuredStory';

const countWords = (line) => line.reduce(
  (sum, segment) => sum + segment.text.split(' ').length,
  0,
);

// Monta as linhas já com o índice global de cada palavra, para o stagger
// da animação continuar de uma linha para a outra.
const layoutLines = (item) => item.lines.map((line, lineIndex) => {
  const offset = item.lines
    .slice(0, lineIndex)
    .reduce((total, previous) => total + countWords(previous), 0);

  return line
    .flatMap((segment) => segment.text
      .split(' ')
      .map((word) => ({ word, accent: segment.accent })))
    .map((entry, index) => ({ ...entry, index: offset + index }));
});

// História do Finly: três beats curtos, apresentados como um anúncio.
// A cada beat a manchete é remontada (key) e as palavras entram em
// stagger; o texto de apoio e a barra de progresso acompanham.
const ProjectStory = ({ beat = 0, progress = null, entered = false, onSelect }) => {
  const item = BEATS[beat] || BEATS[0];
  const revealKey = `${beat}-${entered ? 'in' : 'out'}`;
  const lines = layoutLines(item);

  return (
    <div className={`fp-story${progress == null ? '' : ' is-scrubbed'}`}>
      <div className="fp-scene" key={revealKey}>
        <p className="fp-scene-tag">
          <span className="fp-scene-index">{String(beat + 1).padStart(2, '0')}</span>
          <span className="fp-scene-slash" aria-hidden="true">/</span>
          {item.kicker}
        </p>

        <p className="fp-scene-headline" aria-label={item.title}>
          {lines.map((line, lineIndex) => (
            <span className="fp-scene-line" key={lineIndex}>
              {line.map((entry) => (
                <span
                  key={entry.index}
                  className={`fp-word${entry.accent ? ' is-accent' : ''}`}
                  style={{ '--i': entry.index }}
                >
                  {entry.word}
                </span>
              ))}
            </span>
          ))}
        </p>

        <p className="fp-scene-text">{item.text}</p>
      </div>

      <div className="fp-story-nav" role="group" aria-label="História do Finly">
        {BEATS.map((story, index) => {
          const active = index === beat;
          const fill = progress == null
            ? null
            : Math.round(
              Math.min(1, Math.max(0, (progress - index * BEAT_SPAN) / BEAT_SPAN)) * 100,
            );

          return (
            <button
              key={story.kicker}
              type="button"
              onClick={() => onSelect?.(index)}
              className={`mono-focus-ring fp-story-dot${active ? ' is-active' : ''}`}
              aria-label={`Ver ${story.kicker}`}
              aria-pressed={active}
            >
              <span
                aria-hidden="true"
                style={fill == null ? undefined : { '--fp-fill': `${fill}%` }}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ProjectStory;
