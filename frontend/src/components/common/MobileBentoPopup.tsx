import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { LUXURY_EASE } from './MotionPrimitives';

interface MobileBentoPopupProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  children: React.ReactNode;
}

/**
 * Pop-up mobile dengan tata letak Bento Grid untuk halaman portal, checkout, dll.
 */
export const MobileBentoPopup: React.FC<MobileBentoPopupProps> = ({
  isOpen,
  onClose,
  title,
  eyebrow = 'Ringkasan Cepat',
  children,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center p-0 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#1A362C]/55 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ y: '100%', opacity: 0.6 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ duration: 0.36, ease: LUXURY_EASE }}
            role="dialog"
            aria-modal="true"
            className="relative z-10 w-full max-w-lg rounded-t-3xl sm:rounded-3xl border border-[#E9E1D2] bg-[#FAF9F6] p-5 shadow-2xl max-h-[88vh] overflow-y-auto"
          >
            {/* Mobile Drag Handle */}
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[#A8B9A1]/60 sm:hidden" />

            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
                  {eyebrow}
                </p>
                <h3 className="font-serif text-xl font-medium text-[#244A3C]">{title}</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup pop-up"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E9E1D2] bg-white text-[#292D2B] hover:border-[#244A3C] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Bento Grid Container */}
            <div className="grid grid-cols-2 gap-3">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
