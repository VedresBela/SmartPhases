import React, { ReactNode } from 'react';
import { PenTool } from 'lucide-react';

interface GeneratorPanelProps {
  title?: string;
  icon?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export const GeneratorPanel: React.FC<GeneratorPanelProps> = ({
  title = 'Tervezés',
  icon = <PenTool className="text-primary w-5 h-5" />,
  children,
  footer,
  className = ''
}) => {
  return (
    <div className={`glass-card rounded-[40px] flex flex-col xl:sticky xl:top-4 h-fit transition-all duration-500 shadow-2xl relative overflow-hidden ${className}`}>
      {/* Noise overlay */}
      <div 
        className="absolute inset-0 pointer-events-none z-0 opacity-[0.03] dark:opacity-[0.05] mix-blend-multiply dark:mix-blend-soft-light"
        style={{
          backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E\")"
        }}
      />

      <div className="p-6 border-b border-[#0F2E48]/5 dark:border-white/5 relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary shadow-inner">
              {icon}
            </div>
            <h2 className="text-xl font-black text-foreground tracking-tight">{title}</h2>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col relative z-10">
        {children}
      </div>

      {footer && (
        <div className="p-8 border-t border-[#0F2E48]/5 dark:border-white/5 relative z-10">
          {footer}
        </div>
      )}
    </div>
  );
};
