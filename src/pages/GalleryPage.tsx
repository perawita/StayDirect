import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { GALLERY_ITEMS } from '../data/gallery';
import type { GalleryCategory } from '../types';
import { GalleryGrid } from '../components/gallery/GalleryGrid';
import { Lightbox } from '../components/gallery/Lightbox';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { PageTransition } from '../components/common/PageTransition';
import { CTASection } from '../components/common/CTASection';

const CATEGORIES: GalleryCategory[] = [
  'All',
  'Exterior',
  'Interior',
  'Bedroom',
  'Pool',
  'Facilities',
];

export const GalleryPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<GalleryCategory>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'All') return GALLERY_ITEMS;
    return GALLERY_ITEMS.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <PageTransition>
      <section className="bg-[#244A3C] pt-32 pb-16 text-[#FAF9F6]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
          <Breadcrumb items={[{ label: 'Gallery' }]} light />
          <h1 className="font-serif text-4xl sm:text-5xl font-medium">
            Villa Gesing Mas Gallery
          </h1>
          <p className="max-w-2xl text-base text-[#E9E1D2]/90 leading-relaxed">
            Jelajahi setiap sudut Villa Gesing Mas melalui kurasi fotografi eksterior,
            interior kamar, kolam renang, serta fasilitas penunjang kami.
          </p>
        </div>
      </section>

      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Category Filter Pills */}
          <div className="mb-10 flex flex-wrap items-center justify-center gap-2.5">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  type="button"
                  key={category}
                  onClick={() => {
                    setSelectedCategory(category);
                    setLightboxIndex(null);
                  }}
                  className={`relative rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] transition-colors ${
                    active
                      ? 'text-[#FAF9F6]'
                      : 'border border-[#E9E1D2] bg-white text-[#777D77] hover:border-[#244A3C] hover:text-[#244A3C]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="galleryCategoryPill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-[#244A3C] shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>

          <GalleryGrid
            items={filteredItems}
            variant="uniform"
            onSelect={(index) => setLightboxIndex(index)}
          />
        </div>
      </section>

      <CTASection />

      <Lightbox
        items={filteredItems}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onPrev={() =>
          setLightboxIndex((prev) =>
            prev === null ? null : prev === 0 ? filteredItems.length - 1 : prev - 1
          )
        }
        onNext={() =>
          setLightboxIndex((prev) =>
            prev === null ? null : prev === filteredItems.length - 1 ? 0 : prev + 1
          )
        }
      />
    </PageTransition>
  );
};
