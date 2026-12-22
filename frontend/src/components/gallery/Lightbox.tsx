import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import type { GalleryItem } from '../../types';

interface LightboxProps {
  items: GalleryItem[];
  currentIndex: number | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export const Lightbox: React.FC<LightboxProps> = ({
  items,
  currentIndex,
  onClose,
  onPrev,
  onNext,
}) => {
  useEffect(() => {
    if (currentIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, onClose, onPrev, onNext]);

  const activeItem = currentIndex !== null ? items[currentIndex] : null;

  return (
    <AnimatePresence>
      {activeItem && currentIndex !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A362C]/92 p-4 sm:p-8 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup lightbox"
            className="absolute top-5 right-5 z-10 rounded-full bg-white/10 p-2.5 text-[#FAF9F6] transition-colors hover:bg-white/20"
          >
            <X className="h-6 w-6" />
          </button>

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onPrev();
                }}
                aria-label="Foto sebelumnya"
                className="absolute left-3 sm:left-6 z-10 rounded-full bg-white/10 p-3 text-[#FAF9F6] transition-colors hover:bg-[#C5A46D] hover:text-[#1A362C]"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onNext();
                }}
                aria-label="Foto berikutnya"
                className="absolute right-3 sm:right-6 z-10 rounded-full bg-white/10 p-3 text-[#FAF9F6] transition-colors hover:bg-[#C5A46D] hover:text-[#1A362C]"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <motion.div
            key={activeItem.id}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl w-full flex flex-col items-center"
          >
            <img
              src={activeItem.imageUrl}
              alt={activeItem.title}
              className="max-h-[75vh] w-auto rounded-2xl object-contain shadow-2xl"
            />
            <div className="mt-4 text-center max-w-2xl">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
                {activeItem.category} &bull; {currentIndex + 1} / {items.length}
              </span>
              <h4 className="mt-1 font-serif text-xl text-[#FAF9F6]">{activeItem.title}</h4>
              <p className="mt-1 text-sm text-[#E9E1D2]/85">{activeItem.caption}</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
