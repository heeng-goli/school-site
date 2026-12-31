import React from 'react';
import {
  ArrowRight,
  CreditCard,
  Sparkles,
  Award,
  Users,
  BookOpen,
  GraduationCap,
  Compass,
} from 'lucide-react';
import { useSchool } from '../context/SchoolContext';

export const HeroSection: React.FC = () => {
  const { db } = useSchool();

  const stats = [
    { icon: Users, value: '1850', suffix: '+', label: 'Happy Students', color: 'bg-[#F7EDF4] text-[#5B0E42]' },
    { icon: GraduationCap, value: '98', suffix: '%', label: 'Board Distinction', color: 'bg-[#EEF1FC] text-[#3B4FC4]' },
    { icon: BookOpen, value: '112', suffix: '', label: 'Expert Mentors', color: 'bg-[#FEF6E0] text-[#B45309]' },
    { icon: Award, value: '22', suffix: ' Yrs', label: 'Academic Legacy', color: 'bg-[#E6F8F1] text-[#047857]' },
  ];

  const scrollTo = (id: string) => {
    document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="home" className="relative overflow-hidden bg-white modern-grid pt-10 pb-16 lg:pt-16 lg:pb-24">
      {/* Vibrant modern radial glows matching the Royal Plum logo */}
      <div className="pointer-events-none absolute -top-28 -left-24 w-[420px] h-[420px] rounded-full bg-[#F7EDF4] blur-3xl opacity-90" />
      <div className="pointer-events-none absolute top-10 right-0 w-[440px] h-[440px] rounded-full bg-[#EEF1FC] blur-3xl opacity-80" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 w-80 h-80 rounded-full bg-[#FEF6E0] blur-3xl opacity-70" />

      {/* Subtle Parallax Stationery Stickers on Hero Corners */}
      <img
        src="./illustrations/sticker-pencil-diag.png"
        alt=""
        aria-hidden="true"
        className="hero-sticker gsap-parallax pointer-events-none hidden lg:block absolute top-10 left-8 w-20 sticker-soft -rotate-12 opacity-90"
        data-speed="-35"
      />
      <img
        src="./illustrations/sticker-eraser.png"
        alt=""
        aria-hidden="true"
        className="hero-sticker gsap-parallax pointer-events-none hidden lg:block absolute bottom-44 left-12 w-16 sticker-soft rotate-6 opacity-90"
        data-speed="28"
      />
      <img
        src="./illustrations/sticker-scissors.png"
        alt=""
        aria-hidden="true"
        className="hero-sticker gsap-parallax pointer-events-none hidden xl:block absolute top-12 right-12 w-16 sticker-soft rotate-12 opacity-85"
        data-speed="-42"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Copy Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="hero-stagger inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F7EDF4] border border-[#E5CFE0] text-[#5B0E42] text-xs font-bold tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span>{db.settings.affiliationCode} • Admissions {db.settings.academicSession} Open</span>
            </div>

            <h1 className="hero-stagger font-display text-4xl sm:text-5xl lg:text-[3.7rem] font-extrabold text-[#1B1124] leading-[1.06] tracking-tight">
              Bright minds, bold{' '}
              <span className="text-gradient-brand">imagination</span> & joyful growth.
            </h1>

            <p className="hero-stagger text-base sm:text-lg text-[#5A5266] max-w-xl leading-relaxed">
              Welcome to <strong className="text-[#5B0E42]">{db.settings.schoolName}</strong> —
              where timeless values meet modern STEM learning, unforgettable educational trips,
              transparent fee structures, and effortless online payments.
            </p>

            {/* Primary CTAs */}
            <div className="hero-stagger flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => scrollTo('#admissions')}
                className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#5B0E42] to-[#7E1B5D] text-white text-sm sm:text-base font-bold shadow-lg shadow-[#5B0E42]/25 hover:-translate-y-0.5 transition-all cursor-pointer"
              >
                Apply for Admission
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() => scrollTo('#pay-fees')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#FEF6E0] border border-[#F59E0B]/50 text-[#1B1124] text-sm sm:text-base font-bold hover:bg-[#FDE68A]/70 transition-all cursor-pointer"
              >
                <CreditCard className="w-4 h-4 text-[#B45309]" />
                Pay Fees Online
              </button>

              <button
                type="button"
                onClick={() => scrollTo('#trips')}
                className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-bold text-[#3B4FC4] hover:text-[#5B0E42] transition-colors cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                Explore Trips
              </button>
            </div>

            {/* Trust Highlights */}
            <div className="hero-stagger flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-semibold text-[#5A5266]">
              <span className="inline-flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#5B0E42]" />
                Nursery – Class XII
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                100% Digital Receipts
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#3B4FC4]" />
                Annual Tours & Camps
              </span>
            </div>
          </div>

          {/* Right Dynamic Visual Stage with Transparent Cutout + Floating Stickers */}
          <div className="lg:col-span-6 relative">
            <div className="hero-visual relative max-w-xl mx-auto">
              {/* Soft geometric glass halo */}
              <div className="relative rounded-[44px] bg-gradient-to-br from-[#F7EDF4] via-[#EEF1FC] to-[#E6F8F1] p-6 sm:p-10 border border-[#E6DFEE] shadow-[0_28px_70px_-30px_rgba(91,14,66,0.28)]">
                {/* Main uploaded transparent cutout: Isometric Academics Growth */}
                <img
                  src="./illustrations/growth-academics-iso.png"
                  alt="Isometric open book with growth chart, graduation cap, pencil, plant sprout, and scroll"
                  className="relative z-10 w-full h-auto object-contain sticker-shadow hero-float select-none"
                />

                {/* Cute Backpack sticker peeking bottom-left */}
                <img
                  src="./illustrations/sticker-backpack.png"
                  alt="School backpack illustration"
                  className="hero-chip absolute -bottom-7 -left-4 sm:-left-8 w-20 sm:w-28 z-20 sticker-shadow animate-bob-slow select-none"
                />

                {/* Cute Notebook sticker peeking top-right */}
                <img
                  src="./illustrations/sticker-notebook.png"
                  alt="School notebook illustration"
                  className="hero-chip absolute -top-6 -right-3 sm:-right-7 w-16 sm:w-24 z-20 sticker-shadow rotate-6 select-none"
                />
              </div>

              {/* Floating Data Card */}
              <div className="hero-chip absolute -bottom-5 right-3 sm:right-6 z-30 bg-white/95 backdrop-blur-md border border-[#E6DFEE] rounded-2xl px-4 py-3 shadow-[0_16px_36px_-12px_rgba(59,14,66,0.24)] flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#5B0E42] to-[#3B4FC4] text-white flex items-center justify-center font-bold text-sm">
                  ★
                </div>
                <div>
                  <div className="text-xs font-bold text-[#1B1124]">Top-Rated CBSE Campus</div>
                  <div className="text-[11px] text-[#10B981] font-semibold">
                    98% Board Distinction
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Animated School Stats Bar */}
        <div className="mt-16 lg:mt-20 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="gsap-reveal bg-white border border-[#E6DFEE] rounded-3xl p-5 shadow-[0_8px_28px_-16px_rgba(91,14,66,0.16)] hover:-translate-y-1.5 hover:border-[#5B0E42]/30 transition-all duration-300 flex items-center gap-4"
              >
                <div className={`w-12 h-12 rounded-2xl ${stat.color} flex items-center justify-center shrink-0`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#1B1124] tabular-nums">
                    <span className="gsap-counter" data-target={stat.value}>
                      {stat.value}
                    </span>
                    <span className="text-[#5B0E42]">{stat.suffix}</span>
                  </div>
                  <div className="text-xs sm:text-sm font-medium text-[#5A5266]">{stat.label}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
