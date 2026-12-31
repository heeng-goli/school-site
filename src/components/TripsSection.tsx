import React, { useState } from 'react';
import {
  Compass,
  MapPin,
  Calendar,
  Clock,
  Users,
  CheckCircle2,
  X,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { SchoolTrip, TripCategory } from '../types';
import { formatINR } from '../lib/format';

export const TripsSection: React.FC = () => {
  const { db, reserveTripSeat } = useSchool();
  const [filter, setFilter] = useState<'All' | TripCategory>('All');
  const [bookingTrip, setBookingTrip] = useState<SchoolTrip | null>(null);
  const [studentName, setStudentName] = useState('');
  const [parentPhone, setParentPhone] = useState('');

  const publishedTrips = db.trips
    .filter((t) => t.isPublished)
    .filter((t) => filter === 'All' || t.category === filter);

  const accentMap = {
    plum: {
      chip: 'bg-[#F7EDF4] text-[#5B0E42]',
      bar: 'from-[#5B0E42] to-[#9333EA]',
      btn: 'bg-[#5B0E42] hover:bg-[#7E1B5D]',
    },
    indigo: {
      chip: 'bg-[#EEF1FC] text-[#3B4FC4]',
      bar: 'from-[#3B4FC4] to-[#0EA5E9]',
      btn: 'bg-[#3B4FC4] hover:bg-[#2F3FA3]',
    },
    saffron: {
      chip: 'bg-[#FEF6E0] text-[#B45309]',
      bar: 'from-[#F59E0B] to-[#EA580C]',
      btn: 'bg-[#D97706] hover:bg-[#B45309]',
    },
    mint: {
      chip: 'bg-[#E6F8F1] text-[#047857]',
      bar: 'from-[#10B981] to-[#0D9488]',
      btn: 'bg-[#059669] hover:bg-[#047857]',
    },
  };

  const handleReserve = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingTrip || !studentName.trim() || !parentPhone.trim()) return;
    reserveTripSeat(bookingTrip.id, studentName.trim(), parentPhone.trim());
    setStudentName('');
    setParentPhone('');
    setBookingTrip(null);
  };

  return (
    <section
      id="trips"
      className="relative py-20 lg:py-28 bg-gradient-to-b from-[#FFFFFF] via-[#F8F5FC] to-[#FFFFFF] border-y border-[#E6DFEE] overflow-hidden"
    >
      {/* Ambient glow */}
      <div className="pointer-events-none absolute top-0 left-1/4 w-96 h-96 rounded-full bg-[#FEF6E0]/70 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-10 w-96 h-96 rounded-full bg-[#EEF1FC]/80 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Header Row with Trips Bus Illustration */}
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center mb-14">
          <div className="lg:col-span-6 space-y-5 gsap-reveal">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EEF1FC] text-[#3B4FC4] text-xs font-bold uppercase tracking-wider">
              <Compass className="w-3.5 h-3.5" />
              Tours & Educational Trips
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#1B1124] leading-tight">
              Learning that travels <span className="text-gradient-brand">beyond classrooms</span>
            </h2>
            <p className="text-[#5A5266] text-base leading-relaxed">
              Every academic year we curate safe, faculty-escorted day excursions, heritage tours,
              science museum visits, and eco-adventure camps so students experience history, nature,
              and teamwork firsthand.
            </p>

            {/* Filter Pills */}
            <div className="flex flex-wrap gap-2 pt-1">
              {(['All', 'Science & Space', 'Heritage Tour', 'Nature Camp', 'Day Excursion'] as const).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilter(cat)}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      filter === cat
                        ? 'bg-[#5B0E42] text-white shadow-md shadow-[#5B0E42]/20'
                        : 'bg-white border border-[#E6DFEE] text-[#5A5266] hover:border-[#5B0E42]/40'
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="lg:col-span-6 relative gsap-reveal">
            <div className="relative flex justify-center">
              <img
                src="./illustrations/trips-bus.png"
                alt="Cheerful saffron school bus with students heading toward mountains and heritage monument"
                className="w-full max-w-lg h-auto object-contain sticker-shadow hero-float select-none"
              />
              <img
                src="./illustrations/sticker-backpack.png"
                alt=""
                aria-hidden="true"
                className="gsap-parallax hidden sm:block absolute -bottom-2 -right-2 w-20 sticker-shadow rotate-12"
                data-speed="-25"
              />
            </div>
          </div>
        </div>

        {/* Trips Cards Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {publishedTrips.map((trip) => {
            const theme = accentMap[trip.accentColor] ?? accentMap.plum;
            const seatPct = Math.round(((trip.totalSeats - trip.seatsLeft) / trip.totalSeats) * 100);
            return (
              <article
                key={trip.id}
                className="gsap-reveal group bg-white border border-[#E6DFEE] rounded-[30px] overflow-hidden shadow-[0_14px_40px_-24px_rgba(91,14,66,0.22)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className={`h-2 w-full bg-gradient-to-r ${theme.bar}`} />
                  <div className="p-6 sm:p-7 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${theme.chip}`}>
                        {trip.category}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#047857] bg-[#E6F8F1] px-2.5 py-1 rounded-full">
                        <Sparkles className="w-3 h-3" />
                        {trip.seatsLeft} seats left
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-[#1B1124] group-hover:text-[#5B0E42] transition-colors">
                        {trip.title}
                      </h3>
                      <p className="text-sm text-[#5A5266] mt-2 leading-relaxed">
                        {trip.description}
                      </p>
                    </div>

                    {/* Metadata Grid */}
                    <div className="grid grid-cols-2 gap-2.5 text-xs text-[#4A4256] bg-[#F8F5FC] rounded-2xl p-3.5 border border-[#E6DFEE]/70">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-[#5B0E42] shrink-0" />
                        <span className="truncate font-medium">{trip.destination}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-[#3B4FC4] shrink-0" />
                        <span className="font-medium">{trip.dateLabel}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                        <span className="truncate font-medium">{trip.duration}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-3.5 h-3.5 text-[#047857] shrink-0" />
                        <span className="font-medium">{trip.eligibleGrades}</span>
                      </div>
                    </div>

                    {/* Highlights */}
                    <div className="flex flex-wrap gap-2">
                      {trip.highlights.map((h) => (
                        <span
                          key={h}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4A4256] bg-white border border-[#E6DFEE] px-2.5 py-1 rounded-full"
                        >
                          <CheckCircle2 className="w-3 h-3 text-[#10B981]" />
                          {h}
                        </span>
                      ))}
                    </div>

                    {/* Seat progress */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-semibold text-[#5A5266]">
                        <span>Booking Progress</span>
                        <span>{seatPct}% filled</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#F1ECF7] overflow-hidden">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r ${theme.bar}`}
                          style={{ width: `${seatPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Price & CTA */}
                <div className="px-6 sm:px-7 py-4 bg-[#F8F5FC] border-t border-[#E6DFEE] flex items-center justify-between gap-4">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider font-bold text-[#7A7185]">
                      All-Inclusive Fee
                    </div>
                    <div className="font-mono text-xl font-bold text-[#1B1124]">
                      {formatINR(trip.feePerStudent)}
                      <span className="text-xs font-sans font-medium text-[#5A5266]"> /student</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={trip.seatsLeft <= 0}
                    onClick={() => setBookingTrip(trip)}
                    className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-white text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer disabled:opacity-50 ${theme.btn}`}
                  >
                    {trip.seatsLeft > 0 ? (
                      <>
                        Reserve Seat
                        <ArrowRight className="w-4 h-4" />
                      </>
                    ) : (
                      'Sold Out'
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Trip Reservation Modal */}
      {bookingTrip && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-[#1B1124]/65 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-[28px] overflow-hidden shadow-2xl border border-[#E6DFEE]">
            <div className="bg-gradient-to-r from-[#5B0E42] to-[#3B4FC4] text-white p-5 flex items-start justify-between">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-[#FDE68A]">
                  Reserve Educational Trip Seat
                </div>
                <h3 className="font-display text-lg font-bold mt-1">{bookingTrip.title}</h3>
                <p className="text-xs text-white/80 mt-0.5">
                  {bookingTrip.dateLabel} • {formatINR(bookingTrip.feePerStudent)}/student
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBookingTrip(null)}
                className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleReserve} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#4A4256] mb-1.5">
                  Student’s Name *
                </label>
                <input
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="e.g. Aarav Sharma"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F8F5FC] border border-[#E6DFEE] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5B0E42]/20"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4A4256] mb-1.5">
                  Parent Contact Number *
                </label>
                <input
                  type="tel"
                  required
                  value={parentPhone}
                  onChange={(e) => setParentPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F8F5FC] border border-[#E6DFEE] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5B0E42]/20"
                />
              </div>
              <p className="text-[11px] text-[#5A5266] bg-[#FEF6E0] border border-[#F59E0B]/30 rounded-xl p-3">
                Confirming holds a provisional seat and sends your request straight to the Admin
                Tour Desk. Payment consent form is shared by the class teacher.
              </p>
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#5B0E42] text-white font-bold text-sm hover:bg-[#7E1B5D] transition-colors cursor-pointer shadow-lg"
              >
                Confirm Seat Reservation
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
