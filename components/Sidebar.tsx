import React, { useState } from 'react';
import { History, Settings, HelpCircle, LayoutDashboard, Trash2, RotateCcw, ChevronLeft, ChevronRight, Key, Globe, Eye, EyeOff } from 'lucide-react';
import { clsx } from 'clsx';
import { useStore } from '../store';
import { HistoryItem } from '../types';

type SidebarMode = 'MENU' | 'HISTORY' | 'SETTINGS';

const Sidebar: React.FC = () => {
  const { 
    history, 
    restoreHistoryItem, 
    deleteHistoryItem, 
    settings, 
    updateSettings,
    isSidebarOpen,
    toggleSidebar
  } = useStore();

  const [mode, setMode] = useState<SidebarMode>('MENU');
  const [showKey, setShowKey] = useState(false);

  // If sidebar is closed, don't render content but keep the structure to allow animation or simply hide it via CSS class in parent
  // However, App.tsx handles layout based on isSidebarOpen. Here we render the content.
  
  if (!isSidebarOpen) return null;

  const SidebarItem: React.FC<{ icon: React.ReactNode; label: string; onClick?: () => void; active?: boolean }> = ({ icon, label, onClick, active }) => (
    <button 
      onClick={onClick}
      className={clsx(
        "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors group",
        active ? "bg-academic-200 text-academic-900 font-medium" : "text-academic-500 hover:bg-academic-100 hover:text-academic-900"
      )}
    >
      <span className={clsx("transition-colors", active ? "text-academic-800" : "text-academic-400 group-hover:text-academic-700")}>
        {icon}
      </span>
      <span className="text-sm">{label}</span>
    </button>
  );

  const renderMenu = () => (
    <>
      <div className="flex-1 p-4 space-y-1">
        <div className="text-xs font-semibold text-academic-400 uppercase tracking-wider px-3 mb-2 mt-2">Workspace</div>
        <SidebarItem icon={<LayoutDashboard size={18} />} label="Dashboard" active />
        <SidebarItem icon={<History size={18} />} label="History" onClick={() => setMode('HISTORY')} />
      </div>

      <div className="p-4 border-t border-academic-100 space-y-1">
        <SidebarItem icon={<Settings size={18} />} label="Settings" onClick={() => setMode('SETTINGS')} />
        <SidebarItem icon={<HelpCircle size={18} />} label="Help & Support" />
      </div>
    </>
  );

  const renderHistory = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-academic-100 flex items-center gap-2">
        <button onClick={() => setMode('MENU')} className="p-1 hover:bg-academic-100 rounded">
          <ChevronLeft size={18} className="text-academic-500" />
        </button>
        <span className="font-semibold text-academic-900">History</span>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {history.length === 0 ? (
          <div className="text-center py-8 text-academic-400 text-sm">No history yet.</div>
        ) : (
          history.map((item) => (
            <div key={item.id} className="group bg-white border border-academic-100 rounded-lg p-3 hover:shadow-sm hover:border-academic-300 transition-all">
              <div className="flex justify-between items-start mb-1">
                <span className="text-xs text-academic-400">
                  {new Date(item.timestamp).toLocaleDateString()}
                </span>
                <span className={clsx("text-xs font-bold px-1.5 rounded", 
                  item.score >= 80 ? "bg-green-100 text-green-700" : 
                  item.score >= 60 ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700"
                )}>
                  {item.score}
                </span>
              </div>
              <p className="text-sm text-academic-800 line-clamp-2 mb-2 font-serif">
                {item.preview.substring(0, 60)}...
              </p>
              <div className="flex justify-between items-center pt-2 border-t border-academic-50">
                <button 
                  onClick={() => restoreHistoryItem(item)}
                  className="flex items-center gap-1 text-xs font-medium text-academic-600 hover:text-academic-900"
                >
                  <RotateCcw size={12} /> Restore
                </button>
                <button 
                  onClick={() => deleteHistoryItem(item.id)}
                  className="text-academic-400 hover:text-red-500 transition"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-academic-100 flex items-center gap-2">
        <button onClick={() => setMode('MENU')} className="p-1 hover:bg-academic-100 rounded">
          <ChevronLeft size={18} className="text-academic-500" />
        </button>
        <span className="font-semibold text-academic-900">Settings</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        <div>
          <label className="block text-xs font-bold text-academic-500 uppercase tracking-wide mb-2 flex items-center gap-1">
            <Key size={12} /> Gemini API Key
          </label>
          <div className="relative">
            <input 
              type={showKey ? "text" : "password"} 
              value={settings.apiKey}
              onChange={(e) => updateSettings({ apiKey: e.target.value })}
              placeholder="Enter your API Key"
              className="w-full pl-3 pr-10 py-2 text-sm border border-academic-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-academic-900/20 focus:border-academic-900 transition bg-white"
            />
            <button 
              onClick={() => setShowKey(!showKey)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-academic-400 hover:text-academic-600"
            >
              {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <p className="text-xs text-academic-400 mt-2">
            Leave empty to use default environment variable.
          </p>
        </div>

        <div>
          <label className="block text-xs font-bold text-academic-500 uppercase tracking-wide mb-2 flex items-center gap-1">
            <Globe size={12} /> API Base URL
          </label>
          <input 
            type="text" 
            value={settings.baseUrl}
            onChange={(e) => updateSettings({ baseUrl: e.target.value })}
            placeholder="https://generativelanguage.googleapis.com"
            className="w-full px-3 py-2 text-sm border border-academic-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-academic-900/20 focus:border-academic-900 transition bg-white"
          />
          <p className="text-xs text-academic-400 mt-2">
            Optional. Useful for proxies or custom endpoints.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-64 bg-white border-r border-academic-200 hidden md:flex flex-col h-full animate-fade-in">
      <div className="p-6 border-b border-academic-100 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-academic-900 rounded-lg flex items-center justify-center text-white font-serif font-bold text-xl">L</div>
          <span className="font-serif font-bold text-xl text-academic-900 tracking-tight">LexiLens</span>
        </div>
        <button onClick={toggleSidebar} className="text-academic-400 hover:text-academic-700 md:hidden">
          <ChevronLeft size={20} />
        </button>
      </div>

      {mode === 'MENU' && renderMenu()}
      {mode === 'HISTORY' && renderHistory()}
      {mode === 'SETTINGS' && renderSettings()}
    </div>
  );
};

export default Sidebar;