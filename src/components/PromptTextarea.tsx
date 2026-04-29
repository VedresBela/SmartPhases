import React, { useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';

interface PromptTextareaProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  className?: string;
  onGenerate?: () => Promise<void>;
  isGenerating?: boolean;
  generateLabel?: string;
}

export const PromptTextarea: React.FC<PromptTextareaProps> = ({
  value,
  onChange,
  placeholder,
  rows = 3,
  className = '',
  onGenerate,
  isGenerating,
  generateLabel = "AI Generálás"
}) => {
  return (
    <div className="relative group">
      <textarea 
        placeholder={placeholder}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full bg-muted/50 border border-border rounded-2xl px-6 py-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all resize-none font-medium shadow-sm text-foreground placeholder:text-muted-foreground/50 ${className}`}
      />
      {onGenerate && (
        <button
          onClick={onGenerate}
          disabled={isGenerating}
          className="absolute bottom-3 right-3 p-2 bg-primary/10 text-primary hover:bg-primary/20 rounded-xl transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2 text-xs font-bold"
          title={generateLabel}
        >
          {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          <span className="hidden sm:inline">{generateLabel}</span>
        </button>
      )}
    </div>
  );
};
