import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Loader2, Bot, User, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const HealthChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hey! 👋 I'm HealthBuddy, your AI health assistant. Ask me anything about nutrition, fitness, or wellness!" }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, isTyping]);
  useEffect(() => { if (isOpen) inputRef.current?.focus(); }, [isOpen]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || isTyping) return;
    const newMessages = [...messages, { role: 'user', content: text }];
    setMessages(newMessages);
    setInput('');
    setIsTyping(true);
    try {
      const history = newMessages.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', content: m.content }));
      const { data } = await axios.post('/api/chat', { message: text, history });
      let responseText = data.text;
      if (data.action?.saved) {
        responseText += data.action.type === 'log_diet' ? '\n\n✅ Meal logged!' : '\n\n✅ Activity logged!';
      }
      setMessages(prev => [...prev, { role: 'assistant', content: responseText }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, something went wrong. Try again!" }]);
    } finally { setIsTyping(false); }
  };

  const handleKeyDown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } };

  return (
    <>
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
            whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 z-50 p-4 rounded-2xl bg-accent-500 text-white shadow-lg shadow-accent-500/25 hover:shadow-accent-500/40 transition-shadow"
          >
            <MessageCircle size={22} />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 w-[380px] h-[520px] flex flex-col bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-surface-200 dark:border-surface-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-accent-500 flex items-center justify-center">
                  <Bot size={16} className="text-white" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-surface-900 dark:text-white">HealthBuddy</h4>
                  <div className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-success-500 rounded-full"></span>
                    <span className="text-[10px] text-surface-500">Powered by Gemini AI</span>
                  </div>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="btn-ghost p-1.5"><X size={16} /></button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`shrink-0 w-6 h-6 rounded-lg flex items-center justify-center ${
                    msg.role === 'user' ? 'bg-accent-500/10' : 'bg-surface-100 dark:bg-surface-800'}`}>
                    {msg.role === 'user' ? <User size={12} className="text-accent-500" /> : <Sparkles size={12} className="text-accent-500" />}
                  </div>
                  <div className={`max-w-[75%] px-3 py-2 rounded-xl text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-accent-500 text-white'
                      : 'bg-surface-100 dark:bg-surface-800 text-surface-700 dark:text-surface-300 border border-surface-200 dark:border-surface-700'}`}>
                    {msg.content.split('\n').map((line, j) => <p key={j} className={j > 0 ? 'mt-1' : ''}>{line}</p>)}
                  </div>
                </motion.div>
              ))}
              {isTyping && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-2">
                  <div className="w-6 h-6 rounded-lg bg-surface-100 dark:bg-surface-800 flex items-center justify-center">
                    <Sparkles size={12} className="text-accent-500" />
                  </div>
                  <div className="bg-surface-100 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 px-4 py-2.5 rounded-xl flex gap-1">
                    {[0, 150, 300].map((d, i) => <span key={i} className="w-1.5 h-1.5 bg-accent-500 rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }} />)}
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-3 border-t border-surface-200 dark:border-surface-800">
              <div className="flex gap-2">
                <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKeyDown}
                  placeholder="Ask about health..." className="input text-xs py-2" disabled={isTyping} />
                <motion.button whileTap={{ scale: 0.9 }} onClick={sendMessage} disabled={!input.trim() || isTyping}
                  className="btn-primary px-3 py-2 rounded-xl">
                  {isTyping ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default HealthChatbot;
