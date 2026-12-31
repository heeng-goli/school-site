import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Eye, EyeOff, Save, X } from 'lucide-react';
import { useSchool } from '../../context/SchoolContext';
import { FeeStructure } from '../../types';
import { formatINR, generateId } from '../../lib/format';

export const AdminFeeManager: React.FC = () => {
  const { db, saveFeeStructure, deleteFeeStructure, hasPermission } = useSchool();
  const canEdit = hasPermission('manage_fees');
  const [editing, setEditing] = useState<FeeStructure | null>(null);

  const startNew = () => {
    setEditing({
      id: generateId('fee'),
      gradeGroup: '',
      gradesLabel: '',
      tuitionAnnual: 50000,
      admissionOneTime: 20000,
      developmentAnnual: 7500,
      activityLabAnnual: 5000,
      transportOptionalAnnual: 16000,
      dueDateLabel: '10th of each quarter',
      highlights: ['Interactive Smart Class', 'Sports & Arts Studio', 'Mentorship Program'],
      isPublished: true,
      sortOrder: db.feeStructures.length + 1,
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.gradeGroup.trim()) return;
    saveFeeStructure(editing);
    setEditing(null);
  };

  if (!canEdit) {
    return (
      <div className="bg-white border border-[#E6DFEE] rounded-3xl p-10 text-center space-y-2">
        <div className="font-display text-2xl font-bold text-[#5B0E42]">Access Restricted</div>
        <p className="text-sm text-[#5A5266]">
          Your role does not have the <code>manage_fees</code> permission. Contact the Super Admin
          to enable fee structure editing.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#5B0E42]">
            Fee Structure Manager
          </h2>
          <p className="text-sm text-[#5A5266]">
            Changes made here instantly update the public Fee Structure table and cards.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#5B0E42] text-white text-sm font-semibold hover:bg-[#7E1B5D] cursor-pointer shadow-md"
        >
          <Plus className="w-4 h-4 text-[#F59E0B]" />
          Add Fee Tier
        </button>
      </div>

      {/* Edit / Create Drawer Form */}
      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-white border-2 border-[#5B0E42]/25 rounded-3xl p-6 shadow-lg space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-bold text-[#5B0E42]">
              {db.feeStructures.some((f) => f.id === editing.id) ? 'Edit Fee Tier' : 'New Fee Tier'}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="p-1.5 rounded-full hover:bg-[#F1ECF7] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#4A4256] mb-1">Wing Name *</label>
              <input
                type="text"
                required
                value={editing.gradeGroup}
                onChange={(e) => setEditing({ ...editing, gradeGroup: e.target.value })}
                placeholder="e.g. Primary Wings"
                className="w-full px-3.5 py-2 rounded-xl border border-[#D5CADE] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4A4256] mb-1">Classes Label *</label>
              <input
                type="text"
                required
                value={editing.gradesLabel}
                onChange={(e) => setEditing({ ...editing, gradesLabel: e.target.value })}
                placeholder="e.g. Classes I – V"
                className="w-full px-3.5 py-2 rounded-xl border border-[#D5CADE] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4A4256] mb-1">
                Annual Tuition (₹)
              </label>
              <input
                type="number"
                min={0}
                value={editing.tuitionAnnual}
                onChange={(e) => setEditing({ ...editing, tuitionAnnual: Number(e.target.value) })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#D5CADE] text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4A4256] mb-1">
                Admission Fee (One-Time ₹)
              </label>
              <input
                type="number"
                min={0}
                value={editing.admissionOneTime}
                onChange={(e) =>
                  setEditing({ ...editing, admissionOneTime: Number(e.target.value) })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#D5CADE] text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4A4256] mb-1">
                Development Fee / yr (₹)
              </label>
              <input
                type="number"
                min={0}
                value={editing.developmentAnnual}
                onChange={(e) =>
                  setEditing({ ...editing, developmentAnnual: Number(e.target.value) })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#D5CADE] text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4A4256] mb-1">
                Activity & Labs / yr (₹)
              </label>
              <input
                type="number"
                min={0}
                value={editing.activityLabAnnual}
                onChange={(e) =>
                  setEditing({ ...editing, activityLabAnnual: Number(e.target.value) })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#D5CADE] text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4A4256] mb-1">
                Optional Transport / yr (₹)
              </label>
              <input
                type="number"
                min={0}
                value={editing.transportOptionalAnnual}
                onChange={(e) =>
                  setEditing({ ...editing, transportOptionalAnnual: Number(e.target.value) })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-[#D5CADE] text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4A4256] mb-1">Due Date Note</label>
              <input
                type="text"
                value={editing.dueDateLabel}
                onChange={(e) => setEditing({ ...editing, dueDateLabel: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-[#D5CADE] text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-[#5B0E42] cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isPublished}
                onChange={(e) => setEditing({ ...editing, isPublished: e.target.checked })}
                className="rounded accent-[#5B0E42] w-4 h-4"
              />
              Publish live on school website
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-full border border-[#D5CADE] text-sm font-semibold text-[#5A5266] hover:bg-[#F1ECF7] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#3B4FC4] text-white text-sm font-semibold hover:bg-[#2F3FA3] cursor-pointer"
              >
                <Save className="w-4 h-4" />
                Save Changes
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Existing Fee Tiers Table */}
      <div className="bg-white border border-[#E6DFEE] rounded-3xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="bg-[#F1ECF7] text-[#5A5266] text-[11px] uppercase tracking-wider">
                <th className="py-3.5 px-5 font-bold">Wing & Classes</th>
                <th className="py-3.5 px-4 font-bold">Tuition / yr</th>
                <th className="py-3.5 px-4 font-bold">Admission</th>
                <th className="py-3.5 px-4 font-bold">Dev + Labs</th>
                <th className="py-3.5 px-4 font-bold">Transport</th>
                <th className="py-3.5 px-4 font-bold">Visibility</th>
                <th className="py-3.5 px-5 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DFEE] text-sm">
              {db.feeStructures.map((fee) => (
                <tr key={fee.id} className="hover:bg-[#F8F5FC] transition-colors">
                  <td className="py-4 px-5">
                    <div className="font-bold text-[#5B0E42]">{fee.gradeGroup}</div>
                    <div className="text-xs text-[#3B4FC4]">{fee.gradesLabel}</div>
                  </td>
                  <td className="py-4 px-4 font-mono font-semibold">
                    {formatINR(fee.tuitionAnnual)}
                  </td>
                  <td className="py-4 px-4 font-mono text-[#5A5266]">
                    {formatINR(fee.admissionOneTime)}
                  </td>
                  <td className="py-4 px-4 font-mono text-[#5A5266]">
                    {formatINR(fee.developmentAnnual + fee.activityLabAnnual)}
                  </td>
                  <td className="py-4 px-4 font-mono text-[#5A5266]">
                    {formatINR(fee.transportOptionalAnnual)}
                  </td>
                  <td className="py-4 px-4">
                    <button
                      type="button"
                      onClick={() => saveFeeStructure({ ...fee, isPublished: !fee.isPublished })}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                        fee.isPublished
                          ? 'bg-[#F7EDF4] text-[#5B0E42]'
                          : 'bg-[#F1ECF7] text-[#7A7185]'
                      }`}
                    >
                      {fee.isPublished ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      {fee.isPublished ? 'Published' : 'Hidden'}
                    </button>
                  </td>
                  <td className="py-4 px-5 text-right space-x-1">
                    <button
                      type="button"
                      onClick={() => setEditing(fee)}
                      className="p-2 rounded-xl hover:bg-[#F7EDF4] text-[#5B0E42] transition-colors cursor-pointer"
                      title="Edit tier"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteFeeStructure(fee.id)}
                      className="p-2 rounded-xl hover:bg-[#EEF1FC] text-[#3B4FC4] transition-colors cursor-pointer"
                      title="Delete tier"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
