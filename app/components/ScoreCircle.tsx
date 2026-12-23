import { useId } from 'react';

export default function ScoreCircle({ score }: { score: number }) {
  const gradient = useId();
  return (
    <svg viewBox="0 0 128 128" aria-hidden="true">
      <defs>
        <linearGradient id={gradient} x1="0%" y1="0%" x2="95%" y2="90%">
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
            stroke={`url(#${gradient})`} strokeLinecap="round"
            strokeDasharray={`${score} 100`} transform="rotate(-90 64 64)"
          />
        )}
      </g>
    </svg>
  );
}
