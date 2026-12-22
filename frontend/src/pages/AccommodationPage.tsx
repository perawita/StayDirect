import React, { useMemo, useState } from 'react';
import { SlidersHorizontal, RotateCcw } from 'lucide-react';
import { ROOMS } from '../data/rooms';
import { RoomCard } from '../components/accommodation/RoomCard';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { PageTransition } from '../components/common/PageTransition';
import { CTASection } from '../components/common/CTASection';
import { FormSelect } from '../components/common/FormControls';
import { Button } from '../components/common/Button';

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
              <FormSelect
                ariaLabel="Filter kapasitas tamu"
                value={String(capacityFilter)}
                onChange={(val) => setCapacityFilter(Number(val))}
                surfaceClassName="bg-[#FAF9F6]"
                className="lg:w-44"
                options={[
                  { value: '0', label: 'Semua Kapasitas' },
                  { value: '2', label: 'Minimal 2 Tamu' },
                  { value: '3', label: 'Minimal 3 Tamu' },
                  { value: '4', label: 'Minimal 4 Tamu' },
                  { value: '6', label: 'Minimal 6 Tamu' },
                ]}
              />

              {/* Price Range */}
              <FormSelect
                ariaLabel="Filter rentang harga"
                value={priceRange}
                onChange={(val) => setPriceRange(val as PriceRange)}
                surfaceClassName="bg-[#FAF9F6]"
                className="lg:w-56"
                options={[
                  { value: 'all', label: 'Semua Harga' },
                  { value: 'under-2.5', label: 'Di bawah Rp 2.500.000' },
                  { value: '2.5-5', label: 'Rp 2.500.000 – Rp 5.000.000' },
                  { value: 'above-5', label: 'Di atas Rp 5.000.000' },
                ]}
              />

              {/* Sorting */}
              <FormSelect
                ariaLabel="Urutkan harga"
                value={sortOrder}
                onChange={(val) => setSortOrder(val as SortOrder)}
                surfaceClassName="bg-[#FAF9F6]"
                className="lg:w-56"
                options={[
                  { value: 'default', label: 'Urutan Rekomendasi' },
                  { value: 'price-asc', label: 'Harga Terendah ke Tertinggi' },
                  { value: 'price-desc', label: 'Harga Tertinggi ke Terendah' },
                ]}
              />

              {(capacityFilter !== 0 || priceRange !== 'all' || sortOrder !== 'default') && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleReset}
                  leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                >
                  Reset
                </Button>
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
