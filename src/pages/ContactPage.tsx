import React from 'react';
import { useForm } from 'react-hook-form';
import { MapPin, Phone, Mail, Camera, MessageCircle, Send } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import { useToast } from '../hooks/useToast';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { FormInput } from '../components/common/FormInput';
import { PageTransition } from '../components/common/PageTransition';

interface ContactFormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export const ContactPage: React.FC = () => {
  const { showToast } = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>();

  const onSubmit = (data: ContactFormValues) => {
    showToast({
      type: 'success',
      title: 'Pesan Terkirim (Simulasi)',
      message: `Terima kasih ${data.name}, pesan Anda telah kami terima secara simulasi.`,
    });
    reset();
  };

  const waUrl = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    'Halo Villa Gesing Mas, saya ingin menanyakan informasi lebih lanjut.'
  )}`;

  return (
    <PageTransition>
      <section className="bg-[#244A3C] pt-32 pb-16 text-[#FAF9F6]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
          <Breadcrumb items={[{ label: 'Contact' }]} light />
          <h1 className="font-serif text-4xl sm:text-5xl font-medium">
            Contact &amp; Concierge
          </h1>
          <p className="max-w-2xl text-base text-[#E9E1D2]/90 leading-relaxed">
            Tim kami siap membantu pertanyaan Anda seputar ketersediaan unit, permintaan
            khusus, maupun informasi lokasi Villa Gesing Mas.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Contact Info */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-2xl border border-[#E9E1D2] bg-white p-7 space-y-6 shadow-sm">
                <h2 className="font-serif text-2xl font-medium text-[#244A3C]">
                  Informasi Kontak
                </h2>

                <div className="space-y-5 text-sm">
                  <div className="flex items-start gap-3.5">
                    <Phone className="h-5 w-5 text-[#C5A46D] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#244A3C]">WhatsApp</p>
                      <p className="text-[#777D77] mt-0.5">{SITE_CONFIG.whatsappDisplay}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Mail className="h-5 w-5 text-[#C5A46D] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#244A3C]">Email</p>
                      <a
                        href={`mailto:${SITE_CONFIG.email}`}
                        className="text-[#777D77] hover:text-[#244A3C] mt-0.5 block"
                      >
                        {SITE_CONFIG.email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Camera className="h-5 w-5 text-[#C5A46D] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#244A3C]">Instagram</p>
                      <a
                        href={SITE_CONFIG.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#777D77] hover:text-[#244A3C] mt-0.5 block"
                      >
                        {SITE_CONFIG.instagramHandle}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <MapPin className="h-5 w-5 text-[#C5A46D] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#244A3C]">Alamat</p>
                      <p className="text-[#777D77] mt-0.5 leading-relaxed">
                        {SITE_CONFIG.address}
                      </p>
                    </div>
                  </div>
                </div>

                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#244A3C] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] transition-colors hover:bg-[#1A362C]"
                >
                  <MessageCircle className="h-4 w-4 text-[#C5A46D]" />
                  <span>Chat via WhatsApp</span>
                </a>
              </div>

              {/* Map */}
              <div className="overflow-hidden rounded-2xl border border-[#E9E1D2] bg-white shadow-sm aspect-[16/10]">
                <iframe
                  title="Peta Lokasi Villa Gesing Mas"
                  src={SITE_CONFIG.googleMapsEmbedUrl}
                  className="h-full w-full border-0"
                  loading="lazy"
                />
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-7">
              <form
                onSubmit={handleSubmit(onSubmit)}
                className="rounded-2xl border border-[#E9E1D2] bg-white p-7 sm:p-10 shadow-sm space-y-6"
              >
                <div>
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A46D]">
                    Send a Message
                  </span>
                  <h2 className="mt-1 font-serif text-3xl font-medium text-[#244A3C]">
                    Formulir Pertanyaan
                  </h2>
                  <p className="mt-2 text-sm text-[#777D77]">
                    Silakan kirimkan pesan Anda melalui formulir berikut (simulasi validasi
                    frontend).
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <FormInput
                    label="Nama Lengkap"
                    placeholder="Nama Anda"
                    required
                    error={errors.name?.message}
                    {...register('name', {
                      required: 'Nama lengkap wajib diisi',
                    })}
                  />

                  <FormInput
                    label="Email"
                    type="email"
                    placeholder="nama@email.com"
                    required
                    error={errors.email?.message}
                    {...register('email', {
                      required: 'Email wajib diisi',
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: 'Format email tidak valid',
                      },
                    })}
                  />
                </div>

                <FormInput
                  label="Subjek"
                  placeholder="Contoh: Pertanyaan ketersediaan untuk acara keluarga"
                  required
                  error={errors.subject?.message}
                  {...register('subject', {
                    required: 'Subjek pesan wajib diisi',
                  })}
                />

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="contact-message"
                    className="text-xs font-semibold uppercase tracking-[0.12em] text-[#292D2B]"
                  >
                    Pesan <span className="text-[#C5A46D]">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    placeholder="Tuliskan detail pertanyaan atau kebutuhan menginap Anda..."
                    className={`w-full rounded-xl border bg-white px-4 py-3 text-sm text-[#292D2B] placeholder:text-[#777D77]/70 focus:outline-none focus:ring-2 ${
                      errors.message
                        ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
                        : 'border-[#E9E1D2] focus:border-[#244A3C] focus:ring-[#244A3C]/15'
                    }`}
                    {...register('message', {
                      required: 'Pesan tidak boleh kosong',
                      minLength: {
                        value: 10,
                        message: 'Pesan minimal 10 karakter',
                      },
                    })}
                  />
                  {errors.message && (
                    <p className="text-xs text-red-600 font-medium">
                      {errors.message.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#244A3C] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] transition-colors hover:bg-[#1A362C] shadow-md"
                >
                  <Send className="h-4 w-4 text-[#C5A46D]" />
                  <span>Kirim Pesan</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
};
