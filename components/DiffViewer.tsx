import React, { useMemo } from 'react';
import { diffWords } from 'diff';
import { Check, X, ArrowRightLeft } from 'lucide-react';
import { useStore } from '../store';

const DiffViewer: React.FC = () => {
  const { ocrText, rewriteResult, applyRewrite, setIsDiffMode } = useStore();

  const diff = useMemo(() => {
    if (!rewriteResult) return [];
    return diffWords(ocrText, rewriteResult.rewrittenText);
  }, [ocrText, rewriteResult]);

  if (!rewriteResult) return null;

  return (
    <div className="flex flex-col h-full bg-white rounded-xl overflow-hidden animate-fade-in">
      {/* Header */}
      <div className="h-14 flex items-center justify-between px-4 border-b border-academic-100 bg-academic-50/50 shrink-0">
        <div className="flex items-center gap-2 text-academic-800 font-medium">
          <ArrowRightLeft size={18} className="text-academic-500" />
          <span>Review Changes ({rewriteResult.style})</span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsDiffMode(false)}
            className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-academic-500 hover:text-academic-800 transition rounded-md hover:bg-academic-100"
          >
            <X size={16} /> Cancel
          </button>
          <button 
            onClick={applyRewrite}
            className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-white bg-green-600 hover:bg-green-700 transition rounded-md shadow-sm"
          >
            <Check size={16} /> Apply to Editor
          </button>
        </div>
      </div>

      {/* Diff Content */}
      <div className="flex-1 overflow-y-auto p-6 bg-paper font-serif text-lg leading-loose text-academic-800">
        {diff.map((part, index) => {
          const color = part.added ? 'bg-green-200 text-green-900 decoration-green-300' :
                        part.removed ? 'bg-red-100 text-red-900 line-through decoration-red-400 opacity-60' : 
                        'text-academic-800';
          
          return (
            <span key={index} className={`rounded px-0.5 mx-0.5 transition-colors duration-200 ${color}`}>
              {part.value}
            </span>
          );
        })}
      </div>

      {/* Legend */}
      <div className="p-3 bg-academic-50 border-t border-academic-100 text-xs text-academic-500 flex gap-4 justify-center shrink-0">
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-400"></span> Removed</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-400"></span> Added</span>
      </div>
    </div>
  );
};

export default DiffViewer;