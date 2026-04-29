import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useDroppable } from '@dnd-kit/core';

interface DroppableDayProps {
  key?: React.Key;
  day: Date | null;
  isToday: boolean;
  children: React.ReactNode;
}

function DroppableDay({ day, isToday, children }: DroppableDayProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: day ? day.toISOString() : 'empty-day',
    disabled: !day
  });

  return (
    <div 
      ref={setNodeRef}
      className={`min-h-[100px] p-2 transition-all ${!day ? 'bg-muted/5 opacity-50' : 'bg-white/10 dark:bg-[#0F2E48]/10'} ${isOver && day ? 'ring-2 ring-primary bg-primary/10 z-10' : ''}`}
    >
      {day && (
        <>
          <div className="flex justify-between items-center mb-3">
            <span className={`text-sm font-black transition-all ${isToday ? 'bg-primary text-primary-foreground w-8 h-8 flex items-center justify-center rounded-xl shadow-lg ring-4 ring-primary/20 scale-110' : 'text-muted-foreground/60'}`}>
              {day.getDate()}
            </span>
          </div>
          <div className="space-y-2 relative min-h-[50px]">
            {children}
          </div>
        </>
      )}
    </div>
  );
}

interface CalendarCardProps {
  currentMonth: Date;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onToday: () => void;
  calendarDays: (Date | null)[];
  renderDayContent: (day: Date) => React.ReactNode;
  className?: string;
}

export const CalendarCard: React.FC<CalendarCardProps> = ({
  currentMonth,
  onPrevMonth,
  onNextMonth,
  onToday,
  calendarDays,
  renderDayContent,
  className = ''
}) => {
  return (
    <div className={`flex flex-col lg:flex-row gap-0 bg-white dark:bg-[#0F2E48]/40 border border-white/10 rounded-[48px] shadow-2xl overflow-hidden min-h-[700px] lg:h-[calc(100vh-280px)] ${className}`}>
      {/* Editorial Sidebar - Vertical Month Label */}
      <div className="lg:w-32 bg-primary flex flex-col items-center justify-between py-12 relative overflow-hidden group">
         <div className="absolute inset-0 opacity-20 pointer-events-none transition-transform duration-700 group-hover:scale-110">
            <div 
              className="absolute inset-0"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Cpath d='M 10 10 L 90 90 M 90 10 L 10 90' stroke='white' fill='none' stroke-width='0.5'/%3E%3C/svg%3E")`,
                backgroundSize: '20px 20px'
              }}
            />
         </div>

         <button 
           onClick={onToday}
           className="w-12 h-12 rounded-full border border-white/30 flex items-center justify-center text-white hover:bg-white hover:text-primary transition-all active:scale-95 z-10"
           title="Vissza a mához"
         >
           <div className="text-[10px] font-black uppercase tracking-tighter">Day</div>
         </button>

         <div className="vertical-rl transform rotate-180 flex items-center justify-center p-4 z-10 flex-1">
            <h2 className="text-4xl lg:text-5xl font-black text-white uppercase tracking-tighter leading-none whitespace-nowrap">
               {currentMonth.toLocaleDateString('hu-HU', { month: 'long' })}
            </h2>
            <div className="h-16 w-[2px] bg-white/30 my-6 mx-auto rounded-full shrink-0" />
            <span className="text-white/60 font-serif italic text-xl lg:text-2xl">
               {currentMonth.getFullYear()}
            </span>
         </div>

         <div className="flex flex-col gap-4 z-10">
            <button 
              onClick={onPrevMonth}
              className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white hover:text-primary transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button 
              onClick={onNextMonth}
              className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white hover:text-primary transition-all"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
         </div>
      </div>

      {/* Calendar Grid */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="grid grid-cols-7 border-b border-white/5 shrink-0 bg-white/5 backdrop-blur-md z-20 sticky top-0">
          {['Hé', 'Ke', 'Sze', 'Csü', 'Pé', 'Szo', 'Va'].map(day => (
            <div key={day} className="p-3 text-center text-[10px] font-black text-muted-foreground/40 uppercase tracking-[0.3em] border-r border-white/5 last:border-r-0">
              {day}
            </div>
          ))}
        </div>
        
        <div className="flex-1 overflow-y-auto custom-scrollbar bg-white/5">
          <div className="grid grid-cols-7 gap-px">
            {calendarDays.map((day, i) => {
              const isToday = !!(day && day.toDateString() === new Date().toDateString());
              
              return (
                <div key={i} className={`relative min-h-[140px] p-3 transition-all border-r border-b border-white/5 overflow-hidden group/day ${!day ? 'bg-[#0F2E48]/5 opacity-40' : 'bg-transparent hover:bg-white/5 transition-colors'}`}>
                  {day && (
                    <>
                      <DroppableDay day={day} isToday={isToday} key={i}>
                        {/* Oversized Background Number - Recipe 9 style */}
                        <span 
                          className={`absolute top-0 right-2 font-serif text-[80px] font-black leading-none pointer-events-none transition-all duration-700
                          ${isToday ? 'text-primary/20 scale-110 -translate-y-2' : 'text-neutral-500/5 group-hover/day:text-primary/10 group-hover/day:scale-105'}`}
                        >
                          {day.getDate()}
                        </span>
                        
                        <div className="relative z-10 space-y-1 mt-1">
                          {renderDayContent(day)}
                        </div>
                      </DroppableDay>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .vertical-rl {
          writing-mode: vertical-rl;
          text-orientation: mixed;
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}} />
    </div>
  );
};
