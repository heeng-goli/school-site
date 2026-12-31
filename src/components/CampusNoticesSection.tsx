import React, { useState } from 'react';
import {
  Calendar,
  Pin,
  Music,
  Trophy,
  Trees,
  Bot,
  Bell,
} from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { formatDate } from '../lib/format';

export const CampusNoticesSection: React.FC = () => {
  const { db } = useSchool();
  const [noticeFilter, setNoticeFilter] = useState<string>('All');

  const publishedNotices = db.notices
    .filter((n) => n.isPublished)
    .filter((n) => noticeFilter === 'All' || n.category === noticeFilter)
    .sort((a, b) => Number(b.isPinned) - Number(a.isPinned));

  const categoryStyles: Record<string, string> = {
    Event: 'bg-[#FEF6E0] text-[#B45309]',
    Circular: 'bg-[#F7EDF4] text-[#5B0E42]',
    Achievement: 'bg-[#EEF1FC] text-[#3B4FC4]',
    Notice: 'bg-[#E6F8F1] text-[#047857]',
    Holiday: 'bg-[#F3E8FF] text-[#6B21A8]',
  };

  const clubs = [
    { icon: Bot, name: 'Robotics & AI Club', desc: 'Hands-on coding & drone prototyping' },
    { icon: Music, name: 'Music & Theater', desc: 'Annual musicals, choir & stagecraft' },
    { icon: Trophy, name: 'Athletics & Aquatics', desc: 'Football, badminton & heated pool' },
    { icon: Trees, name: 'Eco-Stewards', desc: 'Organic garden & solar campus drives' },
  ];

  return (
    <>
      {/* Campus Life Section */}
      <section id="campus-life" className="relative py-20 lg:py-28 bg-white border-y border-[#E6DFEE] overflow-hidden">
        <img
          src="./illustrations/sticker-pen.png"
          alt=""
          aria-hidden="true"
          className="gsap-parallax pointer-events-none hidden xl:block absolute top-14 left-6 w-8 sticker-soft -rotate-12 opacity-75"
          data-speed="35"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6 gsap-reveal">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EEF1FC] text-[#3B4FC4] text-xs font-bold uppercase tracking-wider">
                Beyond Textbooks
              </span>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#1B1124] leading-tight">
                Vibrant campus life where every child shines
              </h2>
              <p className="text-[#5A5266] text-base leading-relaxed">
                From sketching and ceramics to presenting robots at national science fairs, every
                student discovers their spark across 18+ student-led clubs and sports academies.
              </p>

              <div className="grid sm:grid-cols-2 gap-4 pt-2">
                {clubs.map((club) => {
                  const Icon = club.icon;
                  return (
                    <div
                      key={club.name}
                      className="rounded-2xl bg-[#F8F5FC] border border-[#E6DFEE] p-4 hover:shadow-md hover:border-[#5B0E42]/30 transition-all"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#F7EDF4] text-[#5B0E42] flex items-center justify-center mb-3">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="font-bold text-sm text-[#1B1124]">{club.name}</div>
                      <div className="text-xs text-[#5A5266] mt-0.5">{club.desc}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-6 gsap-reveal">
              <div className="rounded-[36px] bg-[#F8F5FC] border border-[#E6DFEE] p-4 sm:p-6 shadow-sm">
                <img
                  src="./illustrations/campus-life.jpg"
                  alt="Cartoon children painting, playing music, and reading books under a blooming tree"
                  className="w-full h-auto object-contain illustration-blend"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Notice Board & Events (Synced Live with Admin Panel) */}
      <section id="notices" className="py-20 lg:py-28 bg-[#F8F5FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 gsap-reveal">
            <div>
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F7EDF4] text-[#5B0E42] text-xs font-bold uppercase tracking-wider">
                <Bell className="w-3.5 h-3.5" />
                Notice Board & Events
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1B1124] mt-3">
                What’s happening at Bloom Field
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {['All', 'Event', 'Circular', 'Notice', 'Achievement'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setNoticeFilter(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    noticeFilter === cat
                      ? 'bg-[#5B0E42] text-white shadow-sm'
                      : 'bg-white border border-[#E6DFEE] text-[#5A5266] hover:border-[#5B0E42]/40'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {publishedNotices.map((notice) => (
              <article
                key={notice.id}
                className="gsap-reveal bg-white border border-[#E6DFEE] rounded-3xl p-6 hover:border-[#5B0E42]/30 hover:-translate-y-1 transition-all shadow-[0_10px_28px_-18px_rgba(91,14,66,0.18)] flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        categoryStyles[notice.category] ?? 'bg-[#F1ECF7] text-[#5B0E42]'
                      }`}
                    >
                      {notice.category}
                    </span>
                    <div className="flex items-center gap-2 text-xs font-medium text-[#5A5266]">
                      {notice.isPinned && (
                        <span className="inline-flex items-center gap-1 text-[#3B4FC4] font-bold">
                          <Pin className="w-3.5 h-3.5" />
                          Pinned
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDate(notice.eventDate)}
                      </span>
                    </div>
                  </div>

                  <h3 className="font-display text-xl font-bold text-[#1B1124] leading-snug">
                    {notice.title}
                  </h3>
                  <p className="text-sm text-[#5A5266] leading-relaxed">{notice.summary}</p>
                </div>
              </article>
            ))}

            {publishedNotices.length === 0 && (
              <div className="md:col-span-2 text-center py-12 bg-white rounded-3xl border border-dashed border-[#D5CADE] text-[#5A5266] text-sm">
                No notices published in this category yet.
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
};
