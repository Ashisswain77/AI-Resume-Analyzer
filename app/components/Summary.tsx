import { categories, type CategoryKey } from '~/lib/review';
import ScoreGauge from './ScoreGauge';

interface SummaryProps {
  feedback: Feedback;
  onSelect: (key: CategoryKey) => void;
}

export default function Summary({ feedback, onSelect }: SummaryProps) {
  return (
    <section className="review-panel review-summary" aria-label="Score overview">
      <div className="review-overall">
        <ScoreGauge score={feedback.overallScore} />
        <h2>Overall score</h2>
      </div>
      <div className="review-breakdown">
        {categories.map(({ key, label }) => (
          <button
            key={key}
            className="review-score"
            aria-label={`${label}, ${feedback[key].score} out of 100. View feedback`}
            onClick={() => onSelect(key)}
          >
            <span>{label}</span>
            <strong>{feedback[key].score}</strong>
            <span className="review-track" aria-hidden="true">
              <span style={{ width: `${feedback[key].score}%` }} />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

