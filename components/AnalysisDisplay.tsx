import React, { useEffect, useRef } from 'react';
import { AnalysisResult, Annotation } from '../types';
import { BookOpen, AlertTriangle, Wand2, BarChart3, AlertCircle, Printer } from 'lucide-react';
import ScoreDashboard from './ScoreDashboard';
import { useStore } from '../store';
import { clsx } from 'clsx';

interface AnalysisDisplayProps {
  result: AnalysisResult;
}

const SeverityBadge: React.FC<{ level: 'high' | 'medium' | 'low' }> = ({ level }) => {
  const styles = {
    high: 'bg-red-100 text-red-700 border-red-200',
    medium: 'bg-orange-50 text-orange-600 border-orange-100',
    low: 'bg-blue-50 text-blue-600 border-blue-100'
  };

  return (
    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${styles[level]}`}>
      {level} Priority
    </span>
  );
};

const AnnotationCard: React.FC<{ item: Annotation; isActive: boolean; onClick: () => void }> = ({ item, isActive, onClick }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isActive && ref.current) {
      ref.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [isActive]);

  return (
    <div 
      ref={ref}
      onClick={onClick}
      className={clsx(
        "bg-white border rounded-lg p-4 mb-3 transition-all cursor-pointer",
        isActive 
          ? "border-academic-900 shadow-md ring-1 ring-academic-900 transform scale-[1.02]" 
          : "border-academic-100 shadow-sm hover:shadow-md hover:border-academic-300"
      )}
    >
      <div className="flex items-start gap-3">
        <div className={`mt-1 p-1.5 rounded-full flex-shrink-0 ${
          item.type === 'grammar' ? 'bg-red-100 text-red-600' :
          item.type === 'vocabulary' ? 'bg-blue-100 text-blue-600' :
          'bg-purple-100 text-purple-600'
        }`}>
          {item.type === 'grammar' ? <AlertTriangle size={14} /> :
           item.type === 'vocabulary' ? <BookOpen size={14} /> :
           <Wand2 size={14} />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2">
             <SeverityBadge level={item.severity} />
             <span className="text-xs text-academic-400 capitalize">{item.type}</span>
          </div>
          
          <div className="mb-2 bg-academic-50 p-2 rounded text-academic-600 text-sm font-serif italic border-l-2 border-academic-300 line-clamp-2">
            "{item.quote}"
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-baseline gap-2">
              <span className="text-xs font-bold text-academic-400 uppercase">Fix:</span>
              <span className="font-semibold text-green-700">{item.suggestion}</span>
            </div>
            <p className="text-sm text-academic-600 mt-1">{item.explanation}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ result }) => {
  const { activeAnnotationIndex, setActiveAnnotationIndex } = useStore();

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-10">
      
      {/* Header with Print Button */}
      <div className="flex items-center justify-between pb-2">
        <h2 className="text-xl font-serif font-bold text-academic-900">Analysis Result</h2>
        <button 
          onClick={handlePrint}
          className="flex items-center gap-2 px-3 py-1.5 bg-white border border-academic-200 text-academic-700 rounded-lg hover:bg-academic-50 hover:text-academic-900 transition shadow-sm text-sm font-medium"
        >
          <Printer size={16} />
          Export PDF
        </button>
      </div>

      {/* 1. New Score Dashboard */}
      <ScoreDashboard result={result} />

      {/* 2. Detailed Annotations Feed */}
      <section className="space-y-4 pt-4">
         <h3 className="flex items-center gap-2 text-lg font-serif font-semibold text-academic-800 border-b border-academic-200 pb-2">
          <AlertCircle size={20} className="text-academic-500" />
          Detailed Feedback ({result.annotations.length})
        </h3>
        <div className="pr-2">
          {result.annotations.length > 0 ? (
            result.annotations.map((item, idx) => (
              <AnnotationCard 
                key={idx} 
                item={item} 
                isActive={activeAnnotationIndex === idx}
                onClick={() => setActiveAnnotationIndex(idx)}
              />
            ))
          ) : (
            <div className="text-center py-12 bg-academic-50 rounded-lg border border-dashed border-academic-200 text-academic-400">
              <BarChart3 className="mx-auto mb-2 opacity-50" size={32} />
              <p>No critical issues found. Great job!</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default AnalysisDisplay;
