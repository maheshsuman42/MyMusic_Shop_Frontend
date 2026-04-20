import React from 'react';
import { History, X, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface SearchSuggestionsProps {
  history: string[];
  onSelect: (query: string) => void;
  onRemove: (query: string) => void;
  isVisible: boolean;
  className?: string;
}

export function SearchSuggestions({ 
  history, 
  onSelect, 
  onRemove, 
  isVisible,
  className 
}: SearchSuggestionsProps) {
  if (!isVisible || history.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      className={cn(
        "absolute top-full left-0 right-0 mt-2 bg-card border border-white/10 rounded-2xl shadow-2xl z-[100] overflow-hidden",
        className
      )}
    >
      <div className="p-3 border-b border-white/5 flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
          <History size={12} /> Recent Searches
        </span>
      </div>
      <div className="py-2">
        {history.map((query, idx) => (
          <div 
            key={idx}
            className="group flex items-center justify-between px-4 py-2.5 hover:bg-muted/50 cursor-pointer transition-colors"
          >
            <div 
              className="flex items-center gap-3 flex-grow"
              onClick={() => onSelect(query)}
            >
              <Search size={14} className="text-muted-foreground group-hover:text-primary transition-colors" />
              <span className="text-sm font-medium">{query}</span>
            </div>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onRemove(query);
              }}
              className="p-1 hover:bg-muted rounded-full opacity-0 group-hover:opacity-100 transition-all text-muted-foreground hover:text-red-400"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
