import React, { useMemo, useState } from 'react';
import { SlidersHorizontal, RotateCcw } from 'lucide-react';
import { ROOMS } from '../data/rooms';
import { RoomCard } from '../components/accommodation/RoomCard';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { PageTransition } from '../components/common/PageTransition';
import { CTASection } from '../components/common/CTASection';

type PriceRange = 'all' | 'under-2.5' | '2.5-5' | 'above-5';
type SortOrder = 'default' | 'price-asc' | 'price-desc';

export const AccommodationPage: React.FC = () => {
  const [capacityFilter, setCapacityFilter] = useState<number>(0);
  const [priceRange, setPriceRange] = useState<PriceRange>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('default');

  const filteredRooms = useMemo(() => {
    const result = ROOMS.filter((room) => {
      if (capacityFilter > 0 && room.capacity < capacityFilter) return false;
      if (priceRange === 'under-2.5' && room.pricePerNight >= 2500000) return false;
      if (
        priceRange === '2.5-5' &&
        (room.pricePerNight < 2500000 || room.pricePerNight > 5000000)
      )
        return false;
      if (priceRange === 'above-5' && room.pricePerNight <= 5000000) return false;
      return true;
    });

    if (sortOrder === 'price-asc') {
      return [...result].sort((a, b) => a.pricePerNight - b.pricePerNight);
    }
    if (sortOrder === 'price-desc') {
      return [...result].sort((a, b) => b.pricePerNight - a.pricePerNight);
    }
    return result;
  }, [capacityFilter, priceRange, sortOrder]);

  const handleReset = () => {
    setCapacityFilter(0);
    setPriceRange('all');
    setSortOrder('default');
  };

  return (
    <PageTransition>
      {/* Header Banner */}
      <section className="bg-[#244A3C] pt-32 pb-16 text-[#FAF9F6]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
          <Breadcrumb items={[{ label: 'Accommodation' }]} light />
          <h1 className="font-serif text-4xl sm:text-5xl font-medium">
            Accommodation &amp; Private Villas
          </h1>
          <p className="max-w-2xl text-base text-[#E9E1D2]/90 leading-relaxed">
            Temukan pilihan suite dan villa privat yang sesuai dengan kebutuhan liburan
            Anda—mulai dari retret intim untuk pasangan hingga residensi luas untuk
            keluarga.
          </p>
        </div>
      </section>

      {/* Filter & Sort Bar */}
      <section className="border-b border-[#E9E1D2] bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#244A3C]">
              <SlidersHorizontal className="h-4 w-4 text-[#C5A46D]" />
              <span>Filter &amp; Urutkan ({filteredRooms.length} Unit)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 lg:flex lg:items-center gap-3">
              {/* Capacity */}
              <select
                aria-label="Filter kapasitas tamu"
                value={capacityFilter}
                onChange={(e) => setCapacityFilter(Number(e.target.value))}
                className="rounded-xl border border-[#E9E1D2] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#292D2B] focus:border-[#244A3C] focus:outline-none"
              >
                <option value={0}>Semua Kapasitas</option>
                <option value={2}>Minimal 2 Tamu</option>
                <option value={3}>Minimal 3 Tamu</option>
                <option value={4}>Minimal 4 Tamu</option>
                <option value={6}>Minimal 6 Tamu</option>
              </select>

              {/* Price Range */}
              <select
                aria-label="Filter rentang harga"
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value as PriceRange)}
                className="rounded-xl border border-[#E9E1D2] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#292D2B] focus:border-[#244A3C] focus:outline-none"
              >
                <option value="all">Semua Harga</option>
                <option value="under-2.5">Di bawah Rp 2.500.000</option>
                <option value="2.5-5">Rp 2.500.000 – Rp 5.000.000</option>
                <option value="above-5">Di atas Rp 5.000.000</option>
              </select>

              {/* Sorting */}
              <select
                aria-label="Urutkan harga"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                className="rounded-xl border border-[#E9E1D2] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#292D2B] focus:border-[#244A3C] focus:outline-none"
              >
                <option value="default">Urutan Rekomendasi</option>
                <option value="price-asc">Harga Terendah ke Tertinggi</option>
                <option value="price-desc">Harga Tertinggi ke Terendah</option>
              </select>

              {(capacityFilter !== 0 || priceRange !== 'all' || sortOrder !== 'default') && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E9E1D2] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#777D77] hover:text-[#244A3C] transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Room Grid */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {filteredRooms.length > 0 ? (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {filteredRooms.map((room, index) => (
                <RoomCard key={room.id} room={room} index={index} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#E9E1D2] bg-white p-12 text-center space-y-4">
              <p className="font-serif text-2xl text-[#244A3C]">
                Tidak ada unit yang sesuai dengan filter Anda
              </p>
              <p className="text-sm text-[#777D77]">
                Silakan ubah kriteria kapasitas atau rentang harga untuk melihat pilihan unit
                lainnya.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="rounded-full bg-[#244A3C] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#FAF9F6]"
              >
                Tampilkan Semua Unit
              </button>
            </div>
          )}
        </div>
      </section>

      <CTASection />
    </PageTransition>
  );
};
