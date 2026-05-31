import Card, { CardHeader, CardTitle, CardContent } from '../ui/Card.jsx';
import { TrendingUp } from 'lucide-react';

function ScoreBar({ label, value }) {
  const color =
    value >= 85 ? 'bg-green-500' : value >= 70 ? 'bg-yellow-500' : 'bg-red-500';
  const textColor =
    value >= 85 ? 'text-green-400' : value >= 70 ? 'text-yellow-400' : 'text-red-400';

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-gray-400 w-44 shrink-0">{label}</span>
      <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${color}`}
          style={{ width: `${value}%` }}
        />
      </div>
      <span className={`text-sm font-bold w-10 text-right ${textColor}`}>{value}</span>
    </div>
  );
}

function ScoreCircle({ score }) {
  const color = score >= 85 ? 'text-green-400' : score >= 70 ? 'text-yellow-400' : 'text-red-400';
  const ring = score >= 85 ? 'border-green-500/50' : score >= 70 ? 'border-yellow-500/50' : 'border-red-500/50';
  return (
    <div className={`w-28 h-28 rounded-full border-4 ${ring} flex flex-col items-center justify-center`}>
      <span className={`text-4xl font-black ${color}`}>{score}</span>
      <span className="text-xs text-gray-400">/ 100</span>
    </div>
  );
}

export default function AtsAnalysis({ analysis }) {
  if (!analysis) return null;
  const {
    overall_score, formatting_score, keyword_coverage,
    technical_depth, recruiter_readability, project_quality, experience_quality,
    improvements = [],
  } = analysis;

  const metrics = [
    { label: 'Formatting Score',      value: formatting_score },
    { label: 'Keyword Coverage',      value: keyword_coverage },
    { label: 'Technical Depth',       value: technical_depth },
    { label: 'Recruiter Readability', value: recruiter_readability },
    { label: 'Project Quality',       value: project_quality },
    { label: 'Experience Quality',    value: experience_quality },
  ];

  return (
    <div className="space-y-6">
      <Card glow>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary-400" />
            ATS Score Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row items-center gap-8 mb-8">
            <ScoreCircle score={overall_score} />
            <div className="flex-1 w-full space-y-3">
              {metrics.map((m) => (
                <ScoreBar key={m.label} label={m.label} value={m.value} />
              ))}
            </div>
          </div>

          {improvements.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-gray-300 mb-3">Improvements Made</h4>
              <ul className="space-y-2">
                {improvements.map((imp, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-400">
                    <span className="text-green-400 mt-0.5 shrink-0">✓</span>
                    {imp}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
