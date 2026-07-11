
interface Suggestion {
  type: "good" | "improve";
  tip: string;
}

interface ATSProps {
  score: number;
  suggestions: Suggestion[];
}

const ATS = ({ score, suggestions }: ATSProps) => {
  // Determine accent border and text colors based on score
  const scoreConfig = score > 69 
    ? {
        borderColor: "border-l-green-500",
        textColor: "text-green-700",
        subtitleColor: "text-green-800",
        iconSrc: "/icons/ats-good.svg",
        subtitle: "Your resume is ATS-friendly"
      }
    : score > 49 
      ? {
          borderColor: "border-l-yellow-500",
          textColor: "text-yellow-700",
          subtitleColor: "text-yellow-800",
          iconSrc: "/icons/ats-warning.svg",
          subtitle: "Your resume needs some improvements"
        }
      : {
          borderColor: "border-l-red-500",
          textColor: "text-red-700",
          subtitleColor: "text-red-800",
          iconSrc: "/icons/ats-bad.svg",
          subtitle: "Your resume needs significant improvements"
        };

  return (
    <div className={`glass-panel w-full p-6 transition-all hover:shadow-2xl border-l-4 ${scoreConfig.borderColor} flex flex-col gap-6`}>
      {/* Top section with icon and headline */}
      <div className="flex items-center gap-4 border-b border-gray-100 pb-4">
        <img src={scoreConfig.iconSrc} alt="ATS Score Icon" className="w-12 h-12 flex-shrink-0" />
        <div className="flex flex-col">
          <h3 className="text-xl font-bold text-gray-800">ATS Score - {score}/100</h3>
          <p className={`text-sm font-semibold ${scoreConfig.subtitleColor}`}>{scoreConfig.subtitle}</p>
        </div>
      </div>
      
      {/* Description section */}
      <div className="flex flex-col gap-4">
        <p className="text-sm text-gray-500 leading-relaxed">
          Applicant Tracking Systems (ATS) scan and rank resumes based on keywords and formatting. A higher score increases your chance of passing automated resume filters.
        </p>
        
        {/* Suggestions list */}
        <div className="flex flex-col gap-3">
          <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wider mb-1">Key Checklist Suggestions</h4>
          {suggestions.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {suggestions.map((suggestion, index) => {
                const isGood = suggestion.type === "good";
                return (
                  <div 
                    key={index} 
                    className={`flex items-start gap-3 p-3 rounded-lg border text-sm transition-all hover:translate-x-1 ${
                      isGood 
                        ? "bg-green-50/30 border-green-100 text-green-800" 
                        : "bg-amber-50/30 border-amber-100 text-amber-800"
                    }`}
                  >
                    <img 
                      src={isGood ? "/icons/check.svg" : "/icons/warning.svg"} 
                      alt={isGood ? "Success" : "Warning"} 
                      className="w-4 h-4 mt-0.5 flex-shrink-0" 
                    />
                    <span className="leading-snug font-medium">{suggestion.tip}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-gray-400 italic">No checklist suggestions computed.</p>
          )}
        </div>
      </div>
      
      {/* Closing line */}
      <div className="bg-gray-50/50 border border-gray-100 rounded-lg p-3 text-xs text-gray-500 italic text-center">
        Optimize your formatting and keyword matching continuously to boost search visibility.
      </div>
    </div>
  );
};

export default ATS;

