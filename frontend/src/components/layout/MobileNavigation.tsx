import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ArrowRight, Phone, Mail } from 'lucide-react';
import { SITE_CONFIG } from '../../data/siteConfig';

export interface NavItem {
  label: string;
  to: string;
}

interface MobileNavigationProps {
  isOpen: boolean;
  onClose: () => void;
  navItems: NavItem[];
}

export const MobileNavigation: React.FC<MobileNavigationProps> = ({
  isOpen,
  onClose,
  navItems,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#292D2B]/50 backdrop-blur-sm lg:hidden"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-xs bg-[#FAF9F6] shadow-2xl flex flex-col justify-between p-6 lg:hidden"
          >
            <div>
              <div className="flex items-center justify-between border-b border-[#E9E1D2] pb-5">
                <div>
                  <p className="font-serif text-xl font-semibold text-[#244A3C]">
                    {SITE_CONFIG.name}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup menu"
                  className="rounded-full p-2 text-[#244A3C] hover:bg-[#E9E1D2]/60 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="mt-6 flex flex-col gap-1">
                {navItems.map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={onClose}
                    className="flex items-center justify-between rounded-xl px-3 py-3 text-base font-medium text-[#292D2B] hover:bg-[#E9E1D2]/50 hover:text-[#244A3C] transition-colors"
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="h-4 w-4 text-[#C5A46D]" />
                  </Link>
                ))}
                <Link
                  to="/faq"
                  onClick={onClose}
                  className="flex items-center justify-between rounded-xl px-3 py-3 text-base font-medium text-[#292D2B] hover:bg-[#E9E1D2]/50 hover:text-[#244A3C] transition-colors"
                >
                  <span>FAQ</span>
                  <ArrowRight className="h-4 w-4 text-[#C5A46D]" />
                </Link>
              </nav>
            </div>

            <div className="space-y-4 border-t border-[#E9E1D2] pt-5">
              <div className="space-y-2 text-xs text-[#777D77]">
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-[#244A3C]" />
                  <span>{SITE_CONFIG.whatsappDisplay}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-[#244A3C]" />
                  <span>{SITE_CONFIG.email}</span>
                </div>
              </div>
              <Link
                to="/booking"
                onClick={onClose}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#244A3C] px-6 py-3.5 text-sm font-semibold tracking-wider text-[#FAF9F6] uppercase transition-colors hover:bg-[#1A362C]"
              >
                Book Now
              </Link>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
