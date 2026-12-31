import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Lock, Mail, ShieldCheck, AlertCircle, Camera } from 'lucide-react';
import { useSchool } from '../../context/SchoolContext';
import { AdminAvatar } from './AdminAvatar';
import { roleLabel } from '../../lib/format';

export const AdminLoginView: React.FC = () => {
  const { db, loginAdmin, dataMode } = useSchool();
  const [email, setEmail] = useState('admin@bloomacademy.edu.in');
  const [password, setPassword] = useState('bloom123');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const matchedAdmin = useMemo(
    () => db.adminUsers.find((u) => u.email.toLowerCase() === email.trim().toLowerCase()) ?? null,
    [db.adminUsers, email]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await loginAdmin(email, password);
    setLoading(false);
    if (!res.ok) {
      setError(res.error ?? 'Sign-in failed');
    }
  };

  const quickFill = (roleEmail: string, rolePass: string) => {
    setEmail(roleEmail);
    setPassword(rolePass);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#F8F5FC] modern-grid flex flex-col">
      {/* Top bar */}
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#5B0E42] hover:text-[#3B4FC4] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to School Website
        </Link>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E6DFEE] text-xs font-semibold text-[#5A5266]">
          <span
            className={`w-2 h-2 rounded-full ${
              dataMode === 'supabase' ? 'bg-emerald-500' : 'bg-[#F59E0B]'
            }`}
          />
          {dataMode === 'supabase' ? 'Supabase Auth Active' : 'Local Demo Auth (Supabase Ready)'}
        </span>
      </div>

      {/* Main Split Card */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-4xl bg-white border border-[#E6DFEE] rounded-[36px] overflow-hidden shadow-[0_24px_70px_-30px_rgba(91,14,66,0.28)] grid md:grid-cols-12">
          {/* Left Admin Portrait Panel (No Owl — Real Admin Profile Photo!) */}
          <div className="md:col-span-5 bg-gradient-to-br from-[#3D082C] via-[#5B0E42] to-[#3B4FC4] text-white p-8 flex flex-col justify-between relative overflow-hidden">
            <div className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-[#F59E0B]/20 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-16 -left-12 w-48 h-48 rounded-full bg-white/10 blur-2xl" />

            <div className="relative z-10 flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white p-1 flex items-center justify-center shadow-md shrink-0">
                <img
                  src="./logo.png"
                  alt="Bloom Field Public School logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <div className="font-display font-bold text-base leading-tight">
                  {db.settings.schoolName}
                </div>
                <div className="text-[10px] text-[#FDE68A] uppercase tracking-wider mt-0.5 font-semibold">
                  Admin Control Center
                </div>
              </div>
            </div>

            {/* Dynamic Admin Portrait Frame */}
            <div className="relative z-10 my-7 flex flex-col items-center text-center">
              <div className="relative p-2 rounded-[34px] bg-white/15 backdrop-blur-md border border-white/25 shadow-2xl">
                <AdminAvatar
                  name={matchedAdmin?.fullName}
                  avatarUrl={matchedAdmin?.avatarUrl}
                  size="xl"
                  className="border-4 border-white/90"
                />
                <div className="absolute -bottom-2 -right-2 w-9 h-9 rounded-full bg-[#F59E0B] text-[#1B1124] flex items-center justify-center shadow-lg border-2 border-white">
                  <Camera className="w-4 h-4" />
                </div>
              </div>

              <div className="mt-5">
                <div className="font-display text-lg font-bold text-white">
                  {matchedAdmin ? matchedAdmin.fullName : 'Authorized Admin Portal'}
                </div>
                <div className="text-xs text-[#FDE68A] font-medium mt-0.5">
                  {matchedAdmin
                    ? `${roleLabel(matchedAdmin.role)} • ${matchedAdmin.department}`
                    : 'Sign in to access your profile & dashboard'}
                </div>
                <p className="text-[11px] text-white/75 mt-2 max-w-[230px] leading-relaxed">
                  {matchedAdmin?.avatarUrl
                    ? 'You can update or replace your profile photo anytime after signing in.'
                    : 'Upload your own profile photo inside the Admin Console after signing in.'}
                </p>
              </div>
            </div>

            <div className="relative z-10 space-y-1 text-xs text-white/85 border-t border-white/15 pt-4">
              <div className="font-semibold text-white inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#FDE68A]" />
                Role-Based Access Control (RBAC)
              </div>
              <p className="leading-relaxed opacity-80 text-[11px]">
                Secure access to fees, receipts, trips, notices, admissions, and staff permissions.
              </p>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="md:col-span-7 p-8 sm:p-10 space-y-6">
            <div>
              <h1 className="font-display text-3xl font-bold text-[#5B0E42]">Admin Sign In</h1>
              <p className="text-sm text-[#5A5266] mt-1">
                Enter your authorized school credentials to continue.
              </p>
            </div>

            {error && (
              <div className="flex items-start gap-2.5 bg-[#EEF1FC] border border-[#3B4FC4]/40 text-[#3B4FC4] text-xs font-medium rounded-2xl p-3.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#4A4256] mb-1.5">
                  Admin Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#7A7185] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@bloomacademy.edu.in"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F8F5FC] border border-[#D5CADE] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5B0E42]/25 focus:border-[#5B0E42]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4A4256] mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#7A7185] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F8F5FC] border border-[#D5CADE] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5B0E42]/25 focus:border-[#5B0E42]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#5B0E42] to-[#7E1B5D] text-white font-bold text-sm hover:opacity-95 shadow-lg shadow-[#5B0E42]/20 transition-all cursor-pointer disabled:opacity-70"
              >
                {loading ? 'Verifying Access...' : 'Sign In to Admin Panel'}
              </button>
            </form>

            {/* Demo Role Quick-Fill */}
            {dataMode === 'local_demo' && (
              <div className="pt-4 border-t border-[#E6DFEE] space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#7A7185]">
                  Demo Access Accounts (Click to autofill)
                </div>
                <div className="grid sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => quickFill('admin@bloomacademy.edu.in', 'bloom123')}
                    className="p-2.5 rounded-xl bg-[#F7EDF4] border border-[#D8A7CB]/70 text-left hover:bg-[#EFE0EB] transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-bold text-[#5B0E42]">Super Admin</div>
                    <div className="text-[10px] text-[#5A5266]">Full access</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => quickFill('accounts@bloomacademy.edu.in', 'accounts123')}
                    className="p-2.5 rounded-xl bg-[#FEF6E0] border border-[#F59E0B]/50 text-left hover:bg-[#FDE68A]/50 transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-bold text-[#B45309]">Accountant</div>
                    <div className="text-[10px] text-[#5A5266]">Fees & payments</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => quickFill('academics@bloomacademy.edu.in', 'editor123')}
                    className="p-2.5 rounded-xl bg-[#EEF1FC] border border-[#3B4FC4]/40 text-left hover:bg-[#E0E6FA] transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-bold text-[#3B4FC4]">Academic Head</div>
                    <div className="text-[10px] text-[#5A5266]">Notices & trips</div>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
