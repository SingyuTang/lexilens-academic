import React from 'react';
import { useStore } from '../store';
import ScoreDashboard from './ScoreDashboard';
import { BookOpen, AlertTriangle, Wand2, BrainCircuit } from 'lucide-react';

const PrintableReport: React.FC = () => {
  const { ocrText, analysisResult, logicResult } = useStore();

  if (!ocrText && !analysisResult) return null;

  return (
    <div className="hidden print:block p-8 bg-white text-black font-serif max-w-[210mm] mx-auto">
      {/* Header */}
      <div className="border-b-2 border-academic-900 pb-4 mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-academic-900">LexiLens Learning Report</h1>
          <p className="text-academic-600 mt-1">Academic Writing Analysis & Feedback</p>
        </div>
        <div className="text-right text-sm text-academic-500">
          <p>{new Date().toLocaleDateString()}</p>
        </div>
      </div>

      {/* Section 1: Original Text */}
      <section className="mb-10">
        <h2 className="text-xl font-bold border-b border-academic-200 pb-2 mb-4">Original Submission</h2>
        <div className="bg-academic-50 p-6 rounded-lg border border-academic-100 text-sm leading-relaxed whitespace-pre-wrap">
          {ocrText || "No text provided."}
        </div>
      </section>

      {/* Section 2: Score & Overview */}
      {analysisResult && (
        <section className="mb-10 break-inside-avoid">
          <h2 className="text-xl font-bold border-b border-academic-200 pb-2 mb-4">Performance Analysis</h2>
          
          <div className="mb-6">
            <ScoreDashboard result={analysisResult} />
          </div>

          <div className="bg-white border border-academic-200 p-4 rounded-lg">
             <h3 className="font-bold text-sm uppercase tracking-wide text-academic-500 mb-2">Examiner's Summary</h3>
             <p className="text-academic-800 leading-relaxed">{analysisResult.overallComment}</p>
          </div>
        </section>
      )}

      {/* Section 3: Detailed Feedback */}
      {analysisResult && analysisResult.annotations.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold border-b border-academic-200 pb-2 mb-4">Key Corrections ({analysisResult.annotations.length})</h2>
          
          <div className="space-y-4">
            {analysisResult.annotations.map((item, idx) => (
              <div key={idx} className="border-l-4 border-academic-300 pl-4 py-1 break-inside-avoid">
                <div className="flex items-center gap-2 mb-1">
                   <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded border ${
                      item.type === 'grammar' ? 'bg-red-50 border-red-200 text-red-800' :
                      item.type === 'vocabulary' ? 'bg-blue-50 border-blue-200 text-blue-800' :
                      'bg-purple-50 border-purple-200 text-purple-800'
                   }`}>
                     {item.type}
                   </span>
                   <span className="text-xs text-academic-500 uppercase">{item.severity} Priority</span>
                </div>
                
                <p className="font-serif italic text-academic-600 mb-1">"{item.quote}"</p>
                <div className="flex gap-2 text-sm">
                   <span className="font-bold text-green-700">Suggestion:</span>
                   <span>{item.suggestion}</span>
                </div>
                <p className="text-sm text-academic-500 mt-1">{item.explanation}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Section 4: Logic Analysis */}
      {logicResult && (
        <section className="mb-10 break-before-page">
          <h2 className="text-xl font-bold border-b border-academic-200 pb-2 mb-4">Logical Flow & Critical Thinking</h2>
          
          <div className="mb-6 bg-academic-50 p-4 rounded-lg">
             <p className="text-sm leading-relaxed">{logicResult.generalFeedback}</p>
          </div>

          <div className="space-y-6">
            {logicResult.issues.map((issue, idx) => (
              <div key={idx} className="break-inside-avoid">
                 <h4 className="font-bold text-orange-700 text-sm uppercase mb-1 flex items-center gap-2">
                   <BrainCircuit size={14} /> {issue.flawType}
                 </h4>
                 <p className="font-serif italic text-academic-600 mb-2 border-l-2 border-orange-200 pl-3">
                   "{issue.quote}"
                 </p>
                 <p className="text-sm mb-2"><span className="font-bold">Analysis:</span> {issue.explanation}</p>
                 <p className="text-sm mb-2"><span className="font-bold">Advice:</span> {issue.improvement}</p>
                 <p className="text-xs text-academic-500 bg-white border border-academic-200 inline-block px-2 py-1 rounded">
                   Keywords: {issue.searchKeywords.join(', ')}
                 </p>
              </div>
            ))}
          </div>
        </section>
      )}
      
      {/* Footer */}
      <div className="text-center text-xs text-academic-400 mt-12 pt-8 border-t border-academic-100">
        Generated by LexiLens AI
      </div>
    </div>
  );
};

export default PrintableReport;
