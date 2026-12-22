import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Camera, MessageCircle } from 'lucide-react';
import { SITE_CONFIG } from '../../data/siteConfig';

export const Footer: React.FC = () => {
  const waUrl = `https://wa.me/${SITE_CONFIG.whatsappNumber}`;

  return (
    <footer className="bg-[#244A3C] text-[#FAF9F6] border-t border-[#C5A46D]/25">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C5A46D] bg-[#1A362C]">
                <span className="font-serif text-lg font-semibold text-[#C5A46D]">GM</span>
              </div>
              <div>
                <h3 className="font-serif text-2xl font-semibold tracking-tight text-[#FAF9F6]">
                  {SITE_CONFIG.name}
                </h3>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#C5A46D]">
                  {SITE_CONFIG.tagline}
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-[#E9E1D2]/85 max-w-sm">
              Tempat peristirahatan tropis modern yang mengedepankan ketenangan, privasi,
              dan keanggunan alami untuk pengalaman menginap yang tak terlupakan.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp Villa Gesing Mas"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E9E1D2]/25 text-[#E9E1D2] transition-colors hover:border-[#C5A46D] hover:text-[#C5A46D]"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <a
                href={SITE_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram Villa Gesing Mas"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E9E1D2]/25 text-[#E9E1D2] transition-colors hover:border-[#C5A46D] hover:text-[#C5A46D]"
              >
                <Camera className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="font-serif text-lg font-medium text-[#FAF9F6]">Quick Links</h4>
            <ul className="space-y-2.5 text-sm text-[#E9E1D2]/85">
              <li>
                <Link to="/" className="hover:text-[#C5A46D] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#C5A46D] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/accommodation" className="hover:text-[#C5A46D] transition-colors">
                  Accommodation
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-[#C5A46D] transition-colors">
                  Gallery
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-[#C5A46D] transition-colors">
                  FAQ &amp; Policies
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#C5A46D] transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="lg:col-span-5 space-y-4">
            <h4 className="font-serif text-lg font-medium text-[#FAF9F6]">
              Contact &amp; Location
            </h4>
            <ul className="space-y-3.5 text-sm text-[#E9E1D2]/85">
              <li className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[#C5A46D] shrink-0 mt-1" />
                <span>{SITE_CONFIG.address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-[#C5A46D] shrink-0" />
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#C5A46D] transition-colors"
                >
                  WhatsApp: {SITE_CONFIG.whatsappDisplay}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-[#C5A46D] shrink-0" />
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="hover:text-[#C5A46D] transition-colors"
                >
                  {SITE_CONFIG.email}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Camera className="h-4 w-4 text-[#C5A46D] shrink-0" />
                <a
                  href={SITE_CONFIG.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#C5A46D] transition-colors"
                >
                  {SITE_CONFIG.instagramHandle}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-[#E9E1D2]/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#E9E1D2]/70">
          <p>
            &copy; {new Date().getFullYear()} {SITE_CONFIG.name}. All rights reserved.
          </p>
          <p>Website Demo Frontend — Data &amp; harga bersifat placeholder simulasi.</p>
        </div>
      </div>
    </footer>
  );
};
