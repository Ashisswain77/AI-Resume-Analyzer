import ScoreGauge from '~/components/ScoreGauge';
import ScoreBadge from '~/components/ScoreBadge';

interface CategoryProps {
  title: string;
  score: number;
}

const Category = ({ title, score }: CategoryProps) => {
  const textColor = score > 70 
    ? 'text-green-600 font-semibold'
    : score > 49
      ? 'text-yellow-600 font-semibold' 
      : 'text-red-600 font-semibold';

  return (
    <div className="flex items-center justify-between p-4 bg-gray-50/50 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors">
      <div className="flex items-center gap-3">
        <span className="text-base font-semibold text-gray-700">{title}</span>
        <ScoreBadge score={score} />
      </div>
      <p className="text-base font-medium text-gray-500">
        <span className={textColor}>{score}</span>
        <span className="text-gray-400">/100</span>
      </p>
    </div>
  );
};

interface SummaryProps {
  feedback: {
    overallScore: number;
    toneAndStyle: { score: number };
    content: { score: number };
    structure: { score: number };
    skills: { score: number };
  };
}

const Summary = ({ feedback }: SummaryProps) => {
  return (
    <div className="glass-panel w-full p-6 transition-all hover:shadow-2xl flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 border-b border-gray-100 pb-6">
        <div className="flex-shrink-0">
          <ScoreGauge score={feedback.overallScore} />
        </div>
        <div className="flex flex-col gap-2 text-center sm:text-left mt-2">
          <h3 className="text-2xl font-bold text-gray-800">Your Resume Score</h3>
          <p className="text-base text-gray-500 leading-relaxed max-w-md">
            This overall rating is calculated based on crucial parameters. Check details below to identify improvement opportunities.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Category title="Tone & Style" score={feedback.toneAndStyle.score} />
        <Category title="Content" score={feedback.content.score} />
        <Category title="Structure" score={feedback.structure.score} />
        <Category title="Skills" score={feedback.skills.score} />
      </div>
    </div>
  );
};

export default Summary;

