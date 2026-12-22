import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Users,
  BedDouble,
  Maximize2,
  Clock,
  Check,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import { ROOMS } from '../data/rooms';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { BookingWidget } from '../components/booking/BookingWidget';
import { RoomCard } from '../components/accommodation/RoomCard';
import { PageTransition } from '../components/common/PageTransition';

export const RoomDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const room = ROOMS.find((r) => r.slug === slug);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  if (!room) {
    return (
      <PageTransition>
        <div className="mx-auto max-w-3xl px-4 pt-40 pb-28 text-center space-y-5">
          <h1 className="font-serif text-4xl text-[#244A3C]">Unit Tidak Ditemukan</h1>
          <p className="text-[#777D77]">
            Maaf, kamar atau unit villa yang Anda cari tidak tersedia.
          </p>
          <Link
            to="/accommodation"
            className="inline-flex items-center gap-2 rounded-full bg-[#244A3C] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#FAF9F6]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Daftar Kamar</span>
          </Link>
        </div>
      </PageTransition>
    );
  }

  const otherRooms = ROOMS.filter((r) => r.id !== room.id).slice(0, 3);

  return (
    <PageTransition>
      <div className="pt-28 pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumb
            items={[
              { label: 'Accommodation', to: '/accommodation' },
              { label: room.name },
            ]}
          />

          {/* Title Header */}
          <div className="mt-6 mb-8">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C5A46D]">
              {room.category}
            </span>
            <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-medium text-[#244A3C]">
              {room.name}
            </h1>
            <p className="mt-2 text-base text-[#777D77]">{room.tagline}</p>
          </div>

          {/* Photo Gallery */}
          <div className="space-y-4">
            <div className="aspect-[16/9] sm:aspect-[21/10] w-full overflow-hidden rounded-3xl bg-[#E9E1D2] shadow-md">
              <img
                src={room.images[activeImageIndex] || room.images[0]}
                alt={`${room.name} - foto ${activeImageIndex + 1}`}
                className="h-full w-full object-cover transition-all duration-500"
              />
            </div>

            {room.images.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                {room.images.map((imgUrl, idx) => (
                  <button
                    type="button"
                    key={imgUrl + idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`aspect-[16/10] overflow-hidden rounded-xl border-2 transition-all ${
                      idx === activeImageIndex
                        ? 'border-[#244A3C] ring-2 ring-[#C5A46D]/50'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${room.name} thumbnail ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Main 2-Column Content & Sidebar Booking Widget */}
          <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12 items-start">
            {/* Left Details */}
            <div className="lg:col-span-7 xl:col-span-8 space-y-10">
              {/* Quick Specs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 rounded-2xl border border-[#E9E1D2] bg-white p-5">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#777D77]">
                    <Users className="h-4 w-4 text-[#C5A46D]" />
                    Kapasitas
                  </span>
                  <p className="font-semibold text-[#244A3C]">{room.capacity} Tamu</p>
                </div>
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#777D77]">
                    <BedDouble className="h-4 w-4 text-[#C5A46D]" />
                    Tempat Tidur
                  </span>
                  <p className="font-semibold text-[#244A3C]">{room.bedType}</p>
                </div>
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#777D77]">
                    <Maximize2 className="h-4 w-4 text-[#C5A46D]" />
                    Luas Unit
                  </span>
                  <p className="font-semibold text-[#244A3C]">{room.sizeSqm} m²</p>
                </div>
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#777D77]">
                    <Clock className="h-4 w-4 text-[#C5A46D]" />
                    Check-in / Out
                  </span>
                  <p className="font-semibold text-[#244A3C] text-xs sm:text-sm">
                    {room.checkInTime} / {room.checkOutTime}
                  </p>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-4">
                <h2 className="font-serif text-2xl font-medium text-[#244A3C]">
                  Tentang Unit Ini
                </h2>
                <p className="text-base leading-relaxed text-[#777D77]">
                  {room.fullDescription}
                </p>
              </div>

              {/* Highlights */}
              <div className="space-y-4">
                <h2 className="font-serif text-2xl font-medium text-[#244A3C]">
                  Keunggulan Utama
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {room.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 rounded-xl bg-white border border-[#E9E1D2] p-4 text-sm text-[#292D2B]"
                    >
                      <Sparkles className="h-4 w-4 text-[#C5A46D] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Amenities */}
              <div className="space-y-4">
                <h2 className="font-serif text-2xl font-medium text-[#244A3C]">
                  Daftar Fasilitas Kamar
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {room.amenities.map((amenity) => (
                    <div
                      key={amenity}
                      className="flex items-center gap-3 text-sm text-[#292D2B]"
                    >
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#244A3C]/10 text-[#244A3C]">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      <span>{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Check-in & Check-out Policy */}
              <div className="rounded-2xl border border-[#E9E1D2] bg-[#E9E1D2]/35 p-6 space-y-3">
                <h3 className="font-serif text-xl font-medium text-[#244A3C]">
                  Informasi Check-in &amp; Check-out
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-[#292D2B]">
                  <div>
                    <span className="text-xs uppercase tracking-wider text-[#777D77]">
                      Waktu Check-in
                    </span>
                    <p className="font-semibold mt-0.5">Mulai {room.checkInTime}</p>
                  </div>
                  <div>
                    <span className="text-xs uppercase tracking-wider text-[#777D77]">
                      Waktu Check-out
                    </span>
                    <p className="font-semibold mt-0.5">Maksimal {room.checkOutTime}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Sidebar Booking Widget (stacks cleanly below on mobile) */}
            <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-28">
              <BookingWidget variant="sidebar" fixedRoomId={room.id} />
            </aside>
          </div>

          {/* Other Recommendations */}
          <div className="mt-24 border-t border-[#E9E1D2] pt-16">
            <div className="flex items-end justify-between mb-10">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
                  Explore More
                </span>
                <h2 className="mt-1 font-serif text-3xl font-medium text-[#244A3C]">
                  Rekomendasi Unit Lainnya
                </h2>
              </div>
              <Link
                to="/accommodation"
                className="text-xs font-semibold uppercase tracking-wider text-[#244A3C] hover:text-[#C5A46D]"
              >
                Lihat Semua
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {otherRooms.map((item, idx) => (
                <RoomCard key={item.id} room={item} index={idx} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};
