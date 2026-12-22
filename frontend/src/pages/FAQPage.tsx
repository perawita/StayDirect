import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { FAQS } from '../data/faqs';
import type { FAQItem } from '../types';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { CTASection } from '../components/common/CTASection';
import { PageTransition } from '../components/common/PageTransition';

const FAQ_CATEGORIES: Array<'All' | FAQItem['category']> = [
  'All',
  'Reservasi',
  'Pembayaran',
  'Check-in dan Check-out',
  'Fasilitas',
  'Pembatalan',
  'Kebijakan menginap',
];

export const FAQPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | FAQItem['category']>(
    'All'
  );
  const [openId, setOpenId] = useState<string | null>(FAQS[0].id);

  const filteredFaqs = useMemo(() => {
    if (selectedCategory === 'All') return FAQS;
    return FAQS.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <PageTransition>
      <section className="bg-[#244A3C] pt-32 pb-16 text-[#FAF9F6]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
          <Breadcrumb items={[{ label: 'FAQ' }]} light />
          <h1 className="font-serif text-4xl sm:text-5xl font-medium">
            Frequently Asked Questions
          </h1>
          <p className="max-w-2xl text-base text-[#E9E1D2]/90 leading-relaxed">
            Temukan jawaban atas pertanyaan umum mengenai proses reservasi, fasilitas,
            pembatalan, serta kebijakan menginap di Villa Gesing Mas.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          {/* Category Filter */}
          <div className="mb-10 flex flex-wrap items-center justify-center gap-2">
            {FAQ_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  type="button"
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`relative rounded-full px-4 py-2 text-xs font-semibold tracking-wider transition-colors ${
                    active
                      ? 'text-[#FAF9F6]'
                      : 'border border-[#E9E1D2] bg-white text-[#777D77] hover:border-[#244A3C] hover:text-[#244A3C]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="faqCategoryPill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-[#244A3C] shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>

          {/* Accordion List */}
          <div className="space-y-4">
            {filteredFaqs.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="overflow-hidden rounded-2xl border border-[#E9E1D2] bg-white shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => toggleItem(faq.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 p-6 text-left transition-colors hover:bg-[#FAF9F6]"
                  >
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
                        {faq.category}
                      </span>
                      <h3 className="mt-1 font-serif text-lg sm:text-xl font-medium text-[#244A3C]">
                        {faq.question}
                      </h3>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#244A3C] transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-[#E9E1D2]/70 px-6 py-5 text-sm sm:text-base leading-relaxed text-[#777D77]">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <CTASection />
    </PageTransition>
  );
};
