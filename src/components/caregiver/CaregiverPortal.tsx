import React, { useState } from 'react';
import {
  Activity,
  CalendarClock,
  Lock,
  Pill,
  RotateCcw,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { useSmriti } from '../../context/SmritiContext';
import type { CaregiverTab } from '../../types/smriticare';
import { CognitiveAnalytics } from './CognitiveAnalytics';
import { MedicineMatchSetupPanel } from './MedicineMatchSetupPanel';
import { MemoryVaultPanel } from './MemoryVaultPanel';
import { RoutineItemsPanel } from './RoutineItemsPanel';
import { SafetyLogsPanel } from './SafetyLogsPanel';

interface CaregiverPortalProps {
  activeTab: CaregiverTab;
  onTabChange: (tab: CaregiverTab) => void;
}

export function CaregiverPortal({ activeTab, onTabChange }: CaregiverPortalProps) {
  const { state, resetDemoData } = useSmriti();
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  const handlePinDigit = (digit: string) => {
    if (pinInput.length >= 4) return;
    const next = pinInput + digit;
    setPinInput(next);
    setPinError(false);

    if (next.length === 4) {
      if (next === state.patientProfile.caregiverPin) {
        setUnlocked(true);
        setPinInput('');
      } else {
        setPinError(true);
        window.setTimeout(() => setPinInput(''), 600);
      }
    }
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === state.patientProfile.caregiverPin) {
      setUnlocked(true);
      setPinInput('');
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  if (!unlocked) {
    return (
      <div className="max-w-md mx-auto py-10">
        <div className="bg-white border border-[#E2D9C8] rounded-3xl p-8 space-y-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#E8F3F1] border border-[#C6DDD9] flex items-center justify-center mx-auto">
            <Lock className="w-8 h-8 text-[#0F5C5C]" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold text-[#14212E]">Caregiver Portal Lock</h1>
            <p className="text-sm text-[#43505E]">
              Enter the 4-digit Caregiver PIN to manage Memory Vault, schedules, and clinical logs.
            </p>
            <p className="text-sm font-semibold text-[#0F5C5C] pt-1">
              Demo Caregiver PIN: 1234
            </p>
          </div>

          {/* 4-dot PIN display */}
          <div className="flex justify-center gap-4 py-2">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className={`w-4 h-4 rounded-full border-2 transition-colors ${
                  pinError
                    ? 'bg-[#B91C1C] border-[#B91C1C]'
                    : idx < pinInput.length
                      ? 'bg-[#0F5C5C] border-[#0F5C5C]'
                      : 'border-[#D7CBB7] bg-[#FAF7F2]'
                }`}
              />
            ))}
          </div>

          {pinError && (
            <p className="text-sm font-medium text-[#B91C1C]">
              Incorrect PIN. Try demo PIN 1234.
            </p>
          )}

          {/* Numeric Keypad */}
          <div className="grid grid-cols-3 gap-3 max-w-[260px] mx-auto">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handlePinDigit(digit)}
                className="min-h-[52px] rounded-xl bg-[#FAF7F2] hover:bg-[#EFE7DA] border border-[#E2D9C8] text-xl font-bold text-[#14212E] font-mono-tabular"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setPinInput('');
                setPinError(false);
              }}
              className="min-h-[52px] rounded-xl bg-[#FAF7F2] hover:bg-[#EFE7DA] border border-[#E2D9C8] text-xs font-semibold text-[#43505E]"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => handlePinDigit('0')}
              className="min-h-[52px] rounded-xl bg-[#FAF7F2] hover:bg-[#EFE7DA] border border-[#E2D9C8] text-xl font-bold text-[#14212E] font-mono-tabular"
            >
              0
            </button>
            <button
              type="button"
              onClick={() => setPinInput((p) => p.slice(0, -1))}
              className="min-h-[52px] rounded-xl bg-[#FAF7F2] hover:bg-[#EFE7DA] border border-[#E2D9C8] text-xs font-semibold text-[#43505E]"
            >
              Back
            </button>
          </div>

          {/* Keyboard input fallback */}
          <form onSubmit={handlePinSubmit} className="pt-2 flex gap-2">
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pinInput}
              onChange={(e) => {
                setPinError(false);
                const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                setPinInput(val);
                if (val === state.patientProfile.caregiverPin) {
                  setUnlocked(true);
                  setPinInput('');
                }
              }}
              placeholder="Or type 4-digit PIN"
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D7CBB7] text-sm text-center font-mono-tabular"
            />
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Sub-header & Tab Navigation */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E2D9C8] pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#14212E]">
            Caregiver Portal — {state.patientProfile.name} Kulkarni
          </h1>
          <p className="text-sm text-[#43505E]">
            Age {state.patientProfile.age} · {state.patientProfile.hometown} · All updates sync
            immediately to Patient Mode
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={resetDemoData}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[#D7CBB7] bg-white hover:bg-[#FAF7F2] text-xs font-semibold text-[#43505E] inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo Data</span>
          </button>
          <button
            type="button"
            onClick={() => setUnlocked(false)}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[#D7CBB7] bg-white hover:bg-[#FAF7F2] text-xs font-semibold text-[#14212E] inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Lock Portal</span>
          </button>
        </div>
      </div>

      {/* Portal Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-[#EFE7DA] rounded-2xl">
        <button
          type="button"
          onClick={() => onTabChange('overview')}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors ${
            activeTab === 'overview'
              ? 'bg-white text-[#0F5C5C] shadow-sm'
              : 'text-[#43505E] hover:text-[#14212E]'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Cognitive Trends & Summary</span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('vault')}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors ${
            activeTab === 'vault'
              ? 'bg-white text-[#0F5C5C] shadow-sm'
              : 'text-[#43505E] hover:text-[#14212E]'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Memory Vault & Topics</span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('routine')}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors ${
            activeTab === 'routine'
              ? 'bg-white text-[#0F5C5C] shadow-sm'
              : 'text-[#43505E] hover:text-[#14212E]'
          }`}
        >
          <CalendarClock className="w-4 h-4" />
          <span>Routine & Item Logger</span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('medicine')}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors ${
            activeTab === 'medicine'
              ? 'bg-white text-[#0F5C5C] shadow-sm'
              : 'text-[#43505E] hover:text-[#14212E]'
          }`}
        >
          <Pill className="w-4 h-4" />
          <span>Medicine Match Setup</span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('safety')}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors ${
            activeTab === 'safety'
              ? 'bg-white text-[#0F5C5C] shadow-sm'
              : 'text-[#43505E] hover:text-[#14212E]'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Emergency Contacts & Logs</span>
        </button>
      </div>

      {/* Active Tab Content */}
      {activeTab === 'overview' && <CognitiveAnalytics />}
      {activeTab === 'vault' && <MemoryVaultPanel />}
      {activeTab === 'routine' && <RoutineItemsPanel />}
      {activeTab === 'medicine' && <MedicineMatchSetupPanel />}
      {activeTab === 'safety' && <SafetyLogsPanel />}
    </div>
  );
}
