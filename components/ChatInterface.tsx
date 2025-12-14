import React, { useEffect, useRef, useState } from 'react';
import { Send, GraduationCap, User, Bot, StopCircle } from 'lucide-react';
import { useStore } from '../store';
import { getChatResponseStream } from '../services/geminiService';
import { clsx } from 'clsx';
import { ChatMessage } from '../types';

const ChatInterface: React.FC = () => {
  const { 
    ocrText, 
    chatMessages, 
    addChatMessage, 
    isChatTyping, 
    setIsChatTyping, 
    pendingTutorQuestion, 
    setPendingTutorQuestion 
  } = useStore();
  
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages, isChatTyping]);

  const handleSend = async (text: string) => {
    if (!text.trim() || !ocrText) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text
    };

    addChatMessage(userMsg);
    setInput('');
    setIsChatTyping(true);

    try {
      // Create a placeholder for the bot response
      const botMsgId = (Date.now() + 1).toString();
      let fullResponse = "";
      
      const stream = await getChatResponseStream(chatMessages, text, ocrText);
      
      // We manually handle the "streaming" effect by updating the store incrementally
      // Note: Since Zustand is synchronous, for a smooth typing effect we might want a local state
      // but for simplicity we will just accumulate and push at the end or update last message.
      // However, to strictly follow the pattern, let's just wait for full response here 
      // OR update a local state and then commit to store. 
      
      // Better UX: Show typing indicator, then show full message chunks. 
      // For this implementation, let's accumulate and add once done to avoid flickering 
      // or complex store updates, but realistically we want streaming.
      
      for await (const chunk of stream) {
        fullResponse += chunk;
      }

      addChatMessage({
        id: botMsgId,
        role: 'model',
        content: fullResponse
      });

    } catch (error) {
      console.error("Chat error", error);
      addChatMessage({
        id: Date.now().toString(),
        role: 'model',
        content: "I'm having trouble connecting right now. Please try again."
      });
    } finally {
      setIsChatTyping(false);
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend(input);
  };

  // Handle pending question from context menu
  useEffect(() => {
    if (pendingTutorQuestion) {
      handleSend(pendingTutorQuestion);
      setPendingTutorQuestion(null);
    }
  }, [pendingTutorQuestion]);

  if (!ocrText) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-8 text-academic-400">
        <GraduationCap size={48} className="mx-auto mb-4 opacity-20" />
        <p>Please upload content to start tutoring.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-academic-50/30">
      {/* Chat History */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
        {chatMessages.length === 0 && (
          <div className="text-center py-8 text-academic-500 text-sm">
            <p className="bg-academic-100/50 inline-block px-4 py-2 rounded-full mb-2">
              Socratic Mode Active
            </p>
            <p>I am here to guide you. Ask me about your essay!</p>
          </div>
        )}

        {chatMessages.map((msg) => (
          <div 
            key={msg.id} 
            className={clsx(
              "flex gap-3 max-w-[90%]",
              msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
            )}
          >
            <div className={clsx(
              "w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm",
              msg.role === 'user' ? "bg-academic-900 text-white" : "bg-white border border-academic-200 text-academic-700"
            )}>
              {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
            </div>
            
            <div className={clsx(
              "p-3 rounded-2xl text-sm leading-relaxed shadow-sm",
              msg.role === 'user' 
                ? "bg-academic-900 text-white rounded-tr-sm" 
                : "bg-white border border-academic-100 text-academic-800 rounded-tl-sm"
            )}>
              {msg.content}
            </div>
          </div>
        ))}

        {isChatTyping && (
          <div className="flex gap-3 max-w-[90%] animate-pulse">
            <div className="w-8 h-8 rounded-full bg-white border border-academic-200 flex items-center justify-center shrink-0">
               <Bot size={16} className="text-academic-400" />
            </div>
            <div className="bg-white border border-academic-100 p-3 rounded-2xl rounded-tl-sm flex gap-1 items-center">
              <span className="w-2 h-2 bg-academic-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
              <span className="w-2 h-2 bg-academic-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
              <span className="w-2 h-2 bg-academic-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-academic-200 shrink-0">
        <form onSubmit={onSubmit} className="relative flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question about your writing..."
            disabled={isChatTyping}
            className="flex-1 bg-academic-50 border border-academic-200 text-academic-900 text-sm rounded-full px-4 py-3 focus:outline-none focus:ring-2 focus:ring-academic-900/10 focus:border-academic-900 transition disabled:opacity-50"
          />
          <button 
            type="submit" 
            disabled={!input.trim() || isChatTyping}
            className="p-3 bg-academic-900 text-white rounded-full hover:bg-academic-800 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatInterface;
