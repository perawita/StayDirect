import React from 'react';
import { motion } from 'framer-motion';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  light?: boolean;
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  light = false,
  className = '',
}) => {
  const alignClasses =
    align === 'center' ? 'text-center mx-auto items-center' : 'text-left items-start';

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={`flex flex-col max-w-2xl ${alignClasses} ${className}`}
    >
      {eyebrow && (
        <span
          className={`inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] mb-3 ${
            light ? 'text-[#C5A46D]' : 'text-[#C5A46D]'
          }`}
        >
          <span className="h-[1px] w-6 bg-[#C5A46D]" />
          {eyebrow}
        </span>
      )}
      <h2
        className={`font-serif text-3xl sm:text-4xl lg:text-[2.65rem] font-medium leading-[1.18] tracking-tight ${
          light ? 'text-[#FAF9F6]' : 'text-[#244A3C]'
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-4 text-base sm:text-[17px] leading-relaxed ${
            light ? 'text-[#E9E1D2]/90' : 'text-[#777D77]'
          }`}
        >
          {subtitle}
        </p>
      )}
    </motion.div>
  );
};
