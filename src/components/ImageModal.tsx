import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, ZoomIn } from 'lucide-react';

interface ImageModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
}

export const ImageModal: React.FC<ImageModalProps> = ({ isOpen, onClose, imageUrl }) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 pointer-events-none">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0F2E48]/80 backdrop-blur-sm pointer-events-auto cursor-zoom-out"
          />
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="relative max-w-[90vw] max-h-[90vh] pointer-events-auto"
          >
            <button
              onClick={onClose}
              className="absolute -top-12 right-0 p-2 text-white/70 hover:text-white bg-[#0F2E48]/50 hover:bg-[#0F2E48]/80 rounded-lg transition-all"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={imageUrl}
              alt="Enlarged view"
              className="w-auto h-auto max-w-full max-h-[90vh] object-contain rounded-lg shadow-sm"
              referrerPolicy="no-referrer"
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};
