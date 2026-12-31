import React, { useState } from 'react';
import { CheckCircle2, Sparkles, Compass, FlaskConical, Palette, BookOpenCheck } from 'lucide-react';

const WINGS = [
  {
    id: 'early',
    title: 'Early Bloomers',
    grades: 'Nursery – UKG',
    color: 'bg-[#FEF6E0] text-[#B45309]',
    description:
      'Play-led Montessori foundations where little learners explore language, sensory math, rhythm, storytelling, and kindness in bright sunlit studios.',
    features: [
      'Low 12:1 child-to-educator mentorship',
      'Outdoor sensory garden & music circles',
      'Warm nutritious mid-morning fruit breaks',
      'No heavy backpacks — joyful discovery journals',
    ],
  },
  {
    id: 'primary',
    title: 'Primary Wings',
    grades: 'Classes I – V',
    color: 'bg-[#F7EDF4] text-[#5B0E42]',
    description:
      'Strong literacy and numeracy anchored by curiosity projects, hands-on robotics starters, expressive visual arts, and swimming fundamentals.',
    features: [
      'Interactive smart classrooms & reading dens',
      'Scratch coding & young makers workshops',
      'Foundational Hindi, English & regional culture',
      'House sports, yoga & swimming pool access',
    ],
  },
  {
    id: 'middle',
    title: 'Middle School',
    grades: 'Classes VI – VIII',
    color: 'bg-[#EEF1FC] text-[#3B4FC4]',
    description:
      'Interdisciplinary learning that turns textbook ideas into real-world experiments, debates, design challenges, and community leadership.',
    features: [
      'Dedicated Physics, Bio & Robotics Maker Lab',
      'French, German or Sanskrit third language',
      'Junior MUN, debate & financial literacy clubs',
      'Annual outdoor nature & heritage expeditions',
    ],
  },
  {
    id: 'senior',
    title: 'Senior Secondary',
    grades: 'Classes IX – XII',
    color: 'bg-[#E5ECFA] text-[#1E3A78]',
    description:
      'Focused CBSE board excellence alongside AI tracks, career counseling, Olympiad coaching, and university placement mentorship across Science, Commerce & Humanities.',
    features: [
      'Personalized board exam strategy & mentors',
      'Advanced STEM, Economics & Fine Arts labs',
      'SAT / JEE / NEET / CUET guidance cell',
      'Student-led entrepreneurship & startup incubator',
    ],
  },
];

export const AboutAcademicsSection: React.FC = () => {
  const [activeWingId, setActiveWingId] = useState('primary');
  const activeWing = WINGS.find((w) => w.id === activeWingId) ?? WINGS[0];

  const pillars = [
    { icon: FlaskConical, title: 'Hands-on STEM Labs', desc: 'Build robots, circuits, and science prototypes every week.' },
    { icon: Palette, title: 'Creative Arts Studio', desc: 'Ceramics, watercolor, theater, classical & indie music.' },
    { icon: Compass, title: 'Character & Empathy', desc: 'Mindfulness mornings and eco-campus stewardship.' },
    { icon: BookOpenCheck, title: 'Global Readiness', desc: 'Communication labs, languages & digital citizenship.' },
  ];

  return (
    <>
      {/* About Section with Owl Mascot */}
      <section id="about" className="py-20 lg:py-28 bg-white border-y border-[#E6DFEE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 gsap-reveal">
              <div className="relative rounded-[36px] bg-[#F8F5FC] border border-[#E6DFEE] p-6 sm:p-8 overflow-hidden shadow-sm">
                <div className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-[#FEF6E0]" />
                <div className="absolute -bottom-8 -left-8 w-28 h-28 rounded-full bg-[#F7EDF4]" />
                <img
                  src="./illustrations/owl-mascot.jpg"
                  alt="Wise cartoon owl mascot holding a green sprout on a stack of books"
                  className="relative z-10 w-full max-w-xs mx-auto h-auto object-contain illustration-blend"
                />
                <div className="relative z-10 mt-4 text-center bg-white/90 border border-[#E6DFEE] rounded-2xl px-4 py-3">
                  <div className="font-display font-bold text-[#5B0E42]">Meet Prof. Hoot</div>
                  <div className="text-xs text-[#5A5266]">
                    Our friendly mascot reminding every child to stay curious & kind.
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6 gsap-reveal">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FEF6E0] text-[#B45309] text-xs font-semibold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                Our Philosophy
              </span>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#5B0E42] leading-tight">
                Designed around how children{' '}
                <span className="italic font-normal text-[#3B4FC4]">actually</span> love to learn.
              </h2>
              <p className="text-[#5A5266] text-base sm:text-lg leading-relaxed">
                For over two decades, Bloom Field Public School has paired academic rigor with genuine warmth. We
                believe marks matter, yet curiosity, emotional resilience, and kindness are what help
                students thrive long after graduation.
              </p>

              <div className="grid sm:grid-cols-2 gap-4 pt-2">
                {pillars.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={pillar.title}
                      className="rounded-2xl bg-[#F8F5FC] border border-[#E6DFEE] p-4 flex items-start gap-3.5 hover:border-[#5B0E42]/30 transition-colors"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#5B0E42] text-[#F59E0B] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-sans font-bold text-sm text-[#5B0E42]">{pillar.title}</h3>
                        <p className="text-xs text-[#5A5266] mt-0.5 leading-relaxed">{pillar.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Academics Wings Section */}
      <section id="academics" className="py-20 lg:py-28 bg-[#F8F5FC] relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 gsap-reveal">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F7EDF4] text-[#5B0E42] text-xs font-semibold uppercase tracking-wider">
              Academic Wings
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#5B0E42] mt-4">
              Every stage nurtured with purpose
            </h2>
            <p className="text-[#5A5266] mt-3 text-base">
              Select a school wing below to explore how our curriculum evolves from playful first steps
              to university readiness.
            </p>
          </div>

          {/* Interactive Tabs */}
          <div className="flex flex-wrap justify-center gap-2.5 mb-10 gsap-reveal">
            {WINGS.map((wing) => {
              const active = wing.id === activeWingId;
              return (
                <button
                  key={wing.id}
                  type="button"
                  onClick={() => setActiveWingId(wing.id)}
                  className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 cursor-pointer ${
                    active
                      ? 'bg-[#5B0E42] text-[#F8F5FC] shadow-lg shadow-[#5B0E42]/20 -translate-y-0.5'
                      : 'bg-white border border-[#E6DFEE] text-[#4A4256] hover:bg-[#F1ECF7]'
                  }`}
                >
                  {wing.title}
                  <span className={`ml-2 text-xs ${active ? 'text-[#F59E0B]' : 'text-[#7A7185]'}`}>
                    {wing.grades}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Wing Showcase Card */}
          <div className="gsap-reveal bg-white border border-[#E6DFEE] rounded-[36px] p-6 sm:p-10 lg:p-12 shadow-[0_18px_50px_-24px_rgba(20,61,50,0.16)]">
            <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-6 space-y-5">
                <span className={`inline-block px-3.5 py-1 rounded-full text-xs font-bold ${activeWing.color}`}>
                  {activeWing.grades}
                </span>
                <h3 className="font-display text-3xl sm:text-4xl font-bold text-[#5B0E42]">
                  {activeWing.title}
                </h3>
                <p className="text-[#5A5266] leading-relaxed text-base">{activeWing.description}</p>
                <div className="grid sm:grid-cols-2 gap-3 pt-2">
                  {activeWing.features.map((feat) => (
                    <div
                      key={feat}
                      className="flex items-start gap-2.5 bg-[#F8F5FC] border border-[#E6DFEE]/80 rounded-2xl p-3.5"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#5B0E42] shrink-0 mt-0.5" />
                      <span className="text-xs sm:text-sm font-medium text-[#1B1124]">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="rounded-[28px] bg-[#F8F5FC] border border-[#E6DFEE] p-4 sm:p-6">
                  <img
                    src="./illustrations/teacher-academics.jpg"
                    alt="Cartoon teacher guiding two smiling school children around a science experiment and notebook"
                    className="w-full h-auto object-contain illustration-blend"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
