import React, { useState, useEffect, useRef } from "react";
import { ChevronRight, Lightbulb, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { getFieldInstruction } from "../constants/fieldInstructions";

export const InteractiveHelp: React.FC<{ fieldId: string; label: string; explicitHelp?: string }> = React.memo(({ fieldId, label, explicitHelp }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const helpText = explicitHelp || getFieldInstruction(fieldId, label);

  useEffect(() => {
    const parentContainer = containerRef.current?.parentElement;
    if (!parentContainer) return;

    const handleFocusIn = () => setIsOpen(true);
    
    // Radix Select prevents native focus on click (pointerdown), so we catch the pointerdown event
    // to detect interaction with dropdowns before the focus moves to a body portal.
    const handlePointerDown = () => setIsOpen(true);
    
    const handleFocusOut = (e: FocusEvent) => {
      // Ha a hívó egy legördülő beállítás (Radix UI, Select stb.), akkor is maradjon nyitva.
      // Ezt megtehetjük egy kis késleltetéssel is, hogy a state biztosan frissüljön a DOM-ban
      setTimeout(() => {
        const isDropdownOpen = !!parentContainer.querySelector('[aria-expanded="true"], [data-state="open"]');
        if (isDropdownOpen) return;

        // Ekkorra lehet, hogy a focus visszajött egy másik mezőre ezen belül
        if (!parentContainer.contains(document.activeElement)) {
          setIsOpen(false);
        }
      }, 50);
    };

    parentContainer.addEventListener("focusin", handleFocusIn, { capture: true });
    parentContainer.addEventListener("focusout", handleFocusOut, { capture: true });
    parentContainer.addEventListener("pointerdown", handlePointerDown, { capture: true });

    return () => {
      parentContainer.removeEventListener("focusin", handleFocusIn, { capture: true });
      parentContainer.removeEventListener("focusout", handleFocusOut, { capture: true });
      parentContainer.removeEventListener("pointerdown", handlePointerDown, { capture: true });
    };
  }, []);

  return (
    <div ref={containerRef} className="mt-1 mb-3">
      <button 
        onMouseDown={(e) => e.preventDefault()} // Prevent focus when clicking the toggle button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 text-[10px] uppercase font-extrabold tracking-widest transition-all duration-200 ${isOpen ? 'text-amber-500 font-black' : 'text-primary/60 hover:text-amber-500'}`}
        type="button"
      >
        {isOpen ? <Lightbulb className="w-3.5 h-3.5 animate-pulse" /> : <Sparkles className="w-3 h-3" />}
        <span>Tipp a kitöltéshez</span>
        <ChevronRight className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? "rotate-90" : ""}`} />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0, y: -2 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: -2 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div className="relative overflow-hidden bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-transparent border border-amber-500/20 rounded-xl p-3.5 mt-2 text-xs text-foreground/80 font-medium leading-relaxed shadow-sm">
              <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-amber-400 to-orange-500 rounded-l-xl"></div>
              <p className="pl-2.5 relative z-10">{helpText}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});


