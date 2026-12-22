import React from 'react';
import { motion } from 'framer-motion';
import { Expand } from 'lucide-react';
import type { GalleryItem } from '../../types';
import { LUXURY_EASE } from '../common/MotionPrimitives';

interface GalleryGridProps {
  items: GalleryItem[];
  onSelect: (index: number) => void;
  variant?: 'asymmetric' | 'uniform';
}

export const GalleryGrid: React.FC<GalleryGridProps> = ({
  items,
  onSelect,
  variant = 'uniform',
}) => {
  if (variant === 'asymmetric') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 auto-rows-[230px]">
        {items.map((item, index) => {
          const spanClass =
            item.span === 'tall'
              ? 'sm:row-span-2'
              : item.span === 'wide'
                ? 'sm:col-span-2'
                : '';
          return (
            <motion.button
              type="button"
              key={item.id}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.55, delay: Math.min(index * 0.07, 0.35), ease: LUXURY_EASE }}
              onClick={() => onSelect(index)}
              className={`group relative overflow-hidden rounded-2xl bg-[#E9E1D2] text-left focus:outline-none focus:ring-2 focus:ring-[#C5A46D] ${spanClass}`}
            >
              <img
                src={item.imageUrl}
                alt={item.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1A362C]/80 via-[#1A362C]/15 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-90" />
              <div className="absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-[#FAF9F6] opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:opacity-100">
                <Expand className="h-4 w-4" />
              </div>
              <div className="absolute bottom-4 left-4 right-4 translate-y-1 transition-transform duration-300 group-hover:translate-y-0">
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
                  {item.category}
                </span>
                <p className="mt-0.5 font-serif text-lg text-[#FAF9F6] leading-snug">
                  {item.title}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {items.map((item, index) => (
        <motion.button
          type="button"
          key={item.id}
          layout
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          onClick={() => onSelect(index)}
          className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#E9E1D2] text-left focus:outline-none focus:ring-2 focus:ring-[#C5A46D]"
        >
          <img
            src={item.imageUrl}
            alt={item.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A362C]/80 via-transparent to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-90" />
          <div className="absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-[#FAF9F6] opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:opacity-100">
            <Expand className="h-4 w-4" />
          </div>
          <div className="absolute bottom-4 left-4 right-4">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
              {item.category}
            </span>
            <p className="mt-0.5 font-serif text-lg text-[#FAF9F6] leading-snug">
              {item.title}
            </p>
          </div>
        </motion.button>
      ))}
    </div>
  );
};
