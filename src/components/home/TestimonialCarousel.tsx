import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { TESTIMONIALS } from '../../data/testimonials';

export const TestimonialCarousel: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? TESTIMONIALS.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === TESTIMONIALS.length - 1 ? 0 : prev + 1));
  };

  const current = TESTIMONIALS[activeIndex];

  return (
    <div className="mx-auto max-w-4xl">
      <div className="relative rounded-3xl border border-[#E9E1D2] bg-white p-8 sm:p-12 shadow-sm">
        <Quote className="h-10 w-10 text-[#C5A46D]/35 mb-6" />

        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-1">
              {Array.from({ length: current.rating }).map((_, idx) => (
                <Star
                  key={idx}
                  className="h-4 w-4 fill-[#C5A46D] text-[#C5A46D]"
                />
              ))}
            </div>

            <p className="font-serif text-xl sm:text-2xl leading-relaxed text-[#292D2B] italic">
              &ldquo;{current.comment}&rdquo;
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#E9E1D2] pt-6">
              <div>
                <p className="font-semibold text-[#244A3C]">{current.guestName}</p>
                <p className="text-xs text-[#777D77]">
                  {current.origin} &bull; {current.stayType} &bull; {current.date}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Ulasan sebelumnya"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E9E1D2] text-[#244A3C] transition-colors hover:bg-[#244A3C] hover:text-[#FAF9F6]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Ulasan berikutnya"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E9E1D2] text-[#244A3C] transition-colors hover:bg-[#244A3C] hover:text-[#FAF9F6]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Dots */}
      <div className="mt-6 flex items-center justify-center gap-2">
        {TESTIMONIALS.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            aria-label={`Pilih ulasan ${idx + 1}`}
            className={`h-2 rounded-full transition-all duration-300 ${
              idx === activeIndex ? 'w-8 bg-[#244A3C]' : 'w-2 bg-[#A8B9A1]/60'
            }`}
          />
        ))}
      </div>
    </div>
  );
};
