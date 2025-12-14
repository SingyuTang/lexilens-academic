import React, { useState } from 'react';
import { useStore } from '../store';
import AnalysisDisplay from './AnalysisDisplay';
import ChatInterface from './ChatInterface';
import LogicPanel from './LogicPanel';
import { Layout, PenTool, GraduationCap, Lightbulb, ArrowLeft, Wand2, ChevronRight, Check, Sparkles } from 'lucide-react';
import { clsx } from 'clsx';
import { RewriteStyle } from '../types';
import { rewriteText } from '../services/geminiService';
import { FeedbackTab } from '../types';

const FeedbackHub: React.FC = () => {
  const { 
    analysisResult, 
    isProcessing, 
    ocrText, 
    setRewriteResult, 
    setIsDiffMode, 
    setIsProcessing, 
    rewriteResult,
    activeFeedbackTab,
    setActiveFeedbackTab
  } = useStore();
  
  const [selectedStyle, setSelectedStyle] = useState<RewriteStyle>('Academic');

  const handleRewrite = async () => {
    if (!ocrText) return;
    setIsProcessing(true);
    try {
      const result = await rewriteText(ocrText, selectedStyle);
      setRewriteResult(result);
      setIsDiffMode(true);
    } catch (e) {
      console.error(e);
      alert("Rewrite failed. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const styles: { id: RewriteStyle, label: string, desc: string }[] = [
    { id: 'Academic', label: 'Academic', desc: 'Formal, precise, structured.' },
    { id: 'Simple', label: 'Simple', desc: 'Clear, concise, easy to read.' },
    { id: 'Professional', label: 'Professional', desc: 'Business-like, confident.' },
    { id: 'Creative', label: 'Creative', desc: 'Expressive, engaging, varied.' },
  ];

  if (!ocrText && !analysisResult && !isProcessing && activeFeedbackTab === 'dashboard') {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-8 bg-academic-50/50 rounded-xl border border-dashed border-academic-200">
        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
          <ArrowLeft className="text-academic-300" size={32} />
        </div>
        <h3 className="text-lg font-serif font-semibold text-academic-700">Waiting for Content</h3>
        <p className="text-academic-400 max-w-xs mt-2">
          Upload or take a photo in the left panel to receive detailed feedback.
        </p>
      </div>
    );
  }

  // Only show generic processing if NOT in logic tab (Logic tab handles its own loading state)
  if (isProcessing && !rewriteResult && !analysisResult && activeFeedbackTab !== 'logic') {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8">
        <div className="relative w-24 h-24 mb-6">
          <div className="absolute inset-0 border-4 border-academic-100 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-t-academic-900 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin"></div>
        </div>
        <h3 className="text-xl font-serif font-bold text-academic-900 animate-pulse">Thinking...</h3>
        <p className="text-academic-500 mt-2">Consulting the AI experts.</p>
      </div>
    );
  }

  const TabButton = ({ id, label, icon: Icon }: { id: FeedbackTab; label: string; icon: any }) => (
    <button
      onClick={() => setActiveFeedbackTab(id)}
      className={clsx(
        "flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all",
        activeFeedbackTab === id 
          ? "border-academic-900 text-academic-900" 
          : "border-transparent text-academic-400 hover:text-academic-600"
      )}
    >
      <Icon size={16} />
      {label}
    </button>
  );

  return (
    <div className="h-full flex flex-col bg-white rounded-xl border border-academic-200 shadow-sm overflow-hidden animate-fade-in">
      {/* Tabs Header */}
      <div className="flex items-center px-2 border-b border-academic-100 overflow-x-auto no-scrollbar shrink-0">
        <TabButton id="dashboard" label="Dashboard" icon={Layout} />
        <TabButton id="rewrite" label="Rewrite" icon={PenTool} />
        <TabButton id="tutor" label="Tutor" icon={GraduationCap} />
        <TabButton id="logic" label="Logic" icon={Lightbulb} />
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto bg-academic-50/30 custom-scrollbar relative">
        {activeFeedbackTab === 'dashboard' && (
          analysisResult ? <div className="p-6"><AnalysisDisplay result={analysisResult} /></div> : (
           <div className="text-center py-12 text-academic-400">
             <Layout className="mx-auto mb-4 opacity-20" size={48} />
             <p>Run analysis to see dashboard.</p>
           </div>
          )
        )}

        {activeFeedbackTab === 'rewrite' && (
           <div className="space-y-6 p-6">
             <div className="bg-white p-6 rounded-xl border border-academic-200 shadow-sm">
               <h3 className="text-lg font-serif font-bold text-academic-900 mb-4 flex items-center gap-2">
                 <Wand2 className="text-academic-500" size={20} /> Style Transformer
               </h3>
               
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                 {styles.map((s) => (
                   <button
                     key={s.id}
                     onClick={() => setSelectedStyle(s.id)}
                     className={clsx(
                       "flex flex-col items-start p-3 rounded-lg border text-left transition-all",
                       selectedStyle === s.id 
                         ? "border-academic-900 bg-academic-50 ring-1 ring-academic-900" 
                         : "border-academic-200 hover:border-academic-400"
                     )}
                   >
                     <span className="font-semibold text-sm text-academic-800 flex justify-between w-full">
                       {s.label}
                       {selectedStyle === s.id && <Check size={14} className="text-academic-900" />}
                     </span>
                     <span className="text-xs text-academic-500 mt-1">{s.desc}</span>
                   </button>
                 ))}
               </div>

               <button 
                 onClick={handleRewrite}
                 disabled={isProcessing}
                 className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-academic-900 text-white rounded-lg font-semibold hover:bg-academic-800 transition disabled:opacity-70 disabled:cursor-not-allowed shadow-md"
               >
                 {isProcessing ? <span className="animate-pulse">Generating Rewrite...</span> : (
                   <>
                     <Sparkles size={18} />
                     <span>Generate {selectedStyle} Rewrite</span>
                   </>
                 )}
               </button>
             </div>

             {rewriteResult && (
               <div className="animate-fade-in space-y-4">
                 <div className="bg-white p-6 rounded-xl border border-academic-200 shadow-sm">
                   <h4 className="font-bold text-academic-800 mb-3 text-sm uppercase tracking-wide">Major Changes</h4>
                   <ul className="space-y-2">
                     {rewriteResult.keyChanges.map((change, i) => (
                       <li key={i} className="flex items-start gap-2 text-sm text-academic-700">
                         <ChevronRight size={16} className="text-academic-400 mt-0.5 shrink-0" />
                         <span>{change}</span>
                       </li>
                     ))}
                   </ul>
                 </div>
                 <p className="text-center text-sm text-academic-400">
                   Check the Diff Viewer in the left panel to review specific edits.
                 </p>
               </div>
             )}
           </div>
        )}

        {/* Tutor Interface fills the height */}
        {activeFeedbackTab === 'tutor' && (
          <div className="h-full">
            <ChatInterface />
          </div>
        )}
        
        {activeFeedbackTab === 'logic' && (
          <div className="p-6">
            <LogicPanel />
          </div>
        )}
      </div>
    </div>
  );
};

export default FeedbackHub;
