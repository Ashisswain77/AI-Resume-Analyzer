import { CircleAlert, CircleCheck, Info, ScanLine } from 'lucide-react';
import { useState } from 'react';

export default function ATS({ score, tips }: Feedback['ATS']) {
  const [showHelp, setShowHelp] = useState(false);

  return (
    <section className="review-panel review-ats" aria-labelledby="ats-heading">
      <div className="review-section-heading">
        <ScanLine className="review-accent" size={23} />
        <h2 id="ats-heading">ATS compatibility</h2>
        <button
          className="review-icon review-help"
          aria-label="What does ATS compatibility mean?"
          aria-controls="ats-help"
          aria-expanded={showHelp}
          onClick={() => setShowHelp(!showHelp)}
        >
          <Info size={16} />
        </button>
        <span className={`review-ats-score ${score >= 70 ? 'positive' : 'improve'}`}>
          <strong>{score}</strong>/100
        </span>
      </div>
      <p id="ats-help" hidden={!showHelp}>
        This score estimates how closely your resume text matches the job description.
        Applicant tracking systems (ATS) vary, so this score can’t predict a hiring decision.
      </p>
      {tips.length ? (
        <ul className="review-checklist">
          {tips.map(({ type, tip }, index) => (
            <li key={index}>
              {type === 'good'
                ? <CircleCheck size={19} className="positive" />
                : <CircleAlert size={19} className="improve" />}
              <span><span className="sr-only">{type === 'good' ? 'Strength. ' : 'Suggestion. '}</span>{tip}</span>
            </li>
          ))}
        </ul>
      ) : <p>No ATS suggestions were included in this review.</p>}
    </section>
  );
}

