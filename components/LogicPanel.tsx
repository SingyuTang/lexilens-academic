import React from 'react';
import { useStore } from '../store';
import { analyzeLogic } from '../services/geminiService';
import { Lightbulb, ExternalLink, AlertOctagon, Search, BrainCircuit } from 'lucide-react';
import { clsx } from 'clsx';
import { LogicIssue } from '../types';

const LogicPanel: React.FC = () => {
  const { 
    ocrText, 
    logicResult, 
    setLogicResult, 
    isProcessing, 
    setIsProcessing,
    activeLogicIssueIndex,
    setActiveLogicIssueIndex
  } = useStore();

  const handleRunAnalysis = async () => {
    if (!ocrText) return;
    setIsProcessing(true);
    try {
      const result = await analyzeLogic(ocrText);
      setLogicResult(result);
    } catch (e) {
      console.error(e);
      alert("Logic analysis failed. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const CitationButton = ({ keywords }: { keywords: string[] }) => {
    const query = encodeURIComponent(keywords.join(' '));
    const url = `https://scholar.google.com/scholar?q=${query}`;
    
    return (
      <a 
        href={url} 
        target="_blank" 
        rel="noopener noreferrer"
        className="flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-full transition w-fit border border-blue-200"
        onClick={(e) => e.stopPropagation()}
      >
        <Search size={12} />
        Find Citations
        <ExternalLink size={10} />
      </a>
    );
  };

  if (!ocrText) {
    return (
      <div className="text-center py-12 text-academic-400 p-6">
        <Lightbulb size={48} className="mx-auto mb-4 opacity-20" />
        <p>Upload text to analyze logical flow.</p>
      </div>
    );
  }

  if (!logicResult && !isProcessing) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center h-full">
        <div className="w-16 h-16 bg-academic-100 rounded-full flex items-center justify-center mb-6 text-academic-500">
          <BrainCircuit size={32} />
        </div>
        <h3 className="text-xl font-serif font-bold text-academic-900 mb-2">Check for Logic Gaps</h3>
        <p className="text-academic-500 mb-8 max-w-sm">
          Detect circular reasoning, hasty generalizations, and find credible academic citations to strengthen your arguments.
        </p>
        <button 
          onClick={handleRunAnalysis}
          className="flex items-center gap-2 px-6 py-3 bg-academic-900 text-white rounded-lg font-semibold hover:bg-academic-800 transition shadow-lg"
        >
          <Lightbulb size={18} />
          <span>Analyze Logic</span>
        </button>
      </div>
    );
  }

  if (isProcessing && !logicResult) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8">
        <div className="relative w-20 h-20 mb-6">
           <BrainCircuit className="w-full h-full text-academic-200 animate-pulse" />
           <div className="absolute inset-0 flex items-center justify-center">
             <div className="w-2 h-2 bg-academic-900 rounded-full animate-ping"></div>
           </div>
        </div>
        <h3 className="text-lg font-serif font-bold text-academic-900">Evaluating Arguments...</h3>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {logicResult && (
        <>
          <div className="bg-academic-50 p-4 rounded-xl border border-academic-100">
            <h4 className="font-serif font-bold text-academic-800 mb-2 flex items-center gap-2">
              <BrainCircuit size={18} /> Overall Feedback
            </h4>
            <p className="text-sm text-academic-600 leading-relaxed">{logicResult.generalFeedback}</p>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold text-sm uppercase tracking-wide text-academic-400 px-1">Detected Issues</h3>
            
            {logicResult.issues.length === 0 ? (
               <div className="p-6 bg-green-50 rounded-xl border border-green-100 text-green-800 text-center">
                 <p>No major logical fallacies detected. Well argued!</p>
               </div>
            ) : (
              logicResult.issues.map((issue, idx) => (
                <div 
                  key={idx}
                  className={clsx(
                    "bg-white border rounded-xl p-5 transition-all cursor-pointer relative overflow-hidden group",
                    activeLogicIssueIndex === idx 
                      ? "border-orange-400 shadow-md ring-1 ring-orange-400" 
                      : "border-academic-200 hover:border-academic-300"
                  )}
                  onMouseEnter={() => setActiveLogicIssueIndex(idx)}
                  onMouseLeave={() => setActiveLogicIssueIndex(null)}
                >
                  <div className="absolute top-0 left-0 w-1 h-full bg-orange-400"></div>
                  
                  <div className="flex justify-between items-start mb-2 pl-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-orange-600 bg-orange-50 px-2 py-1 rounded">
                      {issue.flawType}
                    </span>
                  </div>

                  <div className="pl-3 mb-3">
                    <p className="text-sm text-academic-500 font-serif italic border-l-2 border-academic-200 pl-3 mb-3 line-clamp-2">
                      "{issue.quote}"
                    </p>
                    <p className="text-sm text-academic-800 font-medium mb-2">{issue.explanation}</p>
                    <div className="text-sm text-academic-600 bg-academic-50 p-3 rounded-lg mb-3">
                      <span className="font-bold text-xs text-academic-400 uppercase block mb-1">Better Approach:</span>
                      {issue.improvement}
                    </div>
                    
                    <div className="flex items-center justify-between pt-2 border-t border-academic-50">
                       <span className="text-xs text-academic-400">Need evidence?</span>
                       <CitationButton keywords={issue.searchKeywords} />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default LogicPanel;