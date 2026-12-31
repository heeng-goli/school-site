import React, { useState } from 'react';
import { Send, CheckCircle2, Sparkles, CalendarCheck, FileCheck2, Users } from 'lucide-react';
import { useSchool } from '../context/SchoolContext';

export const AdmissionsSection: React.FC = () => {
  const { db, submitAdmissionInquiry } = useSchool();
  const [studentName, setStudentName] = useState('');
  const [parentName, setParentName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [applyingGrade, setApplyingGrade] = useState('Class I');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const steps = [
    {
      icon: FileCheck2,
      title: '1. Submit Inquiry',
      desc: 'Fill this quick form with your child’s preferred grade.',
      tone: 'bg-[#F7EDF4] text-[#5B0E42]',
    },
    {
      icon: CalendarCheck,
      title: '2. Campus Tour',
      desc: 'Walk our classrooms, labs & meet faculty within 48 hrs.',
      tone: 'bg-[#EEF1FC] text-[#3B4FC4]',
    },
    {
      icon: Users,
      title: '3. Enroll & Welcome',
      desc: 'Complete onboarding & get instant student portal access.',
      tone: 'bg-[#E6F8F1] text-[#047857]',
    },
  ];

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !parentName.trim() || !phone.trim()) return;
    submitAdmissionInquiry({
      studentName: studentName.trim(),
      parentName: parentName.trim(),
      email: email.trim() || 'parent@example.com',
      phone: phone.trim(),
      applyingGrade,
      message: message.trim(),
    });
    setStudentName('');
    setParentName('');
    setEmail('');
    setPhone('');
    setMessage('');
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 5000);
  };

  return (
    <section
      id="admissions"
      className="relative py-20 lg:py-24 bg-gradient-to-br from-[#F8F5FC] via-[#FFFFFF] to-[#F7EDF4] border-y border-[#E6DFEE] overflow-hidden"
    >
      {/* Parallax subtle stationery cutouts */}
      <img
        src="./illustrations/sticker-ruler.png"
        alt=""
        aria-hidden="true"
        className="gsap-parallax pointer-events-none hidden xl:block absolute top-14 right-8 w-10 sticker-soft rotate-12 opacity-80"
        data-speed="-40"
      />
      <img
        src="./illustrations/sticker-round-sharpener.png"
        alt=""
        aria-hidden="true"
        className="gsap-parallax pointer-events-none hidden xl:block bottom-10 left-8 w-16 sticker-soft -rotate-6 opacity-85"
        data-speed="30"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Uploaded Student Reading on Books Cutout + Steps */}
          <div className="lg:col-span-5 space-y-6 gsap-reveal">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#10B981]/15 text-[#047857] text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Admissions Open • {db.settings.academicSession}
            </div>

            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#1B1124] leading-tight">
              Start your child’s <span className="text-[#5B0E42]">brightest chapter</span> early.
            </h2>

            <p className="text-sm sm:text-base text-[#5A5266] leading-relaxed">
              Limited seats available for Nursery to Class XII. Early applicants qualify for merit
              scholarships up to 40% and priority school bus routes.
            </p>

            {/* Uploaded transparent student reading cutout */}
            <div className="relative flex justify-center py-2">
              <img
                src="./illustrations/student-reading-stack.png"
                alt="Student reading happily atop a tall stack of green books"
                className="w-60 sm:w-72 h-auto object-contain sticker-shadow animate-bob-slow select-none"
              />
            </div>

            {/* 3 quick steps */}
            <div className="grid sm:grid-cols-3 gap-3">
              {steps.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="bg-white border border-[#E6DFEE] rounded-2xl p-3.5 shadow-sm"
                  >
                    <div className={`w-8 h-8 rounded-xl ${step.tone} flex items-center justify-center mb-2`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="font-bold text-xs text-[#1B1124]">{step.title}</div>
                    <div className="text-[11px] text-[#5A5266] mt-0.5 leading-snug">{step.desc}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Crisp Modern Admission Inquiry Card */}
          <div className="lg:col-span-7 gsap-reveal">
            <form
              onSubmit={handleInquirySubmit}
              className="relative bg-white border border-[#E6DFEE] rounded-[32px] p-6 sm:p-9 shadow-[0_24px_60px_-28px_rgba(91,14,66,0.25)] space-y-4"
            >
              {/* Top accent bar */}
              <div className="absolute top-0 inset-x-0 h-2 rounded-t-[32px] bg-gradient-to-r from-[#5B0E42] via-[#3B4FC4] to-[#10B981]" />

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div>
                  <h3 className="font-display text-2xl font-bold text-[#1B1124]">
                    Book a Campus Tour & Inquiry
                  </h3>
                  <p className="text-xs text-[#5A5266] mt-0.5">
                    Every submission reaches our Admin Admissions Desk instantaneously.
                  </p>
                </div>
                {submitted && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#047857] bg-[#E6F8F1] px-3 py-1 rounded-full">
                    <CheckCircle2 className="w-4 h-4" />
                    Submitted!
                  </span>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-bold text-[#4A4256] mb-1.5">
                    Student’s Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="e.g. Riya Malhotra"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F8F5FC] border border-[#E6DFEE] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5B0E42]/20 focus:border-[#5B0E42]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4A4256] mb-1.5">
                    Parent / Guardian Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={parentName}
                    onChange={(e) => setParentName(e.target.value)}
                    placeholder="e.g. Amit Malhotra"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F8F5FC] border border-[#E6DFEE] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5B0E42]/20 focus:border-[#5B0E42]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4A4256] mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F8F5FC] border border-[#E6DFEE] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5B0E42]/20 focus:border-[#5B0E42]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#4A4256] mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="parent@email.com"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F8F5FC] border border-[#E6DFEE] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5B0E42]/20 focus:border-[#5B0E42]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4A4256] mb-1.5">
                  Applying for Grade
                </label>
                <select
                  value={applyingGrade}
                  onChange={(e) => setApplyingGrade(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F8F5FC] border border-[#E6DFEE] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5B0E42]/20 focus:border-[#5B0E42]"
                >
                  {[
                    'Nursery', 'LKG', 'UKG',
                    'Class I', 'Class II', 'Class III', 'Class IV', 'Class V',
                    'Class VI', 'Class VII', 'Class VIII',
                    'Class IX', 'Class X', 'Class XI', 'Class XII',
                  ].map((grade) => (
                    <option key={grade} value={grade}>{grade}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4A4256] mb-1.5">
                  Questions or Preferred Tour Time
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share transport route preferences, scholarship queries, or visit timings..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F8F5FC] border border-[#E6DFEE] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5B0E42]/20 focus:border-[#5B0E42] resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-gradient-to-r from-[#5B0E42] via-[#7E1B5D] to-[#3B4FC4] text-white font-bold text-sm sm:text-base hover:opacity-95 shadow-lg shadow-[#5B0E42]/25 hover:-translate-y-0.5 transition-all cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Submit Admission Inquiry
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#5A5266]">
                <span>📞 {db.settings.phone}</span>
                <span>✉️ {db.settings.email}</span>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
