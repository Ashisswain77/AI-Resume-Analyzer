import ScoreCircle from './ScoreCircle';

export default function ScoreGauge({ score }: { score: number }) {
  return (
    <div className="review-gauge">
      <ScoreCircle score={score} />
      <strong>{score}</strong>
      <span>out of 100</span>
    </div>
  );
}
