import React from 'react';
import { motion } from 'framer-motion';
import {
  Waves,
  Wifi,
  Wind,
  Bath,
  Car,
  Utensils,
  Trees,
  Bell,
} from 'lucide-react';
import type { Facility } from '../../types';
import { LUXURY_EASE } from '../common/MotionPrimitives';

const ICON_MAP = {
  Waves,
  Wifi,
  Wind,
  Bath,
  Car,
  Utensils,
  Trees,
  Bell,
};

interface FacilityCardProps {
  facility: Facility;
  index?: number;
}

export const FacilityCard: React.FC<FacilityCardProps> = ({ facility, index = 0 }) => {
  const IconComponent = ICON_MAP[facility.iconName];

  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, delay: Math.min(index * 0.07, 0.35), ease: LUXURY_EASE }}
      className="group rounded-2xl border border-[#E9E1D2] bg-white p-6 transition-all duration-300 hover:border-[#C5A46D]/70 hover:shadow-md"
    >
      <div className="flex items-center justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FAF9F6] border border-[#E9E1D2] text-[#244A3C] transition-colors group-hover:bg-[#244A3C] group-hover:text-[#C5A46D]">
          <IconComponent className="h-5 w-5" />
        </div>
        {facility.hours && (
          <span className="text-[11px] font-medium uppercase tracking-wider text-[#777D77]">
            {facility.hours}
          </span>
        )}
      </div>

      <h3 className="mt-5 font-serif text-xl font-medium text-[#244A3C]">
        {facility.name}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-[#777D77]">
        {facility.description}
      </p>
    </motion.div>
  );
};
