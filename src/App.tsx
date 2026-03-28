import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  Languages, 
  Globe2, 
  MessageSquare, 
  Info, 
  ChevronRight, 
  Sparkles,
  Search,
  Menu,
  X,
  History,
  BookOpen
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { cn } from './lib/utils';
import { sendMessageStream } from './services/geminiService';
import { AFRICAN_LANGUAGES, APP_NAME } from './constants';

interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: Date;
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [selectedLanguage, setSelectedLanguage] = useState(AFRICAN_LANGUAGES[0]);
  const [searchQuery, setSearchQuery] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const history = messages.map(m => ({
      role: m.role,
      parts: [{ text: m.content }]
    }));

    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      content: '',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, assistantMessage]);

    try {
      const stream = sendMessageStream(input, history);
      let fullContent = '';
      
      for await (const chunk of stream) {
        fullContent += chunk;
        setMessages(prev => {
          const last = prev[prev.length - 1];
          if (last.role === 'model') {
            return [
              ...prev.slice(0, -1),
              { ...last, content: fullContent }
            ];
          }
          return prev;
        });
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev => [
        ...prev,
        {
          id: 'error',
          role: 'model',
          content: 'Sorry, I encountered an error. Please try again.',
          timestamp: new Date(),
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const filteredLanguages = AFRICAN_LANGUAGES.filter(lang => 
    lang.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lang.region.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-screen bg-[#F5F5F5] font-sans text-[#1A1A1A] overflow-hidden">
      {/* Sidebar */}
      <AnimatePresence mode="wait">
        {isSidebarOpen && (
          <motion.aside
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            className="w-80 bg-white border-r border-[#E5E5E5] flex flex-col z-20"
          >
            <div className="p-6 border-b border-[#E5E5E5] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#1A1A1A] rounded-xl flex items-center justify-center text-white">
                  <Globe2 size={24} />
                </div>
                <h1 className="text-xl font-semibold tracking-tight">{APP_NAME}</h1>
              </div>
              <button 
                onClick={() => setIsSidebarOpen(false)}
                className="p-2 hover:bg-[#F5F5F5] rounded-lg transition-colors lg:hidden"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-4 flex-1 overflow-y-auto space-y-6">
              <div className="space-y-2">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-[#9E9E9E] px-2">
                  Linguistic Regions
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9E9E9E]" size={16} />
                  <input 
                    type="text"
                    placeholder="Search languages..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-[#F5F5F5] border-none rounded-xl text-sm focus:ring-2 focus:ring-[#1A1A1A]/10 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1">
                {filteredLanguages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setSelectedLanguage(lang);
                      setInput(`Tell me about ${lang.name} and some common phrases.`);
                    }}
                    className={cn(
                      "w-full flex items-center justify-between p-3 rounded-xl text-sm transition-all group",
                      selectedLanguage.code === lang.code 
                        ? "bg-[#1A1A1A] text-white shadow-lg shadow-[#1A1A1A]/10" 
                        : "hover:bg-[#F5F5F5] text-[#4A4A4A]"
                    )}
                  >
                    <div className="flex flex-col items-start">
                      <span className="font-medium">{lang.name}</span>
                      <span className={cn(
                        "text-[10px] uppercase tracking-wide",
                        selectedLanguage.code === lang.code ? "text-white/60" : "text-[#9E9E9E]"
                      )}>
                        {lang.region}
                      </span>
                    </div>
                    <ChevronRight size={16} className={cn(
                      "transition-transform group-hover:translate-x-1",
                      selectedLanguage.code === lang.code ? "text-white/40" : "text-[#9E9E9E]"
                    )} />
                  </button>
                ))}
              </div>

              <div className="pt-4 border-t border-[#E5E5E5]">
                <div className="p-4 bg-[#F5F5F5] rounded-2xl space-y-3">
                  <div className="flex items-center gap-2 text-[#1A1A1A]">
                    <Sparkles size={16} />
                    <span className="text-xs font-semibold">AI Capabilities</span>
                  </div>
                  <p className="text-[11px] text-[#4A4A4A] leading-relaxed">
                    AfriLang AI supports over 200 African languages. Ask for translations, grammar rules, or cultural context.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-[#E5E5E5]">
              <div className="flex items-center gap-3 text-[#9E9E9E]">
                <Info size={16} />
                <span className="text-xs">v1.0.0 • African Heritage</span>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative">
        {/* Header */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-[#E5E5E5] flex items-center justify-between px-8 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            {!isSidebarOpen && (
              <button 
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 hover:bg-[#F5F5F5] rounded-lg transition-colors"
              >
                <Menu size={20} />
              </button>
            )}
            <div>
              <h2 className="text-lg font-semibold">{selectedLanguage.name} Assistant</h2>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                <span className="text-[10px] text-[#9E9E9E] uppercase tracking-widest font-bold">Expert Mode Active</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="flex items-center gap-2 px-4 py-2 bg-[#F5F5F5] hover:bg-[#E5E5E5] rounded-full text-xs font-medium transition-all">
              <BookOpen size={14} />
              <span>Dictionary</span>
            </button>
            <button className="p-2 hover:bg-[#F5F5F5] rounded-full transition-colors">
              <History size={20} className="text-[#9E9E9E]" />
            </button>
          </div>
        </header>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center max-w-2xl mx-auto text-center space-y-8">
              <div className="w-20 h-20 bg-white rounded-3xl shadow-xl flex items-center justify-center text-[#1A1A1A] mb-4">
                <Languages size={40} />
              </div>
              <div className="space-y-4">
                <h3 className="text-4xl font-light tracking-tight">
                  Mwaramutse! <span className="text-[#9E9E9E]">(Good morning)</span>
                </h3>
                <p className="text-[#4A4A4A] text-lg leading-relaxed">
                  I am your gateway to the linguistic richness of Africa. 
                  How can I help you explore the 200+ languages of the continent today?
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                {[
                  { icon: <MessageSquare size={18} />, text: "How do I say 'Welcome' in Kinyarwanda?", prompt: "How do I say 'Welcome' in Kinyarwanda?" },
                  { icon: <Globe2 size={18} />, text: "Translate 'Peace be with you' to Swahili", prompt: "Translate 'Peace be with you' to Swahili" },
                  { icon: <Sparkles size={18} />, text: "Tell me a Yoruba proverb about wisdom", prompt: "Tell me a Yoruba proverb about wisdom" },
                  { icon: <BookOpen size={18} />, text: "What are the origins of the Zulu language?", prompt: "What are the origins of the Zulu language?" },
                ].map((item, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setInput(item.prompt);
                      handleSend();
                    }}
                    className="flex items-center gap-4 p-4 bg-white border border-[#E5E5E5] rounded-2xl hover:border-[#1A1A1A] hover:shadow-lg transition-all text-left group"
                  >
                    <div className="p-2 bg-[#F5F5F5] rounded-lg group-hover:bg-[#1A1A1A] group-hover:text-white transition-colors">
                      {item.icon}
                    </div>
                    <span className="text-sm font-medium text-[#4A4A4A]">{item.text}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto space-y-8">
              {messages.map((message) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={message.id}
                  className={cn(
                    "flex gap-6",
                    message.role === 'user' ? "flex-row-reverse" : "flex-row"
                  )}
                >
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center shadow-sm",
                    message.role === 'user' ? "bg-[#1A1A1A] text-white" : "bg-white border border-[#E5E5E5] text-[#1A1A1A]"
                  )}>
                    {message.role === 'user' ? <MessageSquare size={20} /> : <Globe2 size={20} />}
                  </div>
                  <div className={cn(
                    "flex flex-col space-y-2 max-w-[80%]",
                    message.role === 'user' ? "items-end" : "items-start"
                  )}>
                    <div className={cn(
                      "p-6 rounded-3xl text-sm leading-relaxed shadow-sm",
                      message.role === 'user' 
                        ? "bg-[#1A1A1A] text-white rounded-tr-none" 
                        : "bg-white border border-[#E5E5E5] text-[#1A1A1A] rounded-tl-none"
                    )}>
                      <div className={cn(
                        "prose prose-sm max-w-none",
                        message.role === 'user' ? "prose-invert" : "prose-neutral"
                      )}>
                        <ReactMarkdown>{message.content}</ReactMarkdown>
                      </div>
                    </div>
                    <span className="text-[10px] text-[#9E9E9E] uppercase tracking-widest font-bold px-2">
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </motion.div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-8 bg-gradient-to-t from-[#F5F5F5] via-[#F5F5F5] to-transparent">
          <div className="max-w-4xl mx-auto relative">
            <div className="absolute -top-12 left-0 right-0 flex justify-center pointer-events-none">
              <AnimatePresence>
                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="bg-white px-4 py-2 rounded-full shadow-lg border border-[#E5E5E5] flex items-center gap-3"
                  >
                    <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 bg-[#1A1A1A] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-1.5 h-1.5 bg-[#1A1A1A] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-1.5 h-1.5 bg-[#1A1A1A] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#9E9E9E]">AI is thinking</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <form 
              onSubmit={handleSend}
              className="bg-white border border-[#E5E5E5] rounded-[32px] p-2 shadow-2xl shadow-[#1A1A1A]/5 flex items-end gap-2 focus-within:border-[#1A1A1A] transition-all"
            >
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={`Ask anything in ${selectedLanguage.name}...`}
                className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-4 px-6 resize-none max-h-40"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className={cn(
                  "p-4 rounded-full transition-all flex-shrink-0",
                  input.trim() && !isLoading 
                    ? "bg-[#1A1A1A] text-white hover:scale-105 active:scale-95" 
                    : "bg-[#F5F5F5] text-[#9E9E9E]"
                )}
              >
                <Send size={20} />
              </button>
            </form>
            <p className="text-center mt-4 text-[10px] text-[#9E9E9E] uppercase tracking-widest font-bold">
              Powered by Gemini 3.1 Pro • Supporting 200+ African Dialects
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
