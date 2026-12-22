import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LUXURY_EASE } from './MotionPrimitives';
import { SITE_CONFIG } from '../../data/siteConfig';

export const Preloader: React.FC = () => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
    }, 950);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{
            y: '-100%',
            transition: { duration: 0.75, ease: LUXURY_EASE },
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#244A3C] text-[#FAF9F6]"
          aria-hidden="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: LUXURY_EASE }}
            className="relative flex flex-col items-center"
          >
            {/* Animated Gold Crest Ring */}
            <div className="relative flex h-24 w-24 items-center justify-center">
              <motion.span
                initial={{ rotate: 0 }}
                animate={{ rotate: 360 }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 rounded-full border border-[#C5A46D]/30 border-t-[#C5A46D]"
              />
              <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#C5A46D]/50 bg-[#1A362C]">
                <span className="font-serif text-3xl font-semibold tracking-wider text-[#C5A46D]">
                  GM
                </span>
              </div>
            </div>

            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15, ease: LUXURY_EASE }}
              className="mt-6 font-serif text-2xl sm:text-3xl font-medium tracking-wide text-[#FAF9F6]"
            >
              {SITE_CONFIG.name}
            </motion.h2>

            <motion.div
              initial={{ opacity: 0, scaleX: 0 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ duration: 0.6, delay: 0.25, ease: LUXURY_EASE }}
              className="mt-3 h-[1px] w-28 bg-gradient-to-r from-transparent via-[#C5A46D] to-transparent"
            />

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.35 }}
              className="mt-2.5 text-[11px] uppercase tracking-[0.28em] text-[#E9E1D2]/85"
            >
              Ubud &bull; Bali
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
