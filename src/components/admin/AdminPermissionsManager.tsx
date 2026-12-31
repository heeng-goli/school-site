import React, { useState } from 'react';
import { ShieldCheck, UserPlus, Trash2, Check, X, Camera, Pencil, Save } from 'lucide-react';
import { useSchool } from '../../context/SchoolContext';
import { AdminPermissions, AdminRole } from '../../types';
import { roleLabel } from '../../lib/format';
import { AdminAvatar, resizeImageFileToDataUrl } from './AdminAvatar';

const PERMISSION_META: { key: keyof AdminPermissions; label: string; desc: string }[] = [
  { key: 'manage_fees', label: 'Manage Fees', desc: 'Edit tuition & fee columns' },
  { key: 'view_payments', label: 'View Payments', desc: 'Access payment ledger' },
  { key: 'record_payments', label: 'Record Payments', desc: 'Log cash/bank receipts' },
  { key: 'manage_admissions', label: 'Admissions', desc: 'Update inquiry statuses' },
  { key: 'manage_notices', label: 'Notices & Events', desc: 'Publish website notices' },
  { key: 'manage_trips', label: 'Trips & Tours', desc: 'Manage excursions & seats' },
  { key: 'manage_settings', label: 'Site Settings', desc: 'Branding & Razorpay keys' },
  { key: 'manage_users', label: 'Admin Access', desc: 'Edit roles & permissions' },
  { key: 'view_audit_logs', label: 'Audit Logs', desc: 'Inspect security trail' },
];

const ROLE_PRESETS: Record<AdminRole, AdminPermissions> = {
  super_admin: {
    manage_fees: true,
    view_payments: true,
    record_payments: true,
    manage_admissions: true,
    manage_notices: true,
    manage_trips: true,
    manage_settings: true,
    manage_users: true,
    view_audit_logs: true,
  },
  accountant: {
    manage_fees: true,
    view_payments: true,
    record_payments: true,
    manage_admissions: false,
    manage_notices: false,
    manage_trips: false,
    manage_settings: false,
    manage_users: false,
    view_audit_logs: false,
  },
  academic_head: {
    manage_fees: false,
    view_payments: true,
    record_payments: false,
    manage_admissions: true,
    manage_notices: true,
    manage_trips: true,
    manage_settings: false,
    manage_users: false,
    view_audit_logs: false,
  },
  editor: {
    manage_fees: false,
    view_payments: false,
    record_payments: false,
    manage_admissions: false,
    manage_notices: true,
    manage_trips: true,
    manage_settings: false,
    manage_users: false,
    view_audit_logs: false,
  },
};

export const AdminPermissionsManager: React.FC = () => {
  const { db, currentAdmin, addAdminUser, updateAdminUser, deleteAdminUser, hasPermission } =
    useSchool();
  const canManageUsers = hasPermission('manage_users');
  const [showAddForm, setShowAddForm] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [passwordDemo, setPasswordDemo] = useState('bloom123');
  const [role, setRole] = useState<AdminRole>('editor');
  const [department, setDepartment] = useState('Operations');
  const [formError, setFormError] = useState<string | null>(null);

  // Inline edit state for any admin / teacher / staff card
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editDept, setEditDept] = useState('');
  const [editError, setEditError] = useState<string | null>(null);

  const startEditingUser = (user: (typeof db.adminUsers)[number]) => {
    setEditingUserId(user.id);
    setEditName(user.fullName);
    setEditEmail(user.email);
    setEditDept(user.department);
    setEditError(null);
  };

  const handleSaveUserEdit = (e: React.FormEvent, userId: string) => {
    e.preventDefault();
    if (!editName.trim() || !editEmail.trim()) {
      setEditError('Name and email are required.');
      return;
    }
    const res = updateAdminUser(userId, {
      fullName: editName.trim(),
      email: editEmail.trim(),
      department: editDept.trim() || 'Administration',
    });
    if (!res.ok) {
      setEditError(res.error ?? 'Could not update details.');
      return;
    }
    setEditingUserId(null);
    setEditError(null);
  };

  if (!canManageUsers) {
    return (
      <div className="bg-white border border-[#E6DFEE] rounded-3xl p-10 text-center space-y-2">
        <div className="font-display text-2xl font-bold text-[#5B0E42]">Super Admin Only</div>
        <p className="text-sm text-[#5A5266]">
          Only accounts with <code>manage_users</code> permission can modify staff roles and access
          controls.
        </p>
      </div>
    );
  }

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const res = addAdminUser({
      fullName: fullName.trim(),
      email: email.trim(),
      passwordDemo,
      role,
      department: department.trim(),
      permissions: ROLE_PRESETS[role],
    });
    if (!res.ok) {
      setFormError(res.error ?? 'Could not add user');
      return;
    }
    setFullName('');
    setEmail('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#5B0E42]">
            Roles & Permissions
          </h2>
          <p className="text-sm text-[#5A5266]">
            Control exactly who can access fees, payments, notices, admissions, and system settings.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#5B0E42] text-white text-sm font-semibold hover:bg-[#7E1B5D] cursor-pointer"
        >
          <UserPlus className="w-4 h-4 text-[#F59E0B]" />
          Invite Staff Admin
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAdd}
          className="bg-white border-2 border-[#5B0E42]/20 rounded-3xl p-6 space-y-4 shadow-lg"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-bold text-[#5B0E42]">Add Staff Account</h3>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="p-1.5 rounded-full hover:bg-[#F1ECF7] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          {formError && <p className="text-xs text-[#3B4FC4] font-semibold">{formError}</p>}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <input
              type="text"
              required
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-[#D5CADE] text-sm"
            />
            <input
              type="email"
              required
              placeholder="staff@bloomacademy.edu.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-[#D5CADE] text-sm"
            />
            <input
              type="text"
              placeholder="Department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-[#D5CADE] text-sm"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as AdminRole)}
              className="px-3.5 py-2.5 rounded-xl border border-[#D5CADE] text-sm bg-white"
            >
              <option value="editor">Content Editor</option>
              <option value="academic_head">Academic Head</option>
              <option value="accountant">Accountant</option>
              <option value="super_admin">Super Admin</option>
            </select>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[#5A5266]">
              <span>Demo Password:</span>
              <input
                type="text"
                value={passwordDemo}
                onChange={(e) => setPasswordDemo(e.target.value)}
                className="px-2.5 py-1 rounded-lg border border-[#D5CADE] font-mono text-xs w-28"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-[#3B4FC4] text-white text-sm font-semibold hover:bg-[#2F3FA3] cursor-pointer"
            >
              Create Account
            </button>
          </div>
        </form>
      )}

      {/* User Access Cards */}
      <div className="space-y-4">
        {db.adminUsers.map((user) => {
          const isSelf = user.id === currentAdmin?.id;
          return (
            <div
              key={user.id}
              className="bg-white border border-[#E6DFEE] rounded-3xl p-5 sm:p-6 space-y-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <label
                    className="relative group cursor-pointer shrink-0"
                    title="Click to upload/change staff photo"
                  >
                    <AdminAvatar name={user.fullName} avatarUrl={user.avatarUrl} size="md" />
                    <span className="absolute inset-0 rounded-2xl bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Camera className="w-4 h-4 text-white" />
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        try {
                          const dataUrl = await resizeImageFileToDataUrl(file, 400);
                          updateAdminUser(user.id, { avatarUrl: dataUrl });
                        } catch {
                          // ignore invalid file
                        } finally {
                          e.target.value = '';
                        }
                      }}
                    />
                  </label>
                  {editingUserId === user.id ? (
                    <form
                      onSubmit={(e) => handleSaveUserEdit(e, user.id)}
                      className="flex flex-col sm:flex-row flex-wrap items-start sm:items-center gap-2"
                    >
                      <input
                        type="text"
                        required
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Full Name"
                        className="px-3 py-1.5 rounded-xl bg-[#F8F5FC] border border-[#D5CADE] text-xs font-semibold text-[#1B1124] w-44 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5B0E42]/20"
                      />
                      <input
                        type="email"
                        required
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                        placeholder="Email Address"
                        className="px-3 py-1.5 rounded-xl bg-[#F8F5FC] border border-[#D5CADE] text-xs font-mono text-[#1B1124] w-64 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5B0E42]/20"
                      />
                      <input
                        type="text"
                        value={editDept}
                        onChange={(e) => setEditDept(e.target.value)}
                        placeholder="Department / Position"
                        className="px-3 py-1.5 rounded-xl bg-[#F8F5FC] border border-[#D5CADE] text-xs text-[#1B1124] w-44 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5B0E42]/20"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#5B0E42] text-white text-xs font-bold hover:bg-[#7E1B5D] cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5 text-[#FDE68A]" />
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingUserId(null);
                          setEditError(null);
                        }}
                        className="px-2.5 py-1.5 rounded-full border border-[#D5CADE] text-xs font-semibold text-[#5A5266] hover:bg-[#F8F5FC] cursor-pointer"
                      >
                        Cancel
                      </button>
                      {editError && (
                        <span className="w-full text-[11px] font-semibold text-[#3B4FC4]">
                          {editError}
                        </span>
                      )}
                    </form>
                  ) : (
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#5B0E42]">{user.fullName}</span>
                        {isSelf && (
                          <span className="px-2 py-0.5 rounded-full bg-[#FEF6E0] text-[#B45309] text-[10px] font-bold">
                            You
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[#5A5266]">
                        {user.email} • {user.department}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {editingUserId !== user.id && (
                    <button
                      type="button"
                      onClick={() => startEditingUser(user)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F8F5FC] border border-[#D5CADE] text-xs font-semibold text-[#5B0E42] hover:bg-[#F7EDF4] cursor-pointer"
                      title="Edit name, email & position"
                    >
                      <Pencil className="w-3 h-3" />
                      Edit
                    </button>
                  )}
                  <select
                    value={user.role}
                    disabled={isSelf}
                    onChange={(e) => {
                      const nextRole = e.target.value as AdminRole;
                      updateAdminUser(user.id, {
                        role: nextRole,
                        permissions: ROLE_PRESETS[nextRole],
                      });
                    }}
                    className="px-3 py-1.5 rounded-full bg-[#F8F5FC] border border-[#D5CADE] text-xs font-semibold text-[#5B0E42]"
                  >
                    <option value="super_admin">{roleLabel('super_admin')}</option>
                    <option value="accountant">{roleLabel('accountant')}</option>
                    <option value="academic_head">{roleLabel('academic_head')}</option>
                    <option value="editor">{roleLabel('editor')}</option>
                  </select>

                  <button
                    type="button"
                    disabled={isSelf}
                    onClick={() => updateAdminUser(user.id, { isActive: !user.isActive })}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer disabled:opacity-60 ${
                      user.isActive
                        ? 'bg-[#F7EDF4] text-[#5B0E42]'
                        : 'bg-[#EEF1FC] text-[#3B4FC4]'
                    }`}
                  >
                    {user.isActive ? 'Active' : 'Suspended'}
                  </button>

                  {!isSelf && (
                    <button
                      type="button"
                      onClick={() => deleteAdminUser(user.id)}
                      className="p-2 rounded-xl hover:bg-[#EEF1FC] text-[#3B4FC4] cursor-pointer"
                      title="Remove user"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Granular Permission Matrix */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-[#E6DFEE]">
                {PERMISSION_META.map((perm) => {
                  const enabled = user.role === 'super_admin' || user.permissions[perm.key];
                  const locked = user.role === 'super_admin';
                  return (
                    <button
                      key={perm.key}
                      type="button"
                      disabled={locked}
                      onClick={() =>
                        updateAdminUser(user.id, {
                          permissions: {
                            ...user.permissions,
                            [perm.key]: !user.permissions[perm.key],
                          },
                        })
                      }
                      className={`p-3 rounded-2xl border text-left transition-all flex items-start gap-2 ${
                        enabled
                          ? 'bg-[#F7EDF4]/45 border-[#D8A7CB] text-[#5B0E42]'
                          : 'bg-[#F8F5FC] border-[#E6DFEE] text-[#7A7185]'
                      } ${locked ? 'opacity-80 cursor-default' : 'cursor-pointer hover:border-[#5B0E42]'}`}
                    >
                      <span
                        className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                          enabled ? 'bg-[#5B0E42] text-white' : 'bg-white border border-[#D5CADE]'
                        }`}
                      >
                        {enabled && <Check className="w-3 h-3" />}
                      </span>
                      <div>
                        <div className="text-xs font-bold leading-tight">{perm.label}</div>
                        <div className="text-[10px] leading-snug opacity-80">{perm.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-[#FEF6E0]/60 border border-[#F59E0B]/40 rounded-2xl p-4 flex items-start gap-2.5 text-xs text-[#92400E]">
        <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          In live Supabase mode, these permissions sync with Postgres RLS policies keyed on{' '}
          <code className="font-mono">app_metadata.role</code> (never user-editable metadata) so
          unauthorized requests are rejected directly at the database layer.
        </span>
      </div>
    </div>
  );
};
