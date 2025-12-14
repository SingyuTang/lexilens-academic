import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Upload, Camera as CameraIcon, X, ScanText, Sparkles, Loader2, Edit3, Highlighter, MousePointerClick, MessageCircleQuestion } from 'lucide-react';
import { useStore } from '../store';
import { InputPhase } from '../types';
import Camera from './Camera';
import DiffViewer from './DiffViewer';
import { transcribeImage, analyzeText } from '../services/geminiService';
import { clsx } from 'clsx';

const InputManager: React.FC = () => {
  const { 
    inputPhase, setInputPhase, 
    capturedImage, setCapturedImage, 
    ocrText, setOcrText,
    setIsProcessing, isProcessing,
    setAnalysisResult, analysisResult,
    editorMode, setEditorMode,
    activeAnnotationIndex, setActiveAnnotationIndex,
    isDiffMode,
    setActiveFeedbackTab,
    setPendingTutorQuestion,
    activeFeedbackTab,
    logicResult,
    activeLogicIssueIndex,
    addToHistory
  } = useStore();
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Context Menu State
  const [showContextMenu, setShowContextMenu] = useState(false);
  const [contextMenuPos, setContextMenuPos] = useState({ x: 0, y: 0 });
  const [selectedText, setSelectedText] = useState('');

  // Handle Text Selection
  const handleSelection = () => {
    const selection = window.getSelection();
    if (selection && selection.toString().trim().length > 0) {
      // Check if selection is within our container
      if (containerRef.current && containerRef.current.contains(selection.anchorNode)) {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        
        setContextMenuPos({
          x: rect.left + (rect.width / 2),
          y: rect.top - 10
        });
        setSelectedText(selection.toString().trim());
        setShowContextMenu(true);
        return;
      }
    }
    setShowContextMenu(false);
  };

  // Close context menu on click elsewhere
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
        // If clicking the button itself, don't close immediately (let handler run)
    };
    document.addEventListener('mousedown', handleClick); 
    document.addEventListener('selectionchange', handleSelection);
    return () => {
        document.removeEventListener('mousedown', handleClick);
        document.removeEventListener('selectionchange', handleSelection);
    };
  }, []);


  const handleAskTutor = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (selectedText) {
        setPendingTutorQuestion(`I have a question about this part: "${selectedText}"`);
        setActiveFeedbackTab('tutor');
        setShowContextMenu(false);
        window.getSelection()?.removeAllRanges();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCapturedImage(reader.result as string);
        setInputPhase(InputPhase.PREVIEW);
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleCapture = (image: string) => {
    setCapturedImage(image);
    setInputPhase(InputPhase.PREVIEW);
  };

  const startOCR = async () => {
    if (!capturedImage) return;
    setIsProcessing(true);
    try {
      const text = await transcribeImage(capturedImage);
      setOcrText(text);
      setInputPhase(InputPhase.EDITOR);
      setEditorMode('EDIT'); // Reset to edit mode on new OCR
    } catch (e) {
      console.error(e);
      alert("Failed to recognize text. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const runAnalysis = async () => {
    if (!ocrText) return;
    setIsProcessing(true);
    setInputPhase(InputPhase.ANALYZING);
    try {
      const result = await analyzeText(ocrText);
      setAnalysisResult(result);
      setEditorMode('ANNOTATE'); 
      setActiveFeedbackTab('dashboard');

      // Save successful analysis to history
      addToHistory({
        id: Date.now().toString(),
        timestamp: Date.now(),
        preview: ocrText,
        score: result.overallScore,
        originalText: ocrText,
        analysisResult: result
      });

    } catch (e) {
      console.error(e);
      setInputPhase(InputPhase.EDITOR);
      alert("Analysis failed. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Helper to render text with highlights
  const renderAnnotatedText = useMemo(() => {
    if (!ocrText) return null;
    
    // Mode 1: Logic Highlighting (Logic Tab active)
    if (activeFeedbackTab === 'logic' && logicResult) {
       let parts: React.ReactNode[] = [ocrText];
       logicResult.issues.forEach((issue, index) => {
         const nextParts: React.ReactNode[] = [];
         parts.forEach((part) => {
           if (typeof part === 'string') {
             const split = part.split(issue.quote);
             for (let i = 0; i < split.length; i++) {
                nextParts.push(split[i]);
                if (i < split.length - 1) {
                  const isActive = activeLogicIssueIndex === index;
                  // Style for logic issues: Dashed orange border
                  const activeClass = isActive 
                    ? 'border-b-2 border-orange-500 bg-orange-50/50 shadow-sm z-10' 
                    : 'border-b-2 border-dashed border-orange-300 opacity-80';

                  nextParts.push(
                    <span 
                       key={`logic-${index}-${i}`}
                       className={clsx(
                         "transition-all inline-block mx-0.5 relative px-0.5", 
                         activeClass
                       )}
                    >
                      {issue.quote}
                    </span>
                  );
                }
             }
           } else {
             nextParts.push(part);
           }
         });
         parts = nextParts;
       });
       return parts;
    }

    // Mode 2: Standard Analysis Highlighting (Default)
    if (analysisResult) {
      let parts: React.ReactNode[] = [ocrText];
      analysisResult.annotations.forEach((note, index) => {
        const nextParts: React.ReactNode[] = [];
        parts.forEach((part) => {
          if (typeof part === 'string') {
            const split = part.split(note.quote);
            for (let i = 0; i < split.length; i++) {
               nextParts.push(split[i]);
               if (i < split.length - 1) {
                 const isActive = activeAnnotationIndex === index;
                 const severityColor = note.severity === 'high' ? 'bg-red-200 border-red-400' : 
                                       note.severity === 'medium' ? 'bg-yellow-200 border-yellow-400' : 'bg-blue-100 border-blue-300';
                 const activeClass = isActive ? 'ring-2 ring-academic-900 scale-[1.02] shadow-sm z-10' : 'opacity-80 hover:opacity-100';

                 nextParts.push(
                   <span 
                      key={`anno-${index}-${i}`}
                      onClick={(e) => { e.stopPropagation(); setActiveAnnotationIndex(index); }}
                      className={clsx(
                        "cursor-pointer border-b-2 px-0.5 rounded transition-all inline-block mx-0.5 relative", 
                        severityColor, 
                        activeClass
                      )}
                   >
                     {note.quote}
                   </span>
                 );
               }
            }
          } else {
            nextParts.push(part);
          }
        });
        parts = nextParts;
      });
      return parts;
    }

    return ocrText;
  }, [ocrText, analysisResult, activeAnnotationIndex, activeFeedbackTab, logicResult, activeLogicIssueIndex]);


  // --- RENDER STATES ---

  // 1. EMPTY STATE
  if (inputPhase === InputPhase.EMPTY) {
    return (
      <div className="h-full bg-white rounded-xl border-2 border-dashed border-academic-200 flex flex-col items-center justify-center p-8 transition-all hover:border-academic-300">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 bg-academic-50 rounded-full flex items-center justify-center mx-auto mb-6 text-academic-500">
            <ScanText size={32} />
          </div>
          <h2 className="text-2xl font-serif font-bold text-academic-900 mb-2">Input Source</h2>
          <p className="text-academic-500 mb-8">Upload a document or take a photo of your handwriting to begin analysis.</p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
            <button 
              onClick={() => setInputPhase(InputPhase.CAMERA)}
              className="flex flex-col items-center justify-center p-6 bg-academic-900 text-white rounded-xl hover:bg-academic-800 transition shadow-md group"
            >
              <CameraIcon className="mb-2 group-hover:scale-110 transition-transform" size={24} />
              <span className="font-medium">Take Photo</span>
            </button>
            
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center p-6 bg-white border border-academic-200 text-academic-700 rounded-xl hover:bg-academic-50 transition shadow-sm group"
            >
              <Upload className="mb-2 group-hover:scale-110 transition-transform text-academic-500" size={24} />
              <span className="font-medium">Upload File</span>
              <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. CAMERA STATE
  if (inputPhase === InputPhase.CAMERA) {
    return (
      <div className="h-full rounded-xl overflow-hidden shadow-lg border border-academic-900">
        <Camera onCapture={handleCapture} onCancel={() => setInputPhase(InputPhase.EMPTY)} />
      </div>
    );
  }

  // 3. PREVIEW STATE
  if (inputPhase === InputPhase.PREVIEW) {
    return (
      <div className="h-full bg-academic-900 rounded-xl overflow-hidden flex flex-col shadow-lg relative">
        <div className="h-14 flex items-center justify-between px-4 border-b border-white/10 shrink-0">
          <h3 className="text-white font-medium flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-400"></span> Image Preview
          </h3>
          {!isProcessing && (
            <button onClick={() => setInputPhase(InputPhase.EMPTY)} className="text-white/60 hover:text-white transition">
              <X size={20} />
            </button>
          )}
        </div>
        
        <div className="flex-1 relative bg-black/50 overflow-hidden flex items-center justify-center p-4">
          {capturedImage && (
            <img src={capturedImage} alt="Preview" className="max-h-full max-w-full object-contain rounded shadow-2xl" />
          )}

          {/* Scanning Overlay */}
          {isProcessing && (
            <div className="absolute inset-0 bg-black/70 z-10 flex flex-col items-center justify-center backdrop-blur-sm animate-fade-in">
                <div className="relative w-full max-w-xs mb-6">
                  {/* Scanning beam effect */}
                  <div className="absolute top-0 left-0 w-full h-1 bg-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.8)] animate-[scan_2s_ease-in-out_infinite]"></div>
                  <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden mt-8">
                     <div className="h-full bg-cyan-400 w-1/2 animate-[shimmer_1s_infinite_linear]"></div>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-white">
                    <Loader2 className="animate-spin text-cyan-400" size={24} />
                    <span className="font-serif text-lg tracking-wide">Extracting Text...</span>
                </div>
                <p className="text-white/60 text-sm mt-2 font-light">Identifying handwriting and structure</p>
            </div>
          )}
        </div>

        <div className="p-6 bg-academic-900 border-t border-white/10 flex justify-end shrink-0">
          <button 
            onClick={startOCR}
            disabled={isProcessing}
            className="flex items-center gap-2 px-6 py-3 bg-white text-academic-900 rounded-lg font-semibold hover:bg-academic-50 transition disabled:opacity-70 disabled:cursor-not-allowed shadow-lg"
          >
            <ScanText size={20} />
            <span>Start OCR</span>
          </button>
        </div>
      </div>
    );
  }

  // 4. DIFF VIEW STATE (Must come before normal editor)
  if (isDiffMode) {
    return <DiffViewer />;
  }

  // 5. EDITOR & ANNOTATE STATE
  if (inputPhase === InputPhase.EDITOR || inputPhase === InputPhase.ANALYZING) {
    return (
      <div className="h-full bg-white rounded-xl border border-academic-200 flex flex-col shadow-sm relative">
        {/* Floating Context Menu */}
        {showContextMenu && (
           <div 
             className="fixed z-50 transform -translate-x-1/2 -translate-y-full mb-2 animate-fade-in"
             style={{ top: contextMenuPos.y, left: contextMenuPos.x }}
           >
             <button 
               onClick={handleAskTutor}
               className="flex items-center gap-2 bg-academic-900 text-white px-4 py-2 rounded-full shadow-lg hover:bg-academic-800 transition-transform hover:scale-105"
             >
               <MessageCircleQuestion size={16} />
               <span className="font-medium text-sm">Ask Tutor</span>
             </button>
             <div className="w-3 h-3 bg-academic-900 rotate-45 absolute bottom-[-4px] left-1/2 -translate-x-1/2"></div>
           </div>
        )}

        {/* Header with Switch */}
        <div className="h-14 flex items-center justify-between px-4 border-b border-academic-100 bg-academic-50/50 shrink-0">
          <div className="flex items-center gap-1 bg-academic-200/50 p-1 rounded-lg">
             <button 
                onClick={() => setEditorMode('EDIT')}
                className={clsx(
                  "flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md transition-all",
                  editorMode === 'EDIT' ? "bg-white text-academic-900 shadow-sm" : "text-academic-500 hover:text-academic-700"
                )}
             >
                <Edit3 size={16} /> Edit
             </button>
             <button 
                onClick={() => setEditorMode('ANNOTATE')}
                disabled={!analysisResult && !logicResult}
                className={clsx(
                  "flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md transition-all",
                  editorMode === 'ANNOTATE' ? "bg-white text-academic-900 shadow-sm" : "text-academic-500 hover:text-academic-700 disabled:opacity-50"
                )}
             >
                <Highlighter size={16} /> Annotate
             </button>
          </div>
          <button onClick={() => setInputPhase(InputPhase.EMPTY)} className="text-sm text-academic-400 hover:text-red-500 transition">
            Start Over
          </button>
        </div>

        <div className="flex-1 relative overflow-hidden flex flex-col" ref={containerRef}>
          {editorMode === 'EDIT' ? (
             <textarea 
               value={ocrText}
               onChange={(e) => setOcrText(e.target.value)}
               disabled={isProcessing}
               className="w-full h-full resize-none p-6 bg-paper font-serif text-lg leading-relaxed text-academic-800 border-none outline-none focus:ring-0 placeholder:text-academic-300 disabled:opacity-50"
               placeholder="Text will appear here..."
             />
          ) : (
            <div 
              className="w-full h-full overflow-y-auto p-6 bg-paper font-serif text-lg leading-loose text-academic-800"
              onClick={() => setActiveAnnotationIndex(null)}
            >
               {(analysisResult || logicResult) ? (
                 <div className="animate-fade-in">{renderAnnotatedText}</div>
               ) : (
                 <div className="h-full flex flex-col items-center justify-center text-academic-400 opacity-60">
                   <MousePointerClick size={40} className="mb-2" />
                   <p>Analyze the essay to see interactive annotations.</p>
                 </div>
               )}
            </div>
          )}

          {isProcessing && (
             <div className="absolute inset-0 bg-white/60 flex items-center justify-center z-10 backdrop-blur-[1px]">
               <div className="flex flex-col items-center">
                 <Loader2 className="animate-spin text-academic-900 mb-2" size={32} />
                 <span className="font-serif font-bold text-academic-800">Processing...</span>
               </div>
             </div>
          )}
        </div>

        <div className="p-4 border-t border-academic-100 bg-white rounded-b-xl flex justify-between items-center shrink-0">
          <span className="text-xs text-academic-400 font-mono bg-academic-50 px-2 py-1 rounded">
            {ocrText.length} chars
          </span>
          <button 
            onClick={runAnalysis}
            disabled={isProcessing || !ocrText.trim()}
            className="flex items-center gap-2 px-6 py-3 bg-academic-900 text-white rounded-lg font-semibold hover:bg-academic-800 transition disabled:opacity-70 disabled:cursor-not-allowed shadow-lg shadow-academic-900/20"
          >
            <Sparkles size={18} />
            <span>{analysisResult ? 'Re-Analyze' : 'Analyze Essay'}</span>
          </button>
        </div>
      </div>
    );
  }

  return null;
};

export default InputManager;