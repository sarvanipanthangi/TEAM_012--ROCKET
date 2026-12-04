import Icon from '../components/Icon.jsx';
import { Reveal } from '../components/ui.jsx';

const ITEMS = [
  ['seal', 'Sealed & Genuine', 'Authentic products, factory-sealed and sourced responsibly.'],
  ['bolt', 'Express by Default', 'Fast dispatch without unnecessary waiting.'],
  ['swap', '7-Day Replacement', 'A straightforward replacement experience.'],
  ['voice', 'Humans on Call', 'Real support from real people.'],
];

export default function Trust() {
  return (
    <section className="trust" data-theme="light" aria-labelledby="trust-h" tabIndex={-1}>
      <div className="trust__frame">
        <h2 id="trust-h" className="trust__title">The Nexora Promise</h2>
        <Reveal as="p" className="trust__statement">If it carries our name on the box slip, <span>we stand behind it.</span></Reveal>
        <ol>
          {ITEMS.map(([icon, title, text], i) => (
            <Reveal as="li" key={title} delay={i * 90}>
              <Icon name={icon} size={30} />
              <h3>{title}</h3>
              <p>{text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
