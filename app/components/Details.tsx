import { ChevronDown, CircleCheck, Lightbulb, ListChecks } from 'lucide-react';
import { categories, type CategoryKey } from '~/lib/review';

interface DetailsProps {
  feedback: Feedback;
  expanded: CategoryKey[];
  onChange: (keys: CategoryKey[]) => void;
}

function Tips({ tips }: { tips: Feedback[CategoryKey]['tips'] }) {
  if (!tips.length) return <p>No suggestions were included for this category.</p>;

  return (['improve', 'good'] as const).map(type => {
    const items = tips.filter(tip => tip.type === type);
    if (!items.length) return null;
    const good = type === 'good';

    return (
      <div className="review-tips" key={type}>
        <h4 className={good ? 'positive' : 'improve'}>
          {good ? <CircleCheck size={17} /> : <Lightbulb size={17} />}
          {good ? 'Strengths' : 'What to improve'}
        </h4>
        <ul>
          {items.map(({ tip, explanation }, index) => (
            <li key={index}>
              <strong>{tip}</strong>
              {explanation && <p>{explanation}</p>}
            </li>
          ))}
        </ul>
      </div>
    );
  });
}

export default function Details({ feedback, expanded, onChange }: DetailsProps) {
  const allOpen = expanded.length === categories.length;
  return (
    <section className="review-panel review-details" aria-labelledby="feedback-heading">
      <div className="review-section-heading">
        <ListChecks size={23} className="review-accent" />
        <h2 id="feedback-heading">Detailed feedback</h2>
        <button
          className="review-expand"
          onClick={() => onChange(allOpen ? [] : categories.map(({ key }) => key))}
        >
          {allOpen ? 'Collapse all' : 'Expand all'}
        </button>
      </div>

      {categories.map(({ key, label, Icon }) => {
        const open = expanded.includes(key);
        return (
          <div className="review-category" key={key}>
            <h3>
              <button
                id={`review-toggle-${key}`}
                aria-expanded={open}
                aria-controls={`review-detail-${key}`}
                onClick={() => onChange(open ? expanded.filter(id => id !== key) : [...expanded, key])}
              >
                <Icon size={19} />
                {label}
                <span className="review-category-score"><strong>{feedback[key].score}</strong>/100</span>
                <ChevronDown size={18} className="review-chevron" />
              </button>
            </h3>
            <div id={`review-detail-${key}`} className="review-category-body" hidden={!open}>
              <Tips tips={feedback[key].tips} />
            </div>
          </div>
        );
      })}
    </section>
  );
}
