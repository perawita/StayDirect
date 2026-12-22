import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Maximize2, Minimize2 } from 'lucide-react';
import { LUXURY_EASE } from '../common/MotionPrimitives';

interface AdminSideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

/**
 * Side Drawer khusus halaman Admin untuk form Tambah & Edit.
 * Dilengkapi tombol toggle di sebelah kanan untuk memperbesar atau memperkecil lebar drawer.
 */
export const AdminSideDrawer: React.FC<AdminSideDrawerProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#1A362C]/45 backdrop-blur-[2px]"
          />

          {/* Drawer Panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.38, ease: LUXURY_EASE }}
            className={`relative z-10 flex h-full w-full flex-col border-l border-[#E9E1D2] bg-[#FAF9F6] shadow-2xl transition-[max-width] duration-300 ${
              isExpanded ? 'max-w-3xl' : 'max-w-lg'
            }`}
          >
            {/* Header + Right-side Size Toggle */}
            <div className="flex items-start justify-between gap-4 border-b border-[#E9E1D2] bg-white px-6 py-5">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C5A46D]">
                  Admin Form Drawer
                </p>
                <h2 className="mt-1 font-serif text-2xl font-medium text-[#244A3C] truncate">
                  {title}
                </h2>
                {subtitle && (
                  <p className="mt-1 text-xs text-[#777D77] leading-relaxed">{subtitle}</p>
                )}
              </div>

              {/* Controls on the right: Size Toggle + Close */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsExpanded((prev) => !prev)}
                  title={isExpanded ? 'Perkecil Drawer' : 'Perbesar Drawer'}
                  aria-label={isExpanded ? 'Perkecil ukuran drawer' : 'Perbesar ukuran drawer'}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#E9E1D2] bg-[#FAF9F6] px-2.5 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#244A3C] transition-colors hover:border-[#244A3C] hover:bg-[#E9E1D2]/40 cursor-pointer"
                >
                  {isExpanded ? (
                    <>
                      <Minimize2 className="h-3.5 w-3.5" />
                      <span>Perkecil</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="h-3.5 w-3.5" />
                      <span>Perbesar</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup drawer"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E9E1D2] bg-white text-[#292D2B] transition-colors hover:border-[#244A3C] hover:text-[#244A3C] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>

            {/* Footer */}
            {footer && (
              <div className="border-t border-[#E9E1D2] bg-white px-6 py-4">{footer}</div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
