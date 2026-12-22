import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  MapPin,
  Navigation,
  Waves,
  Wifi,
  Wind,
  Bath,
  Car,
  Utensils,
  Trees,
  Bell,
} from 'lucide-react';
import { ROOMS } from '../data/rooms';
import { FACILITIES } from '../data/facilities';
import { GALLERY_ITEMS } from '../data/gallery';
import { SITE_CONFIG } from '../data/siteConfig';
import { HeroSection } from '../components/home/HeroSection';
import { AboutSection } from '../components/home/AboutSection';
import { RoomCard } from '../components/accommodation/RoomCard';
import { GalleryGrid } from '../components/gallery/GalleryGrid';
import { Lightbox } from '../components/gallery/Lightbox';
import { WhyChooseUsSection } from '../components/home/WhyChooseUsSection';
import { TestimonialCarousel } from '../components/home/TestimonialCarousel';
import { CTASection } from '../components/common/CTASection';
import { SectionHeading } from '../components/common/SectionHeading';
import { PageTransition } from '../components/common/PageTransition';
import { RevealOnScroll } from '../components/common/MotionPrimitives';

export const HomePage: React.FC = () => {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const featuredRooms = ROOMS.filter((room) => room.featured).slice(0, 4);
  const homeGalleryItems = GALLERY_ITEMS.slice(0, 6);

  return (
    <PageTransition>
      {/* 1. Hero & 2. Overlapping Booking Widget */}
      <HeroSection />

      {/* 3. About Section */}
      <AboutSection />

      {/* 4. Accommodation Section */}
      <section className="bg-[#E9E1D2]/35 py-24 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <SectionHeading
              eyebrow="Accommodation"
              title="Pilihan Kamar & Villa Eksklusif"
              subtitle="Setiap unit dirancang untuk memberikan privasi, kenyamanan, dan kehangatan nuansa tropis modern."
              align="left"
            />
            <Link
              to="/accommodation"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#244A3C] hover:text-[#C5A46D] transition-colors shrink-0"
            >
              <span>Lihat Semua Unit</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {featuredRooms.map((room, index) => (
              <RoomCard key={room.id} room={room} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. Facilities Section — Kombinasi Table & List (Anti-Card-Overuse) */}
      <section id="facilities" className="py-24 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-start">
            {/* Left: Heading + Service Hours Table */}
            <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-8">
              <SectionHeading
                eyebrow="Facilities"
                title="Fasilitas Lengkap untuk Kenyamanan Anda"
                subtitle="Nikmati berbagai fasilitas penunjang yang dirancang untuk menyempurnakan waktu istirahat Anda di Villa Gesing Mas."
                align="left"
              />

              <div className="overflow-hidden rounded-2xl border border-[#E9E1D2] bg-white">
                <div className="border-b border-[#E9E1D2] bg-[#FAF9F6] px-5 py-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#244A3C]">
                    Jadwal Operasional &amp; Layanan
                  </p>
                </div>
                <table className="w-full text-left text-sm">
                  <tbody className="divide-y divide-[#E9E1D2]/80">
                    <tr>
                      <td className="px-5 py-3 font-medium text-[#292D2B]">Check-in / Check-out</td>
                      <td className="px-5 py-3 text-right text-[#777D77]">14:00 / 12:00 WITA</td>
                    </tr>
                    <tr>
                      <td className="px-5 py-3 font-medium text-[#292D2B]">Infinity Pool</td>
                      <td className="px-5 py-3 text-right text-[#777D77]">07:00 – 21:00 WITA</td>
                    </tr>
                    <tr>
                      <td className="px-5 py-3 font-medium text-[#292D2B]">Sarapan Teras Privat</td>
                      <td className="px-5 py-3 text-right text-[#777D77]">07:00 – 10:30 WITA</td>
                    </tr>
                    <tr>
                      <td className="px-5 py-3 font-medium text-[#292D2B]">Concierge &amp; Resepsionis</td>
                      <td className="px-5 py-3 text-right font-medium text-[#244A3C]">24 Jam</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right: Clean Editorial List */}
            <div className="lg:col-span-7 divide-y divide-[#E9E1D2] border-y border-[#E9E1D2]">
              {FACILITIES.map((facility) => {
                const iconMap = { Waves, Wifi, Wind, Bath, Car, Utensils, Trees, Bell };
                const IconComponent = iconMap[facility.iconName];
                return (
                  <div
                    key={facility.id}
                    className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-5 transition-colors hover:bg-[#E9E1D2]/15 px-2 -mx-2 rounded-xl"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E9E1D2] bg-white text-[#244A3C] transition-colors group-hover:bg-[#244A3C] group-hover:text-[#C5A46D]">
                        <IconComponent className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="font-serif text-lg font-medium text-[#244A3C]">
                            {facility.name}
                          </h3>
                          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#AD8D57]">
                            {facility.category}
                          </span>
                        </div>
                        <p className="mt-1 text-sm leading-relaxed text-[#777D77]">
                          {facility.description}
                        </p>
                      </div>
                    </div>
                    {facility.hours && (
                      <span className="shrink-0 self-start sm:self-center rounded-full border border-[#E9E1D2] bg-[#FAF9F6] px-3 py-1 text-[11px] font-medium text-[#292D2B]">
                        {facility.hours}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Gallery Section */}
      <section className="bg-[#E9E1D2]/30 py-24 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <SectionHeading
              eyebrow="Gallery"
              title="Sekilas Keindahan Villa Gesing Mas"
              subtitle="Telusuri detail arsitektur, interior kamar, kolam renang, dan suasana taman tropis kami."
              align="left"
            />
            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 rounded-full border border-[#244A3C] px-6 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#244A3C] transition-colors hover:bg-[#244A3C] hover:text-[#FAF9F6] shrink-0"
            >
              <span>View All Gallery</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <GalleryGrid
            items={homeGalleryItems}
            variant="asymmetric"
            onSelect={(index) => setLightboxIndex(index)}
          />
        </div>
      </section>

      {/* 7. Why Choose Us */}
      <WhyChooseUsSection />

      {/* 8. Testimonials */}
      <section className="py-24 sm:py-28 bg-[#FAF9F6]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-14">
            <SectionHeading
              eyebrow="Guest Stories"
              title="Pengalaman Para Tamu"
              subtitle="Cerita dan kesan hangat dari tamu yang telah merasakan ketenangan menginap di Villa Gesing Mas."
            />
          </div>
          <TestimonialCarousel />
        </div>
      </section>

      {/* 9. Location Section */}
      <section id="location" className="bg-[#E9E1D2]/35 py-24 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
            <RevealOnScroll className="lg:col-span-5 space-y-6">
              <SectionHeading
                eyebrow="Location"
                title="Mudah Dijangkau, Jauh dari Kebisingan"
                subtitle="Terletak di kawasan asri yang menawarkan kesejukan alam sekaligus akses mudah menuju destinasi sekitar."
                align="left"
              />
              <div className="rounded-2xl border border-[#E9E1D2] bg-white p-6 space-y-3">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-[#C5A46D] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#244A3C]">
                      Alamat Properti
                    </p>
                    <p className="mt-1 text-sm text-[#777D77] leading-relaxed">
                      {SITE_CONFIG.address}
                    </p>
                  </div>
                </div>
              </div>
              <a
                href={SITE_CONFIG.googleMapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 rounded-full bg-[#244A3C] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] transition-all hover:bg-[#1A362C] shadow-md"
              >
                <Navigation className="h-4 w-4 text-[#C5A46D]" />
                <span>Get Directions</span>
              </a>
            </RevealOnScroll>

            <RevealOnScroll delay={0.15} className="lg:col-span-7">
              <div className="overflow-hidden rounded-3xl border border-[#E9E1D2] bg-white shadow-lg aspect-[16/10]">
                <iframe
                  title="Lokasi Villa Gesing Mas"
                  src={SITE_CONFIG.googleMapsEmbedUrl}
                  className="h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* 10. CTA Section */}
      <CTASection />

      {/* Gallery Lightbox */}
      <Lightbox
        items={homeGalleryItems}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onPrev={() =>
          setLightboxIndex((prev) =>
            prev === null ? null : prev === 0 ? homeGalleryItems.length - 1 : prev - 1
          )
        }
        onNext={() =>
          setLightboxIndex((prev) =>
            prev === null ? null : prev === homeGalleryItems.length - 1 ? 0 : prev + 1
          )
        }
      />
    </PageTransition>
  );
};
