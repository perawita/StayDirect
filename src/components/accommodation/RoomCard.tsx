import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, BedDouble, Maximize2, ArrowRight } from 'lucide-react';
import type { Room } from '../../types';
import { formatCurrency } from '../../utils/format';
import { useBooking } from '../../hooks/useBooking';
import { LUXURY_EASE } from '../common/MotionPrimitives';

interface RoomCardProps {
  room: Room;
  index?: number;
}

export const RoomCard: React.FC<RoomCardProps> = ({ room, index = 0 }) => {
  const navigate = useNavigate();
  const { updateDraft } = useBooking();

  const handleBookNow = () => {
    updateDraft({ roomId: room.id });
    navigate('/booking');
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.6, delay: Math.min(index * 0.1, 0.35), ease: LUXURY_EASE }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#E9E1D2] bg-white shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
    >
      {/* Image */}
      <Link
        to={`/accommodation/${room.slug}`}
        className="relative aspect-[16/11] w-full overflow-hidden bg-[#E9E1D2]"
      >
        <img
          src={room.images[0]}
          alt={room.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A362C]/50 via-transparent to-transparent" />
        <span className="absolute top-4 left-4 rounded-full bg-[#FAF9F6]/95 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#244A3C] backdrop-blur-sm">
          {room.category}
        </span>
        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-[#FAF9F6]">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#E9E1D2]">Mulai dari</p>
            <p className="font-serif text-xl font-semibold">
              {formatCurrency(room.pricePerNight)}
              <span className="font-sans text-xs font-normal text-[#E9E1D2]"> / malam</span>
            </p>
          </div>
        </div>
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <Link to={`/accommodation/${room.slug}`}>
            <h3 className="font-serif text-2xl font-medium text-[#244A3C] group-hover:text-[#C5A46D] transition-colors">
              {room.name}
            </h3>
          </Link>
          <p className="mt-2 text-sm leading-relaxed text-[#777D77] line-clamp-2">
            {room.shortDescription}
          </p>

          {/* Specs */}
          <div className="mt-5 flex flex-wrap items-center gap-4 border-y border-[#E9E1D2]/80 py-3 text-xs font-medium text-[#292D2B]">
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4 text-[#C5A46D]" />
              {room.capacity} Tamu
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BedDouble className="h-4 w-4 text-[#C5A46D]" />
              {room.bedType}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Maximize2 className="h-4 w-4 text-[#C5A46D]" />
              {room.sizeSqm} m²
            </span>
          </div>

          {/* Key Amenities */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {room.amenities.slice(0, 4).map((amenity) => (
              <span
                key={amenity}
                className="rounded-full bg-[#FAF9F6] border border-[#E9E1D2] px-2.5 py-1 text-[11px] font-medium text-[#244A3C]"
              >
                {amenity}
              </span>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex items-center gap-3 pt-2">
          <Link
            to={`/accommodation/${room.slug}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-[#244A3C] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#244A3C] transition-all hover:bg-[#244A3C] hover:text-[#FAF9F6] active:scale-[0.97]"
          >
            <span>View Details</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={handleBookNow}
            className="flex-1 rounded-full bg-[#244A3C] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#FAF9F6] transition-colors hover:bg-[#1A362C]"
          >
            Book Now
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
};
