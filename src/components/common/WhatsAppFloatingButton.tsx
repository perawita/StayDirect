import React from 'react';
import { MessageCircle } from 'lucide-react';
import { SITE_CONFIG } from '../../data/siteConfig';

export const WhatsAppFloatingButton: React.FC = () => {
  const waUrl = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    'Halo Villa Gesing Mas, saya ingin bertanya mengenai ketersediaan kamar.'
  )}`;

  return (
    <a
      href={waUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Hubungi via WhatsApp"
      className="fixed bottom-6 right-5 z-40 group flex items-center gap-2.5 rounded-full bg-[#244A3C] px-4 py-3 text-[#FAF9F6] shadow-xl border border-[#C5A46D]/40 transition-all duration-300 hover:bg-[#1A362C] hover:scale-105"
    >
      <MessageCircle className="h-5 w-5 text-[#C5A46D]" />
      <span className="hidden sm:inline text-xs font-semibold tracking-wider uppercase">
        Concierge
      </span>
    </a>
  );
};
