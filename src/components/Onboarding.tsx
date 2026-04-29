import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ChevronRight, Sparkles, Wand2, Target } from 'lucide-react';

interface OnboardingStep {
  title: string;
  description: string;
  icon: React.ReactNode;
}

const steps: OnboardingStep[] = [
  {
    title: "Üdvözöl a SmartPhases!",
    description: "Segítünk, hogy a közösségi média tartalomgyártásod gyerekjáték legyen. Nézzük meg a főbb funkciókat!",
    icon: <Sparkles className="w-12 h-12 text-primary" />
  },
  {
    title: "Brand profil beállítása",
    description: "Először hozz létre egy brand profilt (Brand Kit), hogy az AI ismerje a márkád hangnemét és stílusát.",
    icon: <Target className="w-12 h-12 text-primary" />
  },
  {
    title: "Tartalomgenerálás",
    description: "Válaszd ki a platformot, add meg a témát, és az AI elkészíti a posztot, képpel együtt.",
    icon: <Wand2 className="w-12 h-12 text-primary" />
  }
];

export const Onboarding = ({ onComplete }: { onComplete: () => void }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-card w-full max-w-lg rounded-lg shadow-sm border border-border p-8 relative"
      >
        <button onClick={onComplete} className="absolute top-6 right-6 p-2 hover:bg-muted rounded-lg">
          <X className="w-6 h-6" />
        </button>

        <div className="flex flex-col items-center text-center space-y-6">
          {steps[currentStep].icon}
          <h2 className="text-3xl font-black">{steps[currentStep].title}</h2>
          <p className="text-muted-foreground text-lg">{steps[currentStep].description}</p>
          
          <div className="flex gap-2">
            {steps.map((_, i) => (
              <div key={i} className={`w-3 h-3 rounded-full ${i === currentStep ? 'bg-primary' : 'bg-muted'}`} />
            ))}
          </div>

          <button 
            onClick={handleNext}
            className="glass-btn-primary px-8 py-4 flex items-center justify-center gap-2 text-lg"
          >
            {currentStep === steps.length - 1 ? "Kezdés" : "Tovább"}
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};
