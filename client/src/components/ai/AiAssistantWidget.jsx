import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Sparkles, X, Send, Bot, User, AlertCircle, RefreshCw, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { queryAiAssistant } from '../../services/aiService';
import { useMode } from '../../context/ModeContext';
import FormattedAssistantText from './FormattedAssistantText';

const INITIAL_MESSAGE = {
  id: 'welcome',
  sender: 'assistant',
  text:
    'Hi there! 🐾 I am your **PetVerse Assistant**.\nAsk about available pets by city, vaccination schedules, toxic foods, training, or booking a vet or homestay by card.',
  actions: [
    { label: 'Browse Pets', path: '/adopt' },
    { label: 'Book Vet', path: '/nearby' }
  ]
};

const AiAssistantWidget = () => {
  const location = useLocation();
  const { mode } = useMode();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const suggestedPrompts = [
    'Show dogs in Delhi',
    'What human foods are toxic?',
    'Puppy vaccination schedule',
    'How do I book a vet by card?'
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleResetChat = () => {
    if (loading) return;
    setMessages([INITIAL_MESSAGE]);
    setInputText('');
  };

  const handleSendMessage = async (textToSend) => {
    const message = (textToSend || inputText).trim();
    if (!message || loading) return;

    const userMsg = {
      id: Date.now().toString(),
      sender: 'user',
      text: message
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInputText('');
    setLoading(true);

    try {
      const history = messages.map((m) => ({
        sender: m.sender,
        text: m.text
      }));

      const res = await queryAiAssistant(message, history, {
        pathname: location.pathname,
        mode: mode || 'neutral'
      });

      const assistantMsg = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: res.text || 'I am here to help you with pet care questions!',
        actions: Array.isArray(res.actions) ? res.actions : []
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error('AI query error:', err);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'assistant',
          text: 'I could not reach the assistant server right now. You can browse pets directly or book a 24/7 vet clinic using the links below.',
          actions: [
            { label: 'Browse Pets', path: '/adopt' },
            { label: 'Nearby Vets', path: '/nearby' }
          ]
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Trigger Bubble */}
      {!isOpen && (
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2.5 px-4 py-3 bg-forest hover:bg-forest-hover text-white rounded-full shadow-2xl border-2 border-amber-400 transition-all group cursor-pointer"
          aria-label="Open AI Pet Assistant"
        >
          <div className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-amber-300" />
          </div>
          <div className="text-left hidden sm:block">
            <p className="text-xs font-bold leading-tight">AI Pet Assistant</p>
            <p className="text-[10px] text-cream-200/90">Fast, guided pet help</p>
          </div>
        </motion.button>
      )}

      {/* Expandable Chat Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 18 }}
            transition={{ type: 'spring', duration: 0.25 }}
            className="w-[90vw] sm:w-96 h-[550px] bg-white rounded-2xl shadow-2xl border border-cream-300 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 bg-forest text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-sm leading-tight">
                    PetVerse Assistant
                  </h3>
                  <p className="text-[10px] text-cream-200 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    Consistent Guidance & Catalog Help
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {messages.length > 1 && (
                  <button
                    type="button"
                    onClick={handleResetChat}
                    title="Reset conversation"
                    aria-label="Reset conversation"
                    className="p-1.5 rounded-xl hover:bg-white/10 text-white/80 hover:text-white transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close AI Pet Assistant"
                  className="p-1.5 rounded-xl hover:bg-white/10 text-white/80 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Disclaimer Bar */}
            <div className="px-3 py-1.5 bg-amber-50 border-b border-amber-200/60 flex items-center gap-1.5 text-[10px] text-amber-900">
              <AlertCircle className="w-3 h-3 text-amber-600 shrink-0" />
              <span>General care guidance only. Consult a vet for medical emergencies.</span>
            </div>

            {/* Messages Area */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-cream-50/60 text-xs">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex items-start gap-2 ${
                    m.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                      m.sender === 'user'
                        ? 'bg-amber-500 text-charcoal-950'
                        : 'bg-forest text-white'
                    }`}
                  >
                    {m.sender === 'user' ? <User className="w-3 h-3" /> : <Bot className="w-3 h-3" />}
                  </div>

                  <div
                    className={`max-w-[82%] rounded-2xl p-3 ${
                      m.sender === 'user'
                        ? 'bg-forest text-white rounded-tr-xs'
                        : 'bg-white border border-cream-300 text-charcoal-800 rounded-tl-xs shadow-xs'
                    }`}
                  >
                    {m.sender === 'assistant' ? (
                      <FormattedAssistantText
                        text={m.text}
                        actions={m.actions}
                        onNavigateAction={() => setIsOpen(false)}
                      />
                    ) : (
                      <p className="whitespace-pre-line leading-relaxed">{m.text}</p>
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 text-charcoal-500 text-xs pl-2">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-forest" />
                  <span>Preparing answer...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Suggested Prompt Chips */}
            {messages.length < 3 && (
              <div className="px-3 py-2 bg-white border-t border-cream-200 flex gap-1.5 overflow-x-auto scrollbar-hide">
                {suggestedPrompts.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSendMessage(p)}
                    className="whitespace-nowrap text-[11px] font-medium bg-cream-100 hover:bg-amber-100 text-charcoal-800 border border-cream-300 rounded-full px-2.5 py-1 transition-colors cursor-pointer"
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="p-3 bg-white border-t border-cream-200 flex items-center gap-2"
            >
              <input
                type="text"
                placeholder="Ask a pet care or booking question..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="flex-1 bg-cream-50 border border-cream-300 rounded-xl px-3.5 py-2 text-xs text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none focus:border-forest"
              />
              <button
                type="submit"
                disabled={!inputText.trim() || loading}
                aria-label="Send message"
                className="p-2 rounded-xl bg-forest hover:bg-forest-hover disabled:opacity-50 text-white shadow-xs transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AiAssistantWidget;
