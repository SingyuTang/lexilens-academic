import React from 'react';
import { AnalysisResult } from '../types';
import { Progress } from './ui/Progress';

interface ScoreDashboardProps {
  result: AnalysisResult;
}

const getScoreColor = (score: number) => {
  if (score >= 80) return "bg-green-500";
  if (score >= 60) return "bg-yellow-500";
  return "bg-red-500";
};

const getScoreTextColor = (score: number) => {
  if (score >= 80) return "text-green-600";
  if (score >= 60) return "text-yellow-600";
  return "text-red-600";
};

const DimensionRow: React.FC<{ label: string; score: number }> = ({ label, score }) => (
  <div className="mb-3 last:mb-0 group">
    <div className="flex justify-between items-end mb-1">
      <span className="text-sm font-medium text-academic-700">{label}</span>
      <span className={`text-sm font-bold font-mono ${getScoreTextColor(score)}`}>{score}</span>
    </div>
    <Progress value={score} indicatorColor={getScoreColor(score)} className="h-2.5" />
  </div>
);

const ScoreDashboard: React.FC<ScoreDashboardProps> = ({ result }) => {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-academic-200 flex flex-col md:flex-row gap-8 items-stretch">
      {/* Big Score Block */}
      <div className="flex-shrink-0 flex flex-col items-center justify-center min-w-[160px] border-b md:border-b-0 md:border-r border-academic-100 pb-6 md:pb-0 md:pr-8">
        <div className="relative">
          <svg className="w-32 h-32 transform -rotate-90">
            <circle
              className="text-academic-100"
              strokeWidth="8"
              stroke="currentColor"
              fill="transparent"
              r="58"
              cx="64"
              cy="64"
            />
            <circle
              className={`${getScoreTextColor(result.overallScore)} transition-all duration-1000`}
              strokeWidth="8"
              strokeDasharray={2 * Math.PI * 58}
              strokeDashoffset={2 * Math.PI * 58 * (1 - result.overallScore / 100)}
              strokeLinecap="round"
              stroke="currentColor"
              fill="transparent"
              r="58"
              cx="64"
              cy="64"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-serif font-bold text-academic-900">{result.overallScore}</span>
            <span className="text-xs font-bold uppercase tracking-wider text-academic-400 mt-1">Overall</span>
          </div>
        </div>
      </div>

      {/* Dimensions Bars */}
      <div className="flex-1 grid grid-cols-1 gap-1 content-center">
        <h3 className="text-xs font-bold uppercase tracking-widest text-academic-400 mb-3">Performance Breakdown</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2">
            <DimensionRow label="Grammar Accuracy" score={result.dimensions.grammar} />
            <DimensionRow label="Lexical Resource" score={result.dimensions.vocabulary} />
            <DimensionRow label="Coherence & Cohesion" score={result.dimensions.coherence} />
            <DimensionRow label="Argumentation" score={result.dimensions.argumentation} />
        </div>
      </div>
    </div>
  );
};

export default ScoreDashboard;
