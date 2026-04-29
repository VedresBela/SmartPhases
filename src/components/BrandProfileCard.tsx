import React from 'react';
import { BookOpen, Check, Eye, Edit3, Trash2 } from 'lucide-react';

interface BrandProfileCardProps {
  id: string;
  name: string;
  color?: string;
  tone?: string;
  address?: string;
  isActive: boolean;
  hasStyleRatios: boolean;
  onClick: () => void;
  onView: (e: React.MouseEvent) => void;
  onEdit: (e: React.MouseEvent) => void;
  onDelete: (e: React.MouseEvent) => void;
  className?: string;
}

export const BrandProfileCard: React.FC<BrandProfileCardProps> = ({
  id,
  name,
  color,
  tone,
  address,
  isActive,
  hasStyleRatios,
  onClick,
  onView,
  onEdit,
  onDelete,
  className = ''
}) => {
  return (
    <div 
      onClick={onClick}
      className={`glass-card rounded-[32px] p-8 shadow-md transition-all cursor-pointer group relative overflow-hidden flex flex-col ${
        isActive 
          ? 'ring-2 ring-primary shadow-lg shadow-primary/20 bg-primary/[0.03]' 
          : 'hover:shadow-lg hover:shadow-primary/5'
      } ${className}`}
    >
      {/* Decorative background glow linked to color if active */}
      <div 
        className={`absolute -top-12 -right-12 w-32 h-32 blur-[64px] rounded-full transition-opacity ${isActive ? 'opacity-20' : 'opacity-0 group-hover:opacity-10'}`}
        style={{ backgroundColor: color || 'var(--primary)' }}
      />

      <div className="absolute top-6 right-6 flex gap-2 opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0 z-10">
        {hasStyleRatios && (
          <button 
            onClick={onView}
            className="p-2.5 bg-muted/20 backdrop-blur-sm border border-border rounded-xl hover:bg-primary/10 text-foreground transition-all"
            title="Megtekintés"
          >
            <Eye className="w-4 h-4" />
          </button>
        )}
        <button 
          onClick={onEdit}
          className="p-2.5 bg-muted/20 backdrop-blur-sm border border-border rounded-xl hover:bg-primary/10 text-foreground transition-all"
          title="Szerkesztés"
        >
          <Edit3 className="w-4 h-4" />
        </button>
        <button 
          onClick={onDelete}
          className="p-2.5 bg-muted/20 backdrop-blur-sm border border-red-500/20 rounded-xl hover:bg-red-500/10 text-red-500 transition-all"
          title="Törlés"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 transition-transform shadow-inner shrink-0 group-hover:scale-110 duration-500">
        <BookOpen className="w-7 h-7 text-primary" />
      </div>

      {isActive && (
        <div className="absolute top-6 right-6 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg animate-in zoom-in duration-300 group-hover:opacity-0 transition-opacity">
          <Check className="w-5 h-5" />
        </div>
      )}
      
      <div className="flex flex-wrap items-center gap-2 mb-4">
        {tone && (
          <span className="inline-block px-3 py-1.5 bg-black/5 dark:bg-white/5 text-muted-foreground text-[10px] font-black uppercase tracking-widest rounded-xl backdrop-blur-sm border border-black/5 dark:border-white/5">
            {tone}
          </span>
        )}
        {address && (
          <span className="inline-block px-3 py-1.5 bg-black/5 dark:bg-white/5 text-muted-foreground text-[10px] font-black uppercase tracking-widest rounded-xl backdrop-blur-sm border border-black/5 dark:border-white/5">
            {address}
          </span>
        )}
        {isActive && (
          <span 
            className="inline-block px-3 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-xl backdrop-blur-sm border border-current/10"
            style={{ backgroundColor: `color-mix(in srgb, ${color || '#3b82f6'} 10%, transparent)`, color: color || '#3b82f6' }}
          >
            Aktív
          </span>
        )}
      </div>
      
      <h3 className="text-xl font-black text-foreground mb-1 leading-tight tracking-tight group-hover:text-primary transition-colors">
        {name}
      </h3>
      <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground opacity-60">
        Profil ID: {id.substring(0, 8)}
      </span>
    </div>
  );
};
