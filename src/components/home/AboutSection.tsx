import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { VILLA_ASSETS } from '../../data/assets';
import { LUXURY_EASE } from '../common/MotionPrimitives';

const HIGHLIGHTS = [
  'Arsitektur tropis modern dengan material kayu & batu alam',
  'Lingkungan tenang, asri, dan privasi terjaga',
  'Pilihan suite hingga villa keluarga dengan kolam renang',
  'Pelayanan personal yang ramah dan penuh perhatian',
];

export const AboutSection: React.FC = () => {
  return (
    <section id="about" className="py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Photo Composition */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: LUXURY_EASE }}
            className="lg:col-span-6 relative"
          >
            <div className="relative overflow-hidden rounded-3xl aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5] bg-[#E9E1D2] shadow-xl">
              <motion.img
                initial={{ scale: 1.07 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.9, ease: LUXURY_EASE }}
                src={VILLA_ASSETS.exteriorGate}
                alt="Arsitektur Villa Gesing Mas"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
            {/* Decorative floating badge */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, delay: 0.25, ease: LUXURY_EASE }}
              className="hidden sm:block absolute -bottom-6 -right-4 lg:-right-8 rounded-2xl border border-[#E9E1D2] bg-[#FAF9F6] p-6 shadow-xl max-w-[230px]"
            >
              <p className="font-serif text-3xl font-semibold text-[#244A3C]">Serenity</p>
              <p className="mt-1 text-xs leading-relaxed text-[#777D77]">
                Dirancang untuk menghadirkan ketenangan alami di setiap sudut ruang.
              </p>
            </motion.div>
          </motion.div>

          {/* Right Content */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, delay: 0.12, ease: LUXURY_EASE }}
            className="lg:col-span-6 space-y-6"
          >
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#C5A46D]">
              <span className="h-[1px] w-6 bg-[#C5A46D]" />
              Our Sanctuary
            </span>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-medium leading-[1.18] text-[#244A3C]">
              Discover Villa Gesing Mas
            </h2>

            <p className="text-base leading-relaxed text-[#777D77]">
              Terletak di kawasan persawahan tenang Desa Mas, Ubud, Gianyar, Villa Gesing Mas
              menghadirkan perpaduan harmonis antara arsitektur bambu khas Bali dan kenyamanan
              modern. Hanya berjarak singkat dari Sacred Monkey Forest, Goa Gajah, dan Air Terjun
              Tegenungan, setiap ruang dirancang agar Anda dapat melambat sejenak dan menikmati
              ketenangan alami Bali.
            </p>

            <ul className="space-y-3 pt-2">
              {HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-[#292D2B]">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#244A3C]/10 text-[#244A3C]">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="pt-4">
              <Link
                to="/about"
                className="inline-flex items-center gap-2.5 rounded-full bg-[#244A3C] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] transition-all hover:bg-[#1A362C] shadow-md"
              >
                <span>Discover More</span>
                <ArrowRight className="h-4 w-4 text-[#C5A46D]" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
