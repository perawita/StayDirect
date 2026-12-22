import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Compass } from 'lucide-react';
import { SITE_CONFIG } from '../../data/siteConfig';
import { VILLA_ASSETS } from '../../data/assets';
import { BookingWidget } from '../booking/BookingWidget';
import { LUXURY_EASE } from '../common/MotionPrimitives';

export const HeroSection: React.FC = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const textOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.15]);

  const scrollToAbout = () => {
    const el = document.getElementById('about');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section ref={heroRef} className="relative">
      {/* Full-bleed Hero Visual with smooth scroll parallax */}
      <div className="relative min-h-[88vh] flex items-center justify-center overflow-hidden">
        <motion.div
          style={{
            y: bgY,
            backgroundImage: `url("${VILLA_ASSETS.floatingBreakfastSide}")`,
          }}
          className="absolute inset-0 bg-cover bg-center will-change-transform"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#1A362C]/65 via-[#1A362C]/45 to-[#1A362C]/80" />

        {/* Minimalist Decorative Frame */}
        <div className="pointer-events-none absolute inset-6 sm:inset-10 border border-[#FAF9F6]/15 rounded-3xl hidden md:block" />

        <motion.div
          style={{ y: textY, opacity: textOpacity }}
          className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 pt-24 pb-32 text-center will-change-transform"
        >
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: LUXURY_EASE }}
            className="space-y-6"
          >
            <div className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.28em] text-[#C5A46D]">
              <span className="h-[1px] w-8 bg-[#C5A46D]" />
              <span>{SITE_CONFIG.name}</span>
              <span className="h-[1px] w-8 bg-[#C5A46D]" />
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-[4.25rem] font-medium leading-[1.1] tracking-tight text-[#FAF9F6]">
              {SITE_CONFIG.heroHeadline}
            </h1>

            <p className="mx-auto max-w-2xl text-base sm:text-lg leading-relaxed text-[#E9E1D2]/95 font-light">
              {SITE_CONFIG.heroDescription}
            </p>

            <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={scrollToAbout}
                className="inline-flex items-center gap-2 rounded-full border border-[#FAF9F6]/50 bg-white/10 backdrop-blur-sm px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] transition-all hover:bg-[#FAF9F6] hover:text-[#244A3C]"
              >
                <Compass className="h-4 w-4 text-[#C5A46D]" />
                <span>Explore Villa</span>
              </button>
              <Link
                to="/booking"
                className="inline-flex items-center gap-2 rounded-full bg-[#C5A46D] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#1A362C] transition-all hover:bg-[#FAF9F6] shadow-xl"
              >
                <span>Book Your Stay</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Overlapping Booking Search Widget */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, delay: 0.2, ease: LUXURY_EASE }}
        className="relative z-20 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-20 sm:-mt-16"
      >
        <BookingWidget variant="horizontal" />
      </motion.div>
    </section>
  );
};
