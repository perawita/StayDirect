import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, ShieldCheck, Sparkles, Compass } from 'lucide-react';
import { FACILITIES } from '../data/facilities';
import { VILLA_ASSETS } from '../data/assets';
import { FacilityCard } from '../components/home/FacilityCard';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { SectionHeading } from '../components/common/SectionHeading';
import { CTASection } from '../components/common/CTASection';
import { PageTransition } from '../components/common/PageTransition';

const VALUES = [
  {
    icon: Leaf,
    title: 'Harmoni Alam Tropis',
    description:
      'Setiap bangunan ditempatkan secara selaras dengan kontur taman hijau untuk menjaga kesejukan alami dan ketenangan visual.',
  },
  {
    icon: Sparkles,
    title: 'Minimalis & Elegan',
    description:
      'Mengutamakan garis desain bersih, palet warna bumi yang hangat, serta material berkualitas tinggi tanpa dekorasi berlebihan.',
  },
  {
    icon: ShieldCheck,
    title: 'Privasi & Kenyamanan',
    description:
      'Tata letak unit dirancang agar setiap tamu merasakan ruang pribadi yang tenang dan aman selama beristirahat.',
  },
  {
    icon: Compass,
    title: 'Pengalaman Personal',
    description:
      'Dari penyambutan hingga layanan kamar, kami berupaya menghadirkan pengalaman menginap yang berkesan dan hangat.',
  },
];

export const AboutPage: React.FC = () => {
  return (
    <PageTransition>
      <section className="bg-[#244A3C] pt-32 pb-16 text-[#FAF9F6]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
          <Breadcrumb items={[{ label: 'About' }]} light />
          <h1 className="font-serif text-4xl sm:text-5xl font-medium">
            Tentang Villa Gesing Mas
          </h1>
          <p className="max-w-2xl text-base text-[#E9E1D2]/90 leading-relaxed">
            Mengenal lebih dekat filosofi, konsep arsitektur tropis modern, dan komitmen
            kami dalam menghadirkan pengalaman menginap yang menenangkan.
          </p>
        </div>
      </section>

      {/* Story & Profile */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <SectionHeading
                eyebrow="Our Profile"
                title="Tempat di Mana Ketenangan & Kemewahan Bertemu"
                align="left"
              />
              <p className="text-base leading-relaxed text-[#777D77]">
                Berlokasi di Jalan Banjar Juga, Gang Jalak Bali No. 2, Desa Mas, Ubud, Gianyar,
                Villa Gesing Mas hadir sebagai tempat peristirahatan bambu privat yang dikelilingi
                pemandangan sawah yang menenangkan. Properti ini memadukan sentuhan arsitektur
                tradisional Bali dengan fasilitas modern seperti kolam renang privat, dapur
                lengkap, dan ruang keluarga terbuka.
              </p>
              <p className="text-base leading-relaxed text-[#777D77]">
                Lokasinya yang strategis di kawasan Mas, Ubud memberikan ketenangan pedesaan Bali
                sekaligus akses mudah menuju destinasi populer seperti Sacred Monkey Forest
                Sanctuary, Goa Gajah, dan Air Terjun Tegenungan.
              </p>
              <div className="pt-2 flex flex-wrap gap-4">
                <Link
                  to="/accommodation"
                  className="inline-flex items-center gap-2 rounded-full bg-[#244A3C] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] hover:bg-[#1A362C] transition-colors"
                >
                  <span>Lihat Pilihan Kamar</span>
                  <ArrowRight className="h-4 w-4 text-[#C5A46D]" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <img
                  src={VILLA_ASSETS.diningPavilion}
                  alt="Ruang makan terbuka Villa Gesing Mas"
                  className="aspect-[3/4] w-full rounded-2xl object-cover shadow-md"
                />
              </div>
              <div className="space-y-4 pt-8">
                <img
                  src={VILLA_ASSETS.staffHospitality}
                  alt="Pelayanan ramah Villa Gesing Mas"
                  className="aspect-[3/4] w-full rounded-2xl object-cover shadow-md"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="bg-[#E9E1D2]/35 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Concept & Experience"
            title="Nilai Utama Pengalaman Menginap"
            subtitle="Empat pilar utama yang menjadi standar layanan dan rancangan ruang di Villa Gesing Mas."
          />

          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#E9E1D2] bg-white p-7 space-y-4"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#244A3C] text-[#C5A46D]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-serif text-xl font-medium text-[#244A3C]">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#777D77]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Facilities */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Featured Facilities"
            title="Fasilitas Unggulan"
            subtitle="Seluruh fasilitas dirancang untuk mendukung kenyamanan tamu selama berada di kawasan villa."
          />
          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FACILITIES.slice(0, 4).map((facility, idx) => (
              <FacilityCard key={facility.id} facility={facility} index={idx} />
            ))}
          </div>
        </div>
      </section>

      <CTASection />
    </PageTransition>
  );
};
