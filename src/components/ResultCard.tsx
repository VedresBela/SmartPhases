import React, { ReactNode } from 'react';
import { Copy, Edit3, CheckCircle } from 'lucide-react';

interface ResultCardProps {
  content?: string | ReactNode;
  children?: ReactNode;
  onCopy?: () => void;
  onEdit?: () => void;
  onAccept?: () => void;
  className?: string;
}

export const ResultCard: React.FC<ResultCardProps> = ({
  content,
  children,
  onCopy,
  onEdit,
  onAccept,
  className = ''
}) => {
  return (
    <div className={`glass-card border border-border rounded-[32px] shadow-xl overflow-hidden flex flex-col ${className}`}>
      <div className="p-8 md:p-10 flex-1 overflow-y-auto whitespace-pre-wrap text-[15px] leading-relaxed font-medium text-foreground/90 custom-scrollbar">
        {children || content}
      </div>
      
      <div className="p-6 bg-[#0F2E48]/5 dark:bg-white/5 backdrop-blur-md border-t border-[#0F2E48]/5 dark:border-white/5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {onCopy && (
            <button 
              onClick={onCopy}
              className="p-3 bg-muted/10 border border-border hover:bg-primary/10 rounded-xl text-muted-foreground hover:text-primary transition-all active:scale-95"
              title="Másolás"
            >
              <Copy className="w-5 h-5" />
            </button>
          )}
          {onEdit && (
            <button 
              onClick={onEdit}
              className="p-3 bg-muted/10 border border-border hover:bg-primary/10 rounded-xl text-muted-foreground hover:text-primary transition-all active:scale-95"
              title="Szerkesztés"
            >
              <Edit3 className="w-5 h-5" />
            </button>
          )}
        </div>
        
        {onAccept && (
          <button 
            onClick={onAccept}
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-black uppercase tracking-widest text-[11px] px-8 py-3.5 rounded-xl shadow-lg shadow-primary/20 transition-all flex items-center gap-2 active:scale-95"
          >
            <CheckCircle className="w-4 h-4" />
            <span>Elfogadom</span>
          </button>
        )}
      </div>
    </div>
  );
};
