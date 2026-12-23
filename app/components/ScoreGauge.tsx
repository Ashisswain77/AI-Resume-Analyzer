export default function ScoreGauge({ score }: { score: number }) {
  return (
    <div className="review-gauge">
      <svg viewBox="0 0 128 128" aria-hidden="true">
        <defs>
          <linearGradient id="review-ring" x1="0%" y1="0%" x2="95%" y2="90%">
            <stop offset="0%" stopColor="#9789ff" />
            <stop offset="55%" stopColor="#6655ed" />
            <stop offset="100%" stopColor="#5040db" />
          </linearGradient>
        </defs>
        <g fill="none" strokeWidth={10}>
          <circle cx={64} cy={64} r={57} stroke="var(--review-track)" />
          {score > 0 && (
            <circle
              cx={64} cy={64} r={57} pathLength={100}
              stroke="url(#review-ring)" strokeLinecap="round"
              strokeDasharray={`${score} 100`} transform="rotate(-90 64 64)"
            />
          )}
        </g>
      </svg>
      <strong>{score}</strong>
      <span>out of 100</span>
    </div>
  );
}
