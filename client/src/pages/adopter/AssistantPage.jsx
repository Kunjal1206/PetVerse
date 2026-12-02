import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { queryAiAssistant } from '../../services/aiService';
import Button from '../../components/common/Button';
import FormattedAssistantText from '../../components/ai/FormattedAssistantText';
import { useMode } from '../../context/ModeContext';
import { Bot, User, Send, AlertCircle, RefreshCw, RotateCcw } from 'lucide-react';

const INITIAL_MESSAGE = {
  id: 'welcome',
  sender: 'assistant',
  text:
    'Hello! 🐾 I am your **PetVerse AI Assistant**.\nAsk about available rescue pets, core vaccinations in India, toxic food safety, rescue transitions (3-3-3 rule), or booking vets & homestays by card.',
  actions: [
    { label: 'Browse Rescue Pets', path: '/adopt' },
    { label: 'Book Nearby Vet', path: '/nearby' }
  ]
};

const AssistantPage = () => {
  const location = useLocation();
  const { mode } = useMode();

  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const suggestedPrompts = [
    'What human foods are toxic to dogs and cats?',
    'How do I introduce a newly adopted rescue dog to my home?',
    'What core vaccinations are required in India for puppies?',
    'Tips to calm a cat during Diwali or thunder storms',
    'Show dogs available in Delhi'
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleResetChat = () => {
    if (loading) return;
    setMessages([INITIAL_MESSAGE]);
    setInputText('');
  };

  const handleSendMessage = async (customText) => {
    const text = (customText || inputText).trim();
    if (!text || loading) return;

    const userMsg = {
      id: Date.now().toString(),
      sender: 'user',
      text
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      const history = messages.map((m) => ({ sender: m.sender, text: m.text }));
      const res = await queryAiAssistant(text, history, {
        pathname: location.pathname,
        mode: mode || 'neutral'
      });
      const assistantMsg = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: res.text || 'I am here to support you with pet care information!',
        actions: Array.isArray(res.actions) ? res.actions : []
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error('AI chat error:', err);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'assistant',
          text: 'I could not reach the assistant server right now. Use the links below to explore PetVerse directly.',
          actions: [
            { label: 'Explore Services', path: '/services' },
            { label: 'Nearby Vets', path: '/nearby' }
          ]
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-cream-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-charcoal-900">
              PetVerse AI Assistant
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
              Consistent Guidance
            </span>
          </div>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-0.5">
            Live catalog help, Indian vaccination schedules, nutrition safety, and booking assistance.
          </p>
        </div>

        {messages.length > 1 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            icon={RotateCcw}
            onClick={handleResetChat}
          >
            New Chat
          </Button>
        )}
      </div>

      {/* Main Chat Container */}
      <div className="bg-white rounded-3xl border border-cream-300 shadow-premium flex flex-col h-[600px] overflow-hidden">
        {/* Disclaimer Header */}
        <div className="p-3 bg-amber-50 border-b border-amber-200/70 flex items-center gap-2 text-xs text-amber-900">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            <strong>Medical Disclaimer:</strong> PetVerse Assistant provides general educational guidance and does not replace veterinary diagnosis.
          </span>
        </div>

        {/* Message Stream */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-cream-50/40">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex items-start gap-3 ${
                m.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-xs ${
                  m.sender === 'user'
                    ? 'bg-amber-500 text-charcoal-950'
                    : 'bg-forest text-white'
                }`}
              >
                {m.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`max-w-[80%] rounded-3xl p-4 text-xs sm:text-sm leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-forest text-white rounded-tr-xs'
                    : 'bg-white border border-cream-300 text-charcoal-800 rounded-tl-xs shadow-xs'
                }`}
              >
                {m.sender === 'assistant' ? (
                  <FormattedAssistantText text={m.text} actions={m.actions} />
                ) : (
                  <p className="whitespace-pre-line">{m.text}</p>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-charcoal-500 pl-3">
              <RefreshCw className="w-4 h-4 animate-spin text-forest" />
              <span>PetVerse Assistant is compiling guidance...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Quick Prompts */}
        <div className="p-3 bg-white border-t border-cream-200 flex gap-2 overflow-x-auto scrollbar-hide">
          {suggestedPrompts.map((prompt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSendMessage(prompt)}
              className="text-xs whitespace-nowrap bg-cream-100 hover:bg-amber-100 text-charcoal-800 font-medium px-3 py-1.5 rounded-full border border-cream-300 transition-colors shrink-0 cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="p-4 bg-white border-t border-cream-200 flex items-center gap-3"
        >
          <input
            type="text"
            placeholder="Type your pet care or PetVerse question here..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 bg-cream-50 border border-cream-300 rounded-2xl px-4 py-3 text-xs sm:text-sm text-charcoal-900 placeholder:text-charcoal-400 focus:outline-none focus:border-forest"
          />
          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={!inputText.trim() || loading}
            icon={Send}
          >
            Send
          </Button>
        </form>
      </div>
    </div>
  );
};

export default AssistantPage;
