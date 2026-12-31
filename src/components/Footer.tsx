import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Database, CreditCard } from 'lucide-react';
import { useSchool } from '../context/SchoolContext';

export const Footer: React.FC = () => {
  const { db, dataMode } = useSchool();

  return (
    <footer className="bg-[#3D082C] text-[#F8F5FC] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-13 h-13 rounded-2xl bg-white p-1.5 flex items-center justify-center shadow-md shrink-0">
                <img
                  src="./logo.png"
                  alt="Bloom Field Public School logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <div className="font-display text-xl font-bold leading-tight">
                  {db.settings.schoolName}
                </div>
                <div className="text-xs text-[#D8A7CB] mt-0.5">{db.settings.affiliationCode}</div>
              </div>
            </div>
            <p className="text-sm text-[#F7EDF4]/80 max-w-sm leading-relaxed">
              {db.settings.tagline} Building thoughtful, creative, and compassionate learners for a
              brighter tomorrow.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[11px] text-[#F7EDF4]">
                <Database className="w-3.5 h-3.5 text-[#D8A7CB]" />
                {dataMode === 'supabase' ? 'Supabase Connected' : 'Supabase-Ready Schema'}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[11px] text-[#F7EDF4]">
                <CreditCard className="w-3.5 h-3.5 text-[#F59E0B]" />
                Razorpay Ready
              </span>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <div className="text-xs font-bold uppercase tracking-widest text-[#F59E0B]">Explore</div>
            <ul className="space-y-2 text-sm text-[#F7EDF4]/85">
              <li><a href="#admissions" className="hover:text-white transition-colors">Admissions</a></li>
              <li><a href="#about" className="hover:text-white transition-colors">About & Philosophy</a></li>
              <li><a href="#academics" className="hover:text-white transition-colors">Academic Wings</a></li>
              <li><a href="#fee-structure" className="hover:text-white transition-colors">Fee Structure</a></li>
              <li><a href="#trips" className="hover:text-white transition-colors">Tours & Trips</a></li>
              <li><a href="#pay-fees" className="hover:text-white transition-colors">Pay Fees Online</a></li>
              <li><a href="#notices" className="hover:text-white transition-colors">Notices & Events</a></li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <div className="text-xs font-bold uppercase tracking-widest text-[#F59E0B]">
              Contact & Portal
            </div>
            <p className="text-sm text-[#F7EDF4]/85">{db.settings.address}</p>
            <p className="text-sm text-[#F7EDF4]/85">{db.settings.phone}</p>
            <p className="text-sm text-[#F7EDF4]/85">{db.settings.email}</p>
            <Link
              to="/admin"
              className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-[#F59E0B]" />
              Open Admin Control Panel
            </Link>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#D8A7CB]">
          <div>© {new Date().getFullYear()} {db.settings.schoolName}. All rights reserved.</div>
          <div>Academic Session {db.settings.academicSession} • Crafted with care</div>
        </div>
      </div>
    </footer>
  );
};
