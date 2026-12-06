import Reveal from '@/pages/components/Reveal';

const ICONS = {
  chart: 'M4 19h16M7 16V9m5 7V5m5 11v-4',
  card: 'M3 7h18v10H3zM3 11h18',
  shield: 'M12 3l7 3v5c0 4-3 7-7 8-4-1-7-4-7-8V6l7-3Z',
};

// Destaques do produto em linhas curtas, com entrada em stagger.
const ProjectHighlights = ({ items }) => (
  <ul className="fp-highlights">
    {items.map((item, index) => (
      <li key={item.title}>
        <Reveal delay={0.1 + index * 0.07}>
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
              <p className="fp-highlight-title">{item.title}</p>
              <p className="fp-highlight-text">{item.text}</p>
            </div>
          </div>
        </Reveal>
      </li>
    ))}
  </ul>
);

export default ProjectHighlights;
