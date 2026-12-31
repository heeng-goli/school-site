import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Navbar } from '../components/Navbar';
import { HeroSection } from '../components/HeroSection';
import { AdmissionsSection } from '../components/AdmissionsSection';
import { AboutAcademicsSection } from '../components/AboutAcademicsSection';
import { FeeStructureSection } from '../components/FeeStructureSection';
import { StudentPaymentPortal } from '../components/StudentPaymentPortal';
import { TripsSection } from '../components/TripsSection';
import { CampusNoticesSection } from '../components/CampusNoticesSection';
import { Footer } from '../components/Footer';

gsap.registerPlugin(ScrollTrigger);

export const HomePage: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !containerRef.current) return;

    const ctx = gsap.context(() => {
      // 1. Top reading scroll progress bar
      gsap.to('.scroll-progress-bar', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.25,
        },
      });

      // 2. Hero staggered entrance choreography
      gsap.from('.hero-stagger', {
        y: 30,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.hero-visual', {
        scale: 0.92,
        y: 18,
        opacity: 0,
        duration: 0.88,
        delay: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.hero-chip', {
        y: 22,
        opacity: 0,
        scale: 0.8,
        rotation: -6,
        duration: 0.65,
        stagger: 0.13,
        delay: 0.42,
        ease: 'back.out(1.9)',
        clearProps: 'transform,opacity',
      });

      // 3. Playful sticker pop-in on load
      gsap.from('.hero-sticker', {
        scale: 0,
        opacity: 0,
        rotation: -18,
        duration: 0.7,
        stagger: 0.12,
        delay: 0.55,
        ease: 'back.out(2)',
        clearProps: 'opacity',
      });

      // 4. Gentle continuous float on main hero & trips visuals
      gsap.to('.hero-float', {
        y: -11,
        duration: 3.1,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      // 5. Continuous parallax scroll on floating stationery stickers
      gsap.utils.toArray<HTMLElement>('.gsap-parallax').forEach((el) => {
        const speed = Number(el.dataset.speed || '-30');
        gsap.to(el, {
          y: speed,
          rotation: speed > 0 ? 8 : -8,
          ease: 'none',
          scrollTrigger: {
            trigger: el.closest('section') || el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.9,
          },
        });
      });

      // 6. Scroll-triggered crisp reveal for all sections/cards
      gsap.utils.toArray<HTMLElement>('.gsap-reveal').forEach((el) => {
        gsap.from(el, {
          y: 30,
          opacity: 0,
          scale: 0.985,
          duration: 0.68,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 98%',
            once: true,
          },
        });
      });

      // 7. Animated numeric counters (run immediately if already in viewport)
      gsap.utils.toArray<HTMLElement>('.gsap-counter').forEach((counter) => {
        const target = Number(counter.dataset.target || '0');
        const state = { val: 0 };
        const rect = counter.getBoundingClientRect();
        const inViewNow = rect.top < window.innerHeight * 1.05;
        const tweenConfig: gsap.TweenVars = {
          val: target,
          duration: 1.35,
          delay: inViewNow ? 0.35 : 0,
          ease: 'power2.out',
          onUpdate: () => {
            counter.textContent = Math.round(state.val).toLocaleString('en-IN');
          },
        };
        if (!inViewNow) {
          tweenConfig.scrollTrigger = {
            trigger: counter,
            start: 'top 95%',
            once: true,
          };
        }
        gsap.to(state, tweenConfig);
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <AdmissionsSection />
        <AboutAcademicsSection />
        <FeeStructureSection />
        <StudentPaymentPortal />
        <TripsSection />
        <CampusNoticesSection />
      </main>
      <Footer />
    </div>
  );
};
