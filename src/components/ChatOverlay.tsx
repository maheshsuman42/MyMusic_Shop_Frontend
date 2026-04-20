import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send, Music, User, Bot, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { api } from '../services/api';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

export default function ChatOverlay({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', text: 'Hi! I am the MY MUSIC SHOP assistant. How can I help you find your perfect instrument today?', sender: 'bot', timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), text: input, sender: 'user', timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      // Create a support ticket for all chat messages to ensure tracking
      await api.createSupportTicket({
        name: 'Live Chat User',
        email: 'chat@mymusicshop.app',
        subject: 'Live Chat Inquiry',
        message: input
      });

      // Simulated "AI" response for immediate feedback
      setTimeout(() => {
        const botMsg: Message = { 
          id: (Date.now() + 1).toString(), 
          text: "Thanks for reaching out! I've noted your request. One of our master luthiers will review this and get back to you if detailed assistance is needed. Is there anything else about our guitars or pianos I can help with?", 
          sender: 'bot', 
          timestamp: new Date() 
        };
        setMessages(prev => [...prev, botMsg]);
        setIsTyping(false);
      }, 1500);

    } catch (err) {
      setIsTyping(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          className="fixed bottom-24 right-4 md:right-8 z-[100] w-[calc(100vw-32px)] md:w-96 h-[500px] bg-card glass border border-white/10 rounded-[2rem] shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="p-6 border-b border-white/5 bg-primary/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-black">
                <Music size={20} />
              </div>
              <div>
                <h3 className="font-bold text-sm">Shop Support</h3>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  <span className="text-[10px] uppercase font-bold text-muted-foreground">Expert Online</span>
                </div>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-muted rounded-xl transition-colors">
              <X size={20} />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-grow p-6 overflow-y-auto space-y-4 no-scrollbar">
            {messages.map((m) => (
              <div key={m.id} className={cn("flex gap-3", m.sender === 'user' ? "flex-row-reverse" : "")}>
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                  m.sender === 'user' ? "bg-muted text-foreground" : "bg-primary/20 text-primary"
                )}>
                  {m.sender === 'user' ? <User size={14} /> : <Bot size={14} />}
                </div>
                <div className={cn(
                  "p-4 rounded-2xl text-sm max-w-[80%]",
                  m.sender === 'user' ? "bg-primary text-black font-medium rounded-tr-none" : "bg-muted/50 text-foreground rounded-tl-none border border-white/5"
                )}>
                  {m.text}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center">
                  <Bot size={14} />
                </div>
                <div className="bg-muted/50 p-4 rounded-2xl rounded-tl-none border border-white/5">
                  <Loader2 size={16} className="animate-spin text-primary" />
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="p-4 border-t border-white/5 bg-muted/20">
            <div className="relative">
              <input 
                type="text" 
                placeholder="Ask us anything..."
                className="w-full bg-card border border-white/10 rounded-xl py-3 pl-4 pr-12 outline-none focus:border-primary transition-all text-sm"
                value={input}
                onChange={e => setInput(e.target.value)}
              />
              <button 
                type="submit"
                disabled={!input.trim()}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-primary text-black rounded-lg flex items-center justify-center disabled:opacity-50 hover:scale-105 active:scale-95 transition-all"
              >
                <Send size={14} />
              </button>
            </div>
            <p className="text-[9px] text-center text-muted-foreground mt-3 uppercase font-bold tracking-widest">Typical response time: &lt; 5 mins</p>
          </form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
