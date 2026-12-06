const ICONS = {
  chart: 'M4 19h16M7 16V9m5 7V5m5 11v-4',
  calendar: 'M7 3v3M17 3v3M4 8h16M5 6h14a1 1 0 011 1v12a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1Z',
  building: 'M4 21V5a2 2 0 012-2h6a2 2 0 012 2v16M14 9h4a2 2 0 012 2v10M8 7h2M8 11h2M8 15h2M17 13h1M17 17h1M3 21h18',
};

// Destaques do produto em fatos curtos. Sem Reveal: esta linha fica no
// rodapé de uma cena pinada e precisa estar visível no primeiro frame.
const ProjectHighlights = ({ items = [] }) => (
  <ul className="fp-highlights">
    {items.map((item) => (
      <li key={item.title}>
        <div className="fp-highlight">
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
    ))}
  </ul>
);

export default ProjectHighlights;
