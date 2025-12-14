import React from 'react';
import Sidebar from './components/Sidebar';
import InputManager from './components/InputManager';
import FeedbackHub from './components/FeedbackHub';
import PrintableReport from './components/PrintableReport';
import { Menu, PanelLeftOpen, PanelLeftClose } from 'lucide-react';
import { useStore } from './store';
import { clsx } from 'clsx';

const App: React.FC = () => {
  const { isSidebarOpen, toggleSidebar } = useStore();

  return (
    <>
      {/* Printable Report - Only Visible when printing */}
      <PrintableReport />

      {/* Main Interactive App - Hidden when printing */}
      <div className="flex h-screen w-full bg-academic-50 overflow-hidden font-sans text-academic-900 print:hidden">
        
        {/* Desktop Sidebar */}
        <Sidebar />

        <div className="flex-1 flex flex-col h-full overflow-hidden relative">
          {/* Mobile Header */}
          <header className="h-16 bg-white border-b border-academic-200 flex items-center justify-between px-4 shrink-0">
            <div className="flex items-center gap-3">
              {/* Desktop Toggle Button (Visible only on Desktop) */}
              <button 
                onClick={toggleSidebar} 
                className="hidden md:flex p-2 text-academic-500 hover:bg-academic-100 rounded-lg transition-colors"
                title={isSidebarOpen ? "Close Sidebar" : "Open Sidebar"}
              >
                {isSidebarOpen ? <PanelLeftClose size={20} /> : <PanelLeftOpen size={20} />}
              </button>
              
              {/* Mobile Logo / Title */}
              <div className="flex items-center gap-2 md:hidden">
                <div className="w-8 h-8 bg-academic-900 rounded-lg flex items-center justify-center text-white font-serif font-bold">L</div>
                <span className="font-serif font-bold text-lg text-academic-900">LexiLens</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Placeholder for future header actions */}
              <button className="md:hidden p-2 text-academic-500">
                <Menu size={24} />
              </button>
            </div>
          </header>

          {/* Main Workspace Grid */}
          <main className="flex-1 p-4 md:p-6 grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 overflow-hidden max-w-[1920px] mx-auto w-full transition-all duration-300">
            
            {/* Left Panel: Input Zone */}
            <section className="h-full min-h-[400px] flex flex-col">
              <InputManager />
            </section>

            {/* Right Panel: Feedback Hub */}
            <section className="h-full min-h-[400px] flex flex-col">
              <FeedbackHub />
            </section>

          </main>
        </div>
      </div>
    </>
  );
};

export default App;
