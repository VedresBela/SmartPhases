import React from 'react';

interface PricingCardProps {
  title: string;
  subtitle?: string;
  price: string;
  period?: string;
  credits?: string;
  isSelected?: boolean;
  onClick?: () => void;
  className?: string;
}

export const PricingCard: React.FC<PricingCardProps> = ({
  title,
  subtitle,
  price,
  period,
  credits,
  isSelected,
  onClick,
  className = ''
}) => {
  return (
    <button 
      onClick={onClick}
      className={`glass-card flex flex-col p-6 rounded-[28px] border text-left transition-all duration-500 w-full relative overflow-hidden group ${
        isSelected 
          ? 'ring-2 ring-primary/40 shadow-xl !bg-primary/[0.03]' 
          : ''
      } ${className}`}
    >
      {/* Decorative background glow for selected/hover */}
      <div 
        className={`absolute -top-12 -right-12 w-32 h-32 bg-primary/10 blur-[64px] rounded-full transition-opacity duration-500 ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
      />

      <div className="flex justify-between items-start w-full mb-4 relative z-10">
        <div>
          <h3 className="text-base font-black text-foreground tracking-tight uppercase tracking-widest text-[11px] opacity-70 mb-1">{title}</h3>
          <p className="text-3xl font-black text-foreground tracking-tighter">{price}</p>
          {period && <span className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.2em]">{period}</span>}
        </div>
        {credits && (
          <div className="bg-primary/10 text-primary px-3 py-1.5 rounded-xl border border-primary/20 backdrop-blur-sm">
            <span className="text-[10px] font-black uppercase tracking-wider whitespace-nowrap">
              {credits} Kredit
            </span>
          </div>
        )}
      </div>

      <div className="mt-auto pt-4 border-t border-[#0F2E48]/5 dark:border-white/5 relative z-10">
        {subtitle && <p className="text-sm text-muted-foreground font-medium italic opacity-80">{subtitle}</p>}
      </div>
      
      {isSelected && (
        <div className="absolute top-2 right-2 w-4 h-4 bg-primary rounded-full border-4 border-background" />
      )}
    </button>
  );
};
