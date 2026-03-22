import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Send, Loader2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const VoiceLogger = ({ onLogAdded }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const recognitionRef = useRef(null);

  useEffect(() => {
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.onresult = (event) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript(currentTranscript);
      };
      recognitionRef.current.onerror = (event) => {
        setIsListening(false);
        setStatusMsg('Error: ' + event.error);
      };
      recognitionRef.current.onend = () => setIsListening(false);
    } else {
      setStatusMsg('Speech recognition not supported.');
    }
  }, []);

  const toggleListen = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      setTranscript('');
      setStatusMsg('');
      try { recognitionRef.current?.start(); setIsListening(true); } catch (e) { console.error(e); }
    }
  };

  const processText = async () => {
    if (!transcript.trim()) return;
    setIsProcessing(true);
    setStatusMsg('Processing with AI...');
    try {
      const res = await axios.post('/api/interaction/voice', { text: transcript });
      setStatusMsg(`✓ Logged: ${res.data.type}`);
      setTranscript('');
      if (onLogAdded) onLogAdded(res.data);
      setTimeout(() => setStatusMsg(''), 3000);
    } catch (error) {
      setStatusMsg('Failed to process.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="card p-5">
      <h3 className="font-semibold text-surface-900 dark:text-white text-sm flex items-center gap-2 mb-4">
        <Sparkles size={16} className="text-accent-500" />
        Voice Logger
      </h3>

      <div className="space-y-3">
        <div className="relative">
          <textarea
            className="input resize-none text-sm"
            rows={2}
            placeholder="e.g., 'I ran 3km and had a salad'"
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            disabled={isListening || isProcessing}
          />
          <AnimatePresence>
            {isListening && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute right-3 bottom-3 flex gap-1"
              >
                {[0, 150, 300].map((delay, i) => (
                  <span key={i} className="w-1 h-3 bg-accent-500 rounded-full animate-bounce" style={{ animationDelay: `${delay}ms` }} />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-between">
          <span className={`text-xs font-medium ${statusMsg.includes('Error') || statusMsg.includes('Failed') ? 'text-danger-500' : 'text-success-500'}`}>
            {statusMsg}
          </span>
          <div className="flex gap-2">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={toggleListen}
              disabled={isProcessing}
              className={`p-2.5 rounded-xl transition-all duration-200 ${isListening
                ? 'bg-danger-500/10 text-danger-500 border border-danger-500/30'
                : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 border border-surface-200 dark:border-surface-700 hover:border-accent-500/30'}`}
            >
              {isListening ? <MicOff size={18} /> : <Mic size={18} />}
            </motion.button>
            <button
              onClick={processText}
              disabled={!transcript.trim() || isProcessing}
              className="btn-primary text-sm px-4 py-2"
            >
              {isProcessing ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />}
              <span className="ml-1.5">Log</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceLogger;
