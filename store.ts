import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { InputPhase, AnalysisResult, RewriteResult, ChatMessage, FeedbackTab, LogicAnalysisResult, HistoryItem, UserSettings } from './types';

export type EditorMode = 'EDIT' | 'ANNOTATE';

interface AppState {
  // Input State
  inputPhase: InputPhase;
  capturedImage: string | null;
  ocrText: string;
  editorMode: EditorMode;
  
  // Analysis State
  analysisResult: AnalysisResult | null;
  isProcessing: boolean;
  activeAnnotationIndex: number | null;
  
  // Rewrite State
  rewriteResult: RewriteResult | null;
  isDiffMode: boolean;
  
  // Chat / Tutor State
  activeFeedbackTab: FeedbackTab;
  chatMessages: ChatMessage[];
  isChatTyping: boolean;
  pendingTutorQuestion: string | null;

  // Logic State
  logicResult: LogicAnalysisResult | null;
  activeLogicIssueIndex: number | null;

  // Persisted Data
  history: HistoryItem[];
  settings: UserSettings;
  isSidebarOpen: boolean;

  // Actions
  setInputPhase: (phase: InputPhase) => void;
  setCapturedImage: (image: string | null) => void;
  setOcrText: (text: string) => void;
  setEditorMode: (mode: EditorMode) => void;
  setAnalysisResult: (result: AnalysisResult | null) => void;
  setIsProcessing: (loading: boolean) => void;
  setActiveAnnotationIndex: (index: number | null) => void;
  
  setRewriteResult: (result: RewriteResult | null) => void;
  setIsDiffMode: (isDiff: boolean) => void;
  applyRewrite: () => void;

  setActiveFeedbackTab: (tab: FeedbackTab) => void;
  addChatMessage: (message: ChatMessage) => void;
  setIsChatTyping: (typing: boolean) => void;
  setPendingTutorQuestion: (question: string | null) => void;
  clearChat: () => void;
  
  setLogicResult: (result: LogicAnalysisResult | null) => void;
  setActiveLogicIssueIndex: (index: number | null) => void;

  // History Actions
  addToHistory: (item: HistoryItem) => void;
  restoreHistoryItem: (item: HistoryItem) => void;
  deleteHistoryItem: (id: string) => void;
  
  // Settings & UI Actions
  updateSettings: (settings: Partial<UserSettings>) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (isOpen: boolean) => void;

  reset: () => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      inputPhase: InputPhase.EMPTY,
      capturedImage: null,
      ocrText: '',
      editorMode: 'EDIT',
      analysisResult: null,
      isProcessing: false,
      activeAnnotationIndex: null,
      rewriteResult: null,
      isDiffMode: false,
      
      activeFeedbackTab: 'dashboard',
      chatMessages: [],
      isChatTyping: false,
      pendingTutorQuestion: null,

      logicResult: null,
      activeLogicIssueIndex: null,

      history: [],
      settings: { apiKey: '', baseUrl: '' },
      isSidebarOpen: true,

      setInputPhase: (phase) => set({ inputPhase: phase }),
      setCapturedImage: (image) => set({ capturedImage: image }),
      setOcrText: (text) => set({ ocrText: text }),
      setEditorMode: (mode) => set({ editorMode: mode }),
      setAnalysisResult: (result) => set({ analysisResult: result }),
      setIsProcessing: (loading) => set({ isProcessing: loading }),
      setActiveAnnotationIndex: (index) => set({ activeAnnotationIndex: index }),
      
      setRewriteResult: (result) => set({ rewriteResult: result }),
      setIsDiffMode: (isDiff) => set({ isDiffMode: isDiff }),
      applyRewrite: () => {
        const { rewriteResult } = get();
        if (rewriteResult) {
          set({ 
            ocrText: rewriteResult.rewrittenText,
            isDiffMode: false,
            editorMode: 'EDIT',
            analysisResult: null,
            logicResult: null 
          });
        }
      },

      setActiveFeedbackTab: (tab) => set({ activeFeedbackTab: tab }),
      addChatMessage: (message) => set((state) => ({ chatMessages: [...state.chatMessages, message] })),
      setIsChatTyping: (typing) => set({ isChatTyping: typing }),
      setPendingTutorQuestion: (question) => set({ pendingTutorQuestion: question }),
      clearChat: () => set({ chatMessages: [] }),

      setLogicResult: (result) => set({ logicResult: result }),
      setActiveLogicIssueIndex: (index) => set({ activeLogicIssueIndex: index }),

      addToHistory: (item) => set((state) => ({ 
        history: [item, ...state.history].slice(0, 50) // Keep last 50 items
      })),
      
      restoreHistoryItem: (item) => set({
        ocrText: item.originalText,
        analysisResult: item.analysisResult,
        inputPhase: InputPhase.EDITOR,
        editorMode: 'ANNOTATE',
        logicResult: null,
        rewriteResult: null,
        isDiffMode: false,
        activeFeedbackTab: 'dashboard'
      }),

      deleteHistoryItem: (id) => set((state) => ({
        history: state.history.filter(h => h.id !== id)
      })),

      updateSettings: (newSettings) => set((state) => ({
        settings: { ...state.settings, ...newSettings }
      })),
      
      toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
      setSidebarOpen: (isOpen) => set({ isSidebarOpen: isOpen }),
      
      reset: () => set({
        inputPhase: InputPhase.EMPTY,
        capturedImage: null,
        ocrText: '',
        editorMode: 'EDIT',
        analysisResult: null,
        isProcessing: false,
        activeAnnotationIndex: null,
        rewriteResult: null,
        isDiffMode: false,
        activeFeedbackTab: 'dashboard',
        chatMessages: [],
        isChatTyping: false,
        pendingTutorQuestion: null,
        logicResult: null,
        activeLogicIssueIndex: null
      })
    }),
    {
      name: 'lexilens-storage',
      partialize: (state) => ({ 
        history: state.history, 
        settings: state.settings,
        isSidebarOpen: state.isSidebarOpen 
      }),
    }
  )
);