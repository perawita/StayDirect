import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, ChevronDown } from 'lucide-react';
import { useScrollPosition } from '../../hooks/useScrollPosition';
import { MobileNavigation, type NavItem } from './MobileNavigation';
import { SITE_CONFIG } from '../../data/siteConfig';

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Accommodation', to: '/accommodation' },
  { label: 'Facilities', to: '/#facilities' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Location', to: '/#location' },
  { label: 'Contact', to: '/contact' },
  { label: 'Admin', to: '/admin' },
];

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const scrollY = useScrollPosition();
  const { pathname } = useLocation();

  const isHomePage = pathname === '/';
  const isTransparent = isHomePage && scrollY < 60;

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isTransparent
            ? 'bg-gradient-to-b from-[#1A362C]/70 to-transparent py-5 text-[#FAF9F6]'
            : 'bg-[#FAF9F6]/95 backdrop-blur-md shadow-sm border-b border-[#E9E1D2] py-3.5 text-[#292D2B]'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
                isTransparent
                  ? 'border-[#C5A46D] bg-[#244A3C]/60 text-[#FAF9F6]'
                  : 'border-[#244A3C] bg-[#244A3C] text-[#FAF9F6]'
              }`}
            >
              <span className="font-serif text-lg font-semibold tracking-wider text-[#C5A46D]">
                GM
              </span>
            </div>
            <div className="leading-tight">
              <span
                className={`block font-serif text-lg sm:text-xl font-semibold tracking-tight ${
                  isTransparent ? 'text-[#FAF9F6]' : 'text-[#244A3C]'
                }`}
              >
                {SITE_CONFIG.name}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-7">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.to === pathname ||
                (item.to !== '/' && !item.to.includes('#') && pathname.startsWith(item.to));

              if (item.label === 'About') {
                return (
                  <div
                    key={item.label}
                    className="relative"
                    onMouseEnter={() => setDropdownOpen(true)}
                    onMouseLeave={() => setDropdownOpen(false)}
                  >
                    <Link
                      to={item.to}
                      className={`inline-flex items-center gap-1 text-sm font-medium transition-colors ${
                        isTransparent
                          ? 'text-[#FAF9F6]/90 hover:text-[#C5A46D]'
                          : isActive
                            ? 'text-[#244A3C] font-semibold'
                            : 'text-[#292D2B] hover:text-[#244A3C]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                    </Link>
                    {dropdownOpen && (
                      <div className="absolute left-0 top-full pt-2 w-44">
                        <div className="rounded-xl border border-[#E9E1D2] bg-[#FAF9F6] p-1.5 shadow-xl text-[#292D2B]">
                          <Link
                            to="/about"
                            onClick={() => setDropdownOpen(false)}
                            className="block rounded-lg px-3 py-2 text-sm hover:bg-[#E9E1D2]/50 hover:text-[#244A3C] transition-colors"
                          >
                            Tentang Villa
                          </Link>
                          <Link
                            to="/faq"
                            onClick={() => setDropdownOpen(false)}
                            className="block rounded-lg px-3 py-2 text-sm hover:bg-[#E9E1D2]/50 hover:text-[#244A3C] transition-colors"
                          >
                            FAQ &amp; Kebijakan
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`text-sm font-medium transition-colors relative py-1 ${
                    isTransparent
                      ? 'text-[#FAF9F6]/90 hover:text-[#C5A46D]'
                      : isActive
                        ? 'text-[#244A3C] font-semibold'
                        : 'text-[#292D2B] hover:text-[#244A3C]'
                  }`}
                >
                  {item.label}
                  {isActive && !isTransparent && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-[#C5A46D]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <Link
              to="/booking"
              className={`hidden sm:inline-flex items-center justify-center rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] transition-all duration-300 ${
                isTransparent
                  ? 'bg-[#C5A46D] text-[#1A362C] hover:bg-[#FAF9F6]'
                  : 'bg-[#244A3C] text-[#FAF9F6] hover:bg-[#1A362C] shadow-sm'
              }`}
            >
              Book Now
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka menu navigasi"
              className={`lg:hidden rounded-full p-2.5 transition-colors ${
                isTransparent
                  ? 'text-[#FAF9F6] hover:bg-white/10'
                  : 'text-[#244A3C] hover:bg-[#E9E1D2]/60'
              }`}
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      <MobileNavigation
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        navItems={NAV_ITEMS}
      />
    </>
  );
};
