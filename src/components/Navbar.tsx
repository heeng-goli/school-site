import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ShieldCheck, CreditCard, ArrowUpRight, Sparkles } from 'lucide-react';
import { useSchool } from '../context/SchoolContext';

export const Navbar: React.FC = () => {
  const { db, currentAdmin } = useSchool();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  // Admissions moved right near the front + new Trips link!
  const navLinks = [
    { label: 'Home', href: '#home' },
    { label: 'Admissions', href: '#admissions', badge: 'Open' },
    { label: 'About', href: '#about' },
    { label: 'Academics', href: '#academics' },
    { label: 'Fee Structure', href: '#fee-structure' },
    { label: 'Trips', href: '#trips' },
    { label: 'Notices', href: '#notices' },
  ];

  const handleAnchorClick = (href: string) => {
    setMenuOpen(false);
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Rich Royal Plum Live Announcement Ticker */}
      <div className="bg-gradient-to-r from-[#3D082C] via-[#5B0E42] to-[#3B4FC4] text-white overflow-hidden">
        <div className="py-1.5 flex items-center text-[11px] sm:text-xs font-medium tracking-wide">
          <div className="animate-ticker">
            {[0, 1].map((dup) => (
              <span key={dup} className="flex items-center gap-8 px-6 whitespace-nowrap">
                <span className="inline-flex items-center gap-1.5 text-[#FDE68A] font-bold uppercase tracking-widest text-[10px]">
                  <Sparkles className="w-3 h-3" />
                  Admissions {db.settings.academicSession}
                </span>
                <span>{db.settings.tickerText}</span>
                <span className="text-white/40">•</span>
                <span>Educational Tours & Trips Registrations Live!</span>
                <span className="text-white/40">•</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Main Crisp Pearl Navigation Bar */}
      <div
        className={`relative transition-all duration-300 ${
          scrolled
            ? 'bg-white/92 backdrop-blur-xl shadow-[0_12px_36px_-18px_rgba(91,14,66,0.22)] border-b border-[#E6DFEE]'
            : 'bg-white border-b border-[#F1ECF7]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-6 xl:px-8 h-20 flex items-center justify-between gap-2 xl:gap-4">
          {/* Official School Logo */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleAnchorClick('#home');
            }}
            className="flex items-center gap-2.5 group shrink-0"
          >
            <div className="w-11 h-11 xl:w-12 xl:h-12 rounded-2xl bg-[#F8F5FC] border border-[#E6DFEE] p-1 flex items-center justify-center shadow-sm group-hover:scale-105 group-hover:rotate-2 transition-transform duration-300 shrink-0">
              <img
                src="./logo.png"
                alt="Bloom Field Public School logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="leading-tight">
              <div className="font-display text-sm sm:text-base xl:text-lg font-bold text-[#5B0E42] tracking-tight whitespace-nowrap">
                {db.settings.schoolName}
              </div>
              <div className="text-[10px] font-medium text-[#5A5266] tracking-wide whitespace-nowrap">
                तमसो माँ ज्योतिर्गमय • {db.settings.academicSession}
              </div>
            </div>
          </a>

          {/* Desktop Navigation Pills */}
          <nav className="hidden lg:flex items-center gap-0.5 bg-[#F8F5FC] border border-[#E6DFEE] p-1 rounded-full">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleAnchorClick(link.href);
                }}
                className={`px-2 xl:px-3 py-1.5 rounded-full text-xs xl:text-sm font-semibold whitespace-nowrap transition-all duration-200 inline-flex items-center gap-1.5 ${
                  link.badge
                    ? 'bg-[#F7EDF4] text-[#5B0E42] hover:bg-[#5B0E42] hover:text-white'
                    : 'text-[#4A4256] hover:text-[#5B0E42] hover:bg-white'
                }`}
              >
                {link.label}
                {link.badge && (
                  <span className="hidden xl:inline-block px-1.5 py-0.2 rounded-full bg-[#10B981] text-white text-[9px] font-bold uppercase tracking-wider">
                    {link.badge}
                  </span>
                )}
              </a>
            ))}
          </nav>

          {/* Action Buttons */}
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <a
              href="#pay-fees"
              onClick={(e) => {
                e.preventDefault();
                handleAnchorClick('#pay-fees');
              }}
              className="inline-flex items-center gap-1.5 px-3 xl:px-4 py-2 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-[#1B1124] text-xs xl:text-sm font-bold shadow-md shadow-[#F59E0B]/25 hover:-translate-y-0.5 transition-all whitespace-nowrap"
            >
              <CreditCard className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
              Pay Fees
            </a>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 px-3 xl:px-4 py-2 rounded-full bg-[#5B0E42] text-white text-xs xl:text-sm font-semibold hover:bg-[#7E1B5D] hover:-translate-y-0.5 transition-all shadow-md shadow-[#5B0E42]/20 whitespace-nowrap"
            >
              <ShieldCheck className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-[#FDE68A]" />
              {currentAdmin ? 'Dashboard' : 'Admin'}
              <ArrowUpRight className="w-3.5 h-3.5 opacity-80" />
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="lg:hidden p-2.5 rounded-xl border border-[#E6DFEE] bg-[#F8F5FC] text-[#5B0E42]"
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* GSAP Scroll Progress Bar */}
        <div
          className="scroll-progress-bar h-[3px] w-full origin-left bg-gradient-to-r from-[#5B0E42] via-[#3B4FC4] to-[#10B981]"
          style={{ transform: 'scaleX(0)' }}
        />

        {/* Mobile Drawer */}
        {menuOpen && (
          <div className="lg:hidden bg-white border-t border-[#E6DFEE] px-4 pt-3 pb-6 shadow-2xl">
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleAnchorClick(link.href);
                  }}
                  className={`px-4 py-3 rounded-xl text-sm font-semibold flex items-center justify-between ${
                    link.badge
                      ? 'bg-[#F7EDF4] text-[#5B0E42]'
                      : 'text-[#1B1124] hover:bg-[#F8F5FC]'
                  }`}
                >
                  <span>{link.label}</span>
                  {link.badge && (
                    <span className="px-2 py-0.5 rounded-full bg-[#10B981] text-white text-[10px] font-bold uppercase">
                      {link.badge}
                    </span>
                  )}
                </a>
              ))}
              <div className="grid grid-cols-2 gap-2.5 pt-4 mt-2 border-t border-[#E6DFEE]">
                <a
                  href="#pay-fees"
                  onClick={(e) => {
                    e.preventDefault();
                    handleAnchorClick('#pay-fees');
                  }}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#F59E0B] text-[#1B1124] text-sm font-bold"
                >
                  <CreditCard className="w-4 h-4" />
                  Pay Fees
                </a>
                <Link
                  to="/admin"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-[#5B0E42] text-white text-sm font-semibold"
                >
                  <ShieldCheck className="w-4 h-4 text-[#FDE68A]" />
                  {currentAdmin ? 'Dashboard' : 'Admin Login'}
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
