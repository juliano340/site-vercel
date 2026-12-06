import { BEAT_SPAN, BEATS } from '@/lib/featuredStory';

// História do Finly: três beats curtos. A fonte da verdade é o scroll
// (no desktop, via progresso da cena pinada); no toque o componente
// recebe o beat do timer. Quando `progress` é null, as barras usam a
// animação CSS; quando não, elas mostram o preenchimento real.
const ProjectStory = ({ beat = 0, progress = null, onSelect }) => {
  return (
    <div className={`fp-story${progress == null ? '' : ' is-scrubbed'}`}>
      <div className="fp-story-stage">
        {BEATS.map((item, index) => {
          const active = index === beat;
          return (
            <div
              key={item.kicker}
              className={`fp-story-slide${active ? ' is-active' : ''}`}
              aria-hidden={!active}
            >
              <p className="fp-story-kicker">
                <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                {item.kicker}
              </p>
              <p className="fp-story-title">{item.title}</p>
              <p className="fp-story-text">{item.text}</p>
            </div>
          );
        })}
      </div>

      <div className="fp-story-nav" role="group" aria-label="História do Finly">
        {BEATS.map((item, index) => {
          const active = index === beat;
          const fill = progress == null
            ? null
            : Math.round(
              Math.min(1, Math.max(0, (progress - index * BEAT_SPAN) / BEAT_SPAN)) * 100,
            );

          return (
            <button
              key={item.kicker}
              type="button"
              onClick={() => onSelect?.(index)}
              className={`mono-focus-ring fp-story-dot${active ? ' is-active' : ''}`}
              aria-label={`Ver ${item.kicker}`}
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
