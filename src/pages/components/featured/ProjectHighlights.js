const ICONS = {
  chart: 'M4 19h16M7 16V9m5 7V5m5 11v-4',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  building: 'M4 21V5a2 2 0 012-2h6a2 2 0 012 2v16M14 9h4a2 2 0 012 2v10M8 7h2M8 11h2M8 15h2M17 13h1M17 17h1M3 21h18',
};

// Destaques do produto em fatos curtos. `activeCount` permite revelar a
// lista conforme a história avança (no desktop); no mobile entra inteira.
const ProjectHighlights = ({ items = [], activeCount = items.length, entered = false }) => (
  <ul className="fp-highlights" aria-label="Destaques do Finly" key={entered ? 'in' : 'out'}>
    {items.map((item, index) => {
      const visible = index < activeCount;
      return (
        <li key={item.title} aria-hidden={visible ? undefined : true}>
          <div className={`fp-highlight${visible ? ' is-visible' : ''}`}>
            <span className="fp-highlight-icon" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
              >
                <path d={ICONS[item.icon]} />
              </svg>
            </span>
            <div>
              <p className="fp-highlight-title">
                <span className="fp-highlight-title-full">{item.title}</span>
                <span className="fp-highlight-title-short">{item.short || item.title}</span>
              </p>
              <p className="fp-highlight-text">{item.text}</p>
            </div>
          </div>
        </li>
      );
    })}
  </ul>
);

export default ProjectHighlights;
