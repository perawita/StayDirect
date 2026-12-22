import React from 'react';
import { motion } from 'framer-motion';
import { BedDouble, Leaf, HeartHandshake, SunMedium } from 'lucide-react';
import { SectionHeading } from '../common/SectionHeading';
import { LUXURY_EASE } from '../common/MotionPrimitives';

const PILLARS = [
  {
    number: '01',
    title: 'Comfortable Stay',
    description:
      'Setiap unit dirancang dengan tempat tidur berkualitas hotel bintang lima, pencahayaan lembut, dan insulasi suara yang menenangkan.',
    icon: BedDouble,
  },
  {
    number: '02',
    title: 'Beautiful Environment',
    description:
      'Dikelilingi taman tropis hijau yang terawat rapi dan udara segar yang menghadirkan kedamaian sejak langkah pertama.',
    icon: Leaf,
  },
  {
    number: '03',
    title: 'Friendly Service',
    description:
      'Tim kami menyambut setiap tamu dengan kehangatan tulus dan siap membantu kebutuhan Anda selama masa menginap.',
    icon: HeartHandshake,
  },
  {
    number: '04',
    title: 'Memorable Experience',
    description:
      'Mulai dari sarapan pagi di teras privat hingga senja di tepi kolam, setiap momen dirancang untuk dikenang.',
    icon: SunMedium,
  },
];

export const WhyChooseUsSection: React.FC = () => {
  return (
    <section className="bg-[#244A3C] py-24 sm:py-28 text-[#FAF9F6]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <SectionHeading
              eyebrow="Why Choose Us"
              title="Ketenangan & Pelayanan yang Berkelas"
              subtitle="Kami percaya kemewahan sejati hadir dari keseimbangan antara ruang yang nyaman, alam yang asri, dan pelayanan yang tulus."
              align="left"
              light
            />
          </div>

          <div className="lg:col-span-7 divide-y divide-[#E9E1D2]/15 border-y border-[#E9E1D2]/15">
            {PILLARS.map((pillar, index) => {
              const Icon = pillar.icon;
              return (
                <motion.div
                  key={pillar.title}
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.18 }}
                  transition={{ duration: 0.55, delay: index * 0.1, ease: LUXURY_EASE }}
                  className="py-8 flex flex-col sm:flex-row sm:items-start gap-5 group"
                >
                  <div className="flex items-center gap-4 shrink-0">
                    <span className="font-serif text-2xl text-[#C5A46D]/80">
                      {pillar.number}
                    </span>
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#C5A46D]/40 bg-[#1A362C] text-[#C5A46D] transition-colors group-hover:bg-[#C5A46D] group-hover:text-[#1A362C]">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <div>
                    <h3 className="font-serif text-2xl font-medium text-[#FAF9F6]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#E9E1D2]/85">
                      {pillar.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
