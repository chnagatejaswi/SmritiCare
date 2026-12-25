import React, { useState } from 'react';
import {
  Check,
  Info,
  Pencil,
  Pill,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useSmriti } from '../../context/SmritiContext';
import type { MedicineItem, MedicineRoutineTime } from '../../types/smriticare';
import { SafeAvatar } from '../common/SafeAvatar';

function getRoutineLabel(time: MedicineRoutineTime) {
  if (time === 'morning') return 'Morning / After Breakfast';
  if (time === 'afternoon') return 'Afternoon / After Lunch';
  return 'Night / After Dinner';
}

export function MedicineMatchSetupPanel() {
  const {
    state,
    toggleMedicineGameEnabled,
    addMedicineItem,
    updateMedicineItem,
    deleteMedicineItem,
  } = useSmriti();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [purpose, setPurpose] = useState('');
  const [routineTime, setRoutineTime] = useState<MedicineRoutineTime>('morning');
  const [photoUrl, setPhotoUrl] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setPurpose('');
    setRoutineTime('morning');
    setPhotoUrl('');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const startEdit = (med: MedicineItem) => {
    setEditingId(med.id);
    setName(med.name);
    setPurpose(med.purpose);
    setRoutineTime(med.routineTime);
    setPhotoUrl(med.photoUrl);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !purpose.trim()) return;

    if (editingId) {
      updateMedicineItem({
        id: editingId,
        name: name.trim(),
        purpose: purpose.trim(),
        routineTime,
        photoUrl: photoUrl.trim(),
      });
    } else {
      addMedicineItem({
        name: name.trim(),
        purpose: purpose.trim(),
        routineTime,
        photoUrl: photoUrl.trim(),
      });
    }
    resetForm();
  };

  return (
    <div className="space-y-8">
      {/* Header + Enable / Disable Toggle */}
      <section className="bg-white border border-[#E2D9C8] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <h2 className="text-2xl font-bold text-[#14212E] flex items-center gap-2.5">
            <Pill className="w-6 h-6 text-[#0F5C5C]" />
            <span>Medicine Match Setup</span>
          </h2>
          <p className="text-sm text-[#43505E]">
            Configure visual memory practice for early-stage patients to recognize their daily
            medicine strips and routine times. Toggle off anytime to hide this game from Patient
            Mode.
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={state.medicineGameEnabled}
          onClick={() => toggleMedicineGameEnabled(!state.medicineGameEnabled)}
          className={`min-h-[48px] px-5 py-2.5 rounded-xl border-2 font-semibold text-sm flex items-center gap-3 shrink-0 transition-colors ${
            state.medicineGameEnabled
              ? 'bg-[#E8F3F1] border-[#0F5C5C] text-[#0F5C5C]'
              : 'bg-[#FAF7F2] border-[#D7CBB7] text-[#43505E]'
          }`}
        >
          <span
            className={`w-10 h-6 rounded-full p-0.5 flex items-center transition-colors ${
              state.medicineGameEnabled ? 'bg-[#0F5C5C] justify-end' : 'bg-[#B9AFA0] justify-start'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
          </span>
          <span>
            {state.medicineGameEnabled ? 'Game Enabled in Patient Hub' : 'Game Disabled'}
          </span>
        </button>
      </section>

      {/* Caregiver Photo Safety Helper Note */}
      <div className="bg-[#FDF4E7] border border-[#F3D8B3] rounded-2xl px-5 py-4 flex items-start gap-3 text-sm text-[#92400E]">
        <Info className="w-5 h-5 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <span className="font-bold">Caregiver Photo Tip:</span> Upload clear photographs of the{' '}
          <span className="font-semibold">
            colourful medicine strip, outer carton box, or labelled pillbox
          </span>{' '}
          rather than loose white pills, which look similar and can cause confusion.
        </p>
      </div>

      {/* Medicine List & Add/Edit Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {state.medicines.map((med) => (
            <div
              key={med.id}
              className="bg-white border border-[#E2D9C8] rounded-2xl p-4 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start gap-3.5">
                <SafeAvatar
                  src={med.photoUrl}
                  alt={med.name}
                  name={med.name}
                  className="w-20 h-20 rounded-xl border border-[#E2D9C8]"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="text-xs font-semibold text-[#0F5C5C]">
                    {getRoutineLabel(med.routineTime)}
                  </div>
                  <h3 className="text-base font-bold text-[#14212E] leading-snug">{med.name}</h3>
                  <p className="text-sm text-[#43505E]">{med.purpose}</p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#EFE7DA]">
                <button
                  type="button"
                  onClick={() => startEdit(med)}
                  className="text-xs font-semibold text-[#0F5C5C] hover:underline inline-flex items-center gap-1"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (editingId === med.id) resetForm();
                    deleteMedicineItem(med.id);
                  }}
                  className="text-xs font-semibold text-[#B91C1C] hover:underline inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          ))}

          {state.medicines.length === 0 && (
            <div className="sm:col-span-2 bg-white border border-[#E2D9C8] rounded-2xl p-8 text-center text-sm text-[#43505E]">
              No medicines added yet. Use the form on the right to add medicine strips or boxes.
            </div>
          )}
        </div>

        {/* Add / Edit Medicine Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-[#E2D9C8] rounded-2xl p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-lg font-bold text-[#14212E]">
              {editingId ? 'Edit Medicine Entry' : 'Add Medicine Entry'}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold text-[#43505E] hover:text-[#14212E] inline-flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </button>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#43505E]">Simple Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., BP Tablet / Sugar Medicine"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D7CBB7] text-sm focus:outline-none focus:border-[#0F5C5C]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#43505E]">Simple Purpose</label>
            <input
              type="text"
              required
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="e.g., For Blood Pressure / For Vitamin D"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D7CBB7] text-sm focus:outline-none focus:border-[#0F5C5C]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#43505E]">Routine Time</label>
            <select
              value={routineTime}
              onChange={(e) => setRoutineTime(e.target.value as MedicineRoutineTime)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D7CBB7] text-sm focus:outline-none focus:border-[#0F5C5C]"
            >
              <option value="morning">Morning / After Breakfast</option>
              <option value="afternoon">Afternoon / After Lunch</option>
              <option value="night">Night / After Dinner</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#43505E]">
              Medicine Photo (Strip, Box, or Pillbox)
            </label>
            {photoUrl && (
              <div className="flex items-center gap-3 pb-1">
                <SafeAvatar
                  src={photoUrl}
                  alt="Preview"
                  name={name || 'Medicine'}
                  className="w-16 h-16 rounded-xl border border-[#E2D9C8]"
                />
                <span className="text-xs text-[#0F5C5C] font-medium">Photo preview ready</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <label className="px-3.5 py-2 rounded-xl bg-[#E8F3F1] text-[#0F5C5C] border border-[#C6DDD9] text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 shrink-0">
                <Upload className="w-4 h-4" />
                <span>Upload Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="Or paste image URL..."
                className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#D7CBB7] text-xs focus:outline-none focus:border-[#0F5C5C]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full min-h-[44px] rounded-xl bg-[#0F5C5C] hover:bg-[#0B4747] text-white text-sm font-semibold flex items-center justify-center gap-2"
          >
            {editingId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{editingId ? 'Save Medicine Changes' : 'Add Medicine Entry'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
