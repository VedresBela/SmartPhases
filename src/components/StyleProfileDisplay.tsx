import React from 'react';
import { BrandKit } from '../types';
import { STYLE_PROFILES } from '../constants/styleQuestionnaire';
import { CheckCircle2, FileText, Layout, MessageSquare, Target, Zap, Quote } from 'lucide-react';
import { motion } from 'motion/react';

interface StyleProfileDisplayProps {
  brandKit: BrandKit;
}

export const StyleProfileDisplay: React.FC<StyleProfileDisplayProps> = ({ brandKit }) => {
  if (!brandKit.styleRatios) return null;

  const top7 = Object.entries(brandKit.styleRatios)
    .sort(([, a], [, b]) => (b as number) - (a as number))
    .slice(0, 7);

  return (
    <div className="space-y-12">
      {/* Executive Summary */}
      <section className="space-y-4">
        <div className="flex items-center gap-3 text-primary">
          <Zap className="w-6 h-6" />
          <h3 className="text-xl font-black uppercase tracking-tighter">Összefoglaló</h3>
        </div>
        <p className="text-lg leading-relaxed text-muted-foreground italic border-l-4 border-primary/20 pl-6">
          {brandKit.executiveSummary}
        </p>
      </section>

      {/* Style Ratios */}
      <section className="space-y-6">
        <div className="flex items-center gap-3 text-primary">
          <Layout className="w-6 h-6" />
          <h3 className="text-xl font-black uppercase tracking-tighter">Stílus Arányok</h3>
        </div>
        <div className="grid gap-4">
          {top7.map(([style, pct], idx) => (
            <div key={idx} className="space-y-2">
              <div className="flex justify-between text-sm font-bold uppercase tracking-widest">
                <span>{style}</span>
                <span>{pct}%</span>
              </div>
              <div className="h-2 bg-slider-track rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-slider-fill rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ delay: idx * 0.1, duration: 1 }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Combined Description */}
      <section className="space-y-4">
        <div className="flex items-center gap-3 text-primary">
          <MessageSquare className="w-6 h-6" />
          <h3 className="text-xl font-black uppercase tracking-tighter">Kombinált Stílusleírás</h3>
        </div>
        <div className="glass-card p-6 rounded-2xl border border-white/10 shadow-lg">
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{brandKit.combinedDescription}</p>
        </div>
      </section>

      {/* Guidelines Grid */}
      <div className="grid md:grid-cols-2 gap-8">
        <section className="space-y-4">
          <div className="flex items-center gap-3 text-primary">
            <FileText className="w-5 h-5" />
            <h3 className="text-lg font-black uppercase tracking-tighter">Szerkezeti Irányelvek</h3>
          </div>
          <div className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
            {brandKit.structuralGuidelines}
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-3 text-primary">
            <Target className="w-5 h-5" />
            <h3 className="text-lg font-black uppercase tracking-tighter">Nyelvi Irányelvek</h3>
          </div>
          <div className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
            {brandKit.linguisticGuidelines}
          </div>
        </section>
      </div>

      {/* Sample Text */}
      <section className="space-y-4">
        <div className="flex items-center gap-3 text-primary">
          <Quote className="w-6 h-6" />
          <h3 className="text-xl font-black uppercase tracking-tighter">Minta Szöveg</h3>
        </div>
        <div className="bg-primary/5 backdrop-blur-sm p-8 rounded-[32px] border-2 border-dashed border-primary/20 relative">
          <Quote className="absolute -top-4 -left-4 w-12 h-12 text-primary/10" />
          <p className="text-base leading-relaxed italic text-foreground">
            {brandKit.sampleText}
          </p>
        </div>
      </section>

      {/* Custom Instructions / DEV Note */}
      {brandKit.customInstructions && (
        <section className="space-y-4">
          <div className="flex items-center gap-3 text-primary">
            <MessageSquare className="w-6 h-6" />
            <h3 className="text-xl font-black uppercase tracking-tighter">AI Utasítások (DEV)</h3>
          </div>
          <div className="glass-card p-6 rounded-2xl border border-white/10 shadow-lg bg-primary/5">
            <p className="text-sm leading-relaxed whitespace-pre-wrap font-medium">
              {brandKit.customInstructions}
            </p>
          </div>
        </section>
      )}

      {/* Sample Prompts */}
      <section className="space-y-4">
        <div className="flex items-center gap-3 text-primary">
          <CheckCircle2 className="w-6 h-6" />
          <h3 className="text-xl font-black uppercase tracking-tighter">Minta Promptok</h3>
        </div>
        <div className="grid gap-4">
          {brandKit.samplePrompts?.map((prompt, idx) => (
            <div key={idx} className="p-4 bg-white/5 dark:bg-[#0F2E48]/20 backdrop-blur-xl rounded-xl border border-white/10 text-xs font-mono shadow-sm">
              {prompt}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
