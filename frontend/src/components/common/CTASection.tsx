import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { VILLA_ASSETS } from '../../data/assets';

export const CTASection: React.FC = () => {
  return (
    <section className="relative overflow-hidden py-24 sm:py-32">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `url("${VILLA_ASSETS.diningPavilion}")`,
        }}
      />
      <div className="absolute inset-0 bg-[#1A362C]/72 backdrop-blur-[1px]" />

      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55 }}
          className="space-y-6"
        >
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#C5A46D]">
            <span className="h-[1px] w-6 bg-[#C5A46D]" />
            Villa Gesing Mas
            <span className="h-[1px] w-6 bg-[#C5A46D]" />
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl font-medium text-[#FAF9F6] leading-tight">
            Your Perfect Stay Starts Here
          </h2>
          <p className="mx-auto max-w-xl text-base sm:text-lg text-[#E9E1D2]/90 leading-relaxed">
            Rasakan ketenangan tropis dan kenyamanan eksklusif yang dirancang khusus untuk
            momen istirahat terbaik Anda.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/booking"
              className="inline-flex items-center gap-2 rounded-full bg-[#C5A46D] px-8 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#1A362C] transition-all hover:bg-[#FAF9F6] shadow-xl"
            >
              <span>Book Your Stay</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-[#FAF9F6]/40 px-8 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF9F6] transition-all hover:bg-white/10"
            >
              <span>Contact Concierge</span>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
