import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar, SidebarContent } from './Sidebar';
import { Footer } from './Footer';
import { Menu } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Logo } from './Logo';
import { motion, AnimatePresence } from 'motion/react';

export const Layout = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="flex h-[100dvh] w-full text-foreground overflow-hidden mikro-topo-bg">
      <Sidebar />
      <main className="flex-1 w-full flex flex-col min-w-0 relative bg-background/50 overflow-hidden">
        
        {/* Mobile Header */}
        <header className="lg:hidden flex w-full sticky top-0 z-50 items-center justify-between p-4 border-b border-border bg-card/90 backdrop-blur-xl shrink-0">
          <Logo className="h-8 w-auto" />
          <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetTrigger className="inline-flex items-center justify-center rounded-lg h-10 w-10 text-muted-foreground hover:bg-muted hover:text-foreground">
              <Menu className="w-6 h-6" />
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-72 bg-card border-r border-border flex flex-col">
              <SidebarContent onItemClick={() => setIsMobileMenuOpen(false)} />
            </SheetContent>
          </Sheet>
        </header>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div 
              key={location.pathname}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
              className="flex flex-col w-full min-h-full relative z-10"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
          <Footer />
        </div>
      </main>
    </div>
  );
};
