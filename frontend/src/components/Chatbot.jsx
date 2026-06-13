import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, X, Send, Leaf } from 'lucide-react';
import { apiCall } from '../utils/api.js';

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', text: "Hi! I am your AI Sustainability Assistant. Ask me anything about reducing your carbon footprint, green options, recycling, or food impacts!" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setInput("");
    setLoading(true);

    try {
      const data = await apiCall('/ai/chat', 'POST', { message: userMessage });
      setMessages(prev => [...prev, { role: 'assistant', text: data.reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', text: "Sorry, I am having trouble connecting to the server. Please try again in a moment!" }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {/* Chat Toggle Bubble */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 px-4 py-3 rounded-full bg-eco-500 hover:bg-eco-600 text-white shadow-lg shadow-eco-500/30 transition-all duration-300 hover:scale-105"
        >
          <Sparkles size={20} className="animate-pulse" />
          <span className="font-semibold text-sm">Ask AI Assistant</span>
        </button>
      )}

      {/* Chat Window Panel */}
      {isOpen && (
        <div className="w-80 sm:w-96 h-[460px] glass-panel rounded-3xl flex flex-col overflow-hidden shadow-2xl border border-slate-200 dark:border-dark-border/40">
          {/* Header */}
          <div className="p-4 bg-eco-500 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles size={18} />
              <div>
                <h3 className="font-bold text-sm">EcoTrack AI Assistant</h3>
                <span className="text-[10px] text-eco-100 block -mt-0.5">Online & ready to advise</span>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages list */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50 dark:bg-dark-bg/25">
            {messages.map((m, idx) => (
              <div 
                key={idx} 
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`
                  max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm
                  ${m.role === 'user' 
                    ? 'bg-eco-500 text-white rounded-br-none' 
                    : 'bg-white dark:bg-dark-card text-slate-800 dark:text-dark-text border border-slate-200/50 dark:border-dark-border/20 rounded-bl-none'
                  }
                `}>
                  {/* Format markdown bullet points and strong tags */}
                  <div className="whitespace-pre-line">
                    {m.text.split('**').map((chunk, i) => i % 2 === 1 ? <strong key={i} className="font-bold">{chunk}</strong> : chunk)}
                  </div>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white dark:bg-dark-card text-slate-400 rounded-2xl rounded-bl-none px-4 py-3 text-xs border border-slate-200/50 dark:border-dark-border/20 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Form */}
          <form onSubmit={handleSend} className="p-3 bg-white dark:bg-dark-card border-t border-slate-200/50 dark:border-dark-border/30 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about recycling, diet, transit..."
              className="flex-1 bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-dark-border/20 rounded-full px-4 py-2 text-xs focus:outline-none focus:border-eco-500 dark:focus:border-eco-400 text-slate-800 dark:text-white"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2.5 rounded-full bg-eco-500 text-white hover:bg-eco-600 disabled:opacity-50 transition-colors shadow-md shadow-eco-500/15"
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
