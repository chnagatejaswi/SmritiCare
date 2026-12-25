import { useState } from 'react';
import {
  Globe,
  Home,
  Lock,
  MessageCircleHeart,
  Puzzle,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { SmritiProvider, useSmriti } from './context/SmritiContext';
import type { AppMode, CaregiverTab, LanguageCode, PatientView } from './types/smriticare';
import { PatientHome } from './components/patient/PatientHome';
import { CalmMode } from './components/patient/CalmMode';
import { AskSaathi } from './components/patient/AskSaathi';
import { GamesHub } from './components/patient/GamesHub';
import { EmergencyOverlay } from './components/patient/EmergencyOverlay';
import { CaregiverPortal } from './components/caregiver/CaregiverPortal';

function SmritiCareShell() {
  const { state, t, setLanguage } = useSmriti();
  const [appMode, setAppMode] = useState<AppMode>('patient');
  const [patientView, setPatientView] = useState<PatientView>('home');
  const [caregiverTab, setCaregiverTab] = useState<CaregiverTab>('overview');
  const [emergencyOpen, setEmergencyOpen] = useState(false);

  const toggleMode = () => {
    setAppMode((prev) => (prev === 'patient' ? 'caregiver' : 'patient'));
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#14212E] flex flex-col">
      {/* Top Bar Contract: Brand | Nav Links | Primary Controls */}
      <header className="sticky top-0 z-30 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E2D9C8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setAppMode('patient');
              setPatientView('home');
            }}
            className="text-2xl sm:text-[26px] font-display font-bold tracking-tight text-[#0F5C5C] whitespace-nowrap shrink-0"
          >
            {t.brand}
          </button>

          {/* Zone 2: Clean Single-Line Nav Links (Desktop) */}
          {appMode === 'patient' ? (
            <nav className="hidden lg:flex items-center gap-7 text-lg font-semibold text-[#43505E]">
              <button
                type="button"
                onClick={() => setPatientView('home')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  patientView === 'home'
                    ? 'text-[#0F5C5C] border-[#0F5C5C]'
                    : 'border-transparent hover:text-[#14212E]'
                }`}
              >
                {t.navHome}
              </button>
              <button
                type="button"
                onClick={() => setPatientView('saathi')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  patientView === 'saathi'
                    ? 'text-[#0F5C5C] border-[#0F5C5C]'
                    : 'border-transparent hover:text-[#14212E]'
                }`}
              >
                {t.navSaathi}
              </button>
              <button
                type="button"
                onClick={() => setPatientView('games')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  patientView === 'games'
                    ? 'text-[#0F5C5C] border-[#0F5C5C]'
                    : 'border-transparent hover:text-[#14212E]'
                }`}
              >
                {t.navGames}
              </button>
              <button
                type="button"
                onClick={() => setPatientView('calm')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  patientView === 'calm'
                    ? 'text-[#0F5C5C] border-[#0F5C5C]'
                    : 'border-transparent hover:text-[#14212E]'
                }`}
              >
                {t.navCalm}
              </button>
            </nav>
          ) : (
            <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-[#43505E]">
              <button
                type="button"
                onClick={() => setCaregiverTab('overview')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  caregiverTab === 'overview'
                    ? 'text-[#0F5C5C] border-[#0F5C5C]'
                    : 'border-transparent hover:text-[#14212E]'
                }`}
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => setCaregiverTab('vault')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  caregiverTab === 'vault'
                    ? 'text-[#0F5C5C] border-[#0F5C5C]'
                    : 'border-transparent hover:text-[#14212E]'
                }`}
              >
                Memory Vault
              </button>
              <button
                type="button"
                onClick={() => setCaregiverTab('routine')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  caregiverTab === 'routine'
                    ? 'text-[#0F5C5C] border-[#0F5C5C]'
                    : 'border-transparent hover:text-[#14212E]'
                }`}
              >
                Routine & Items
              </button>
              <button
                type="button"
                onClick={() => setCaregiverTab('medicine')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  caregiverTab === 'medicine'
                    ? 'text-[#0F5C5C] border-[#0F5C5C]'
                    : 'border-transparent hover:text-[#14212E]'
                }`}
              >
                Medicine Match
              </button>
              <button
                type="button"
                onClick={() => setCaregiverTab('safety')}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  caregiverTab === 'safety'
                    ? 'text-[#0F5C5C] border-[#0F5C5C]'
                    : 'border-transparent hover:text-[#14212E]'
                }`}
              >
                Safety Logs
              </button>
            </nav>
          )}

          {/* Zone 3: Language Selector + Mode Switch + Persistent Emergency Help */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Language Dropdown */}
            <div className="flex items-center gap-1.5 bg-white border border-[#D7CBB7] rounded-xl px-2.5 py-1.5">
              <Globe className="w-4 h-4 text-[#0F5C5C] shrink-0" aria-hidden="true" />
              <select
                aria-label="Select Language"
                value={state.language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="bg-transparent text-sm sm:text-base font-semibold text-[#14212E] focus:outline-none cursor-pointer"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
                <option value="te">తెలుగు</option>
              </select>
            </div>

            {/* Dual-Mode Toggle */}
            <button
              type="button"
              onClick={toggleMode}
              className="min-h-[42px] px-3 sm:px-4 py-2 rounded-xl border border-[#D7CBB7] bg-white hover:bg-[#EFE7DA] text-sm sm:text-base font-semibold text-[#14212E] flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
            >
              {appMode === 'patient' ? (
                <>
                  <Lock className="w-4 h-4 text-[#0F5C5C] shrink-0" />
                  <span className="hidden sm:inline">{t.caregiverModeBtn}</span>
                  <span className="sm:hidden">Caregiver</span>
                </>
              ) : (
                <>
                  <UserCheck className="w-4 h-4 text-[#0F5C5C] shrink-0" />
                  <span>{t.patientModeBtn}</span>
                </>
              )}
            </button>

            {/* Persistent High-Contrast Emergency Help Button (Patient Mode Desktop) */}
            {appMode === 'patient' && (
              <button
                type="button"
                onClick={() => setEmergencyOpen(true)}
                className="hidden sm:flex min-h-[46px] px-4 py-2 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-base font-bold items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
              >
                <ShieldAlert className="w-5 h-5 shrink-0" />
                <span>{t.emergencyHelpBtn}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        {appMode === 'patient' ? (
          <>
            {patientView === 'home' && <PatientHome onNavigate={setPatientView} />}
            {patientView === 'calm' && <CalmMode onReturnHome={() => setPatientView('home')} />}
            {patientView === 'saathi' && <AskSaathi />}
            {patientView === 'games' && <GamesHub />}
          </>
        ) : (
          <CaregiverPortal activeTab={caregiverTab} onTabChange={setCaregiverTab} />
        )}
      </main>

      {/* Mobile Bottom Dock in Patient Mode (Keeps Emergency Help 1-Tap Away) */}
      {appMode === 'patient' && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E2D9C8] grid grid-cols-4 h-16"
        >
          <button
            type="button"
            onClick={() => setPatientView('home')}
            className={`flex flex-col items-center justify-center gap-0.5 text-xs font-semibold ${
              patientView === 'home' ? 'text-[#0F5C5C]' : 'text-[#43505E]'
            }`}
          >
            <Home className="w-5 h-5" />
            <span>{t.navHome}</span>
          </button>

          <button
            type="button"
            onClick={() => setPatientView('saathi')}
            className={`flex flex-col items-center justify-center gap-0.5 text-xs font-semibold ${
              patientView === 'saathi' ? 'text-[#0F5C5C]' : 'text-[#43505E]'
            }`}
          >
            <MessageCircleHeart className="w-5 h-5" />
            <span>{t.navSaathi}</span>
          </button>

          <button
            type="button"
            onClick={() => setPatientView('games')}
            className={`flex flex-col items-center justify-center gap-0.5 text-xs font-semibold ${
              patientView === 'games' ? 'text-[#0F5C5C]' : 'text-[#43505E]'
            }`}
          >
            <Puzzle className="w-5 h-5" />
            <span>{t.navGames}</span>
          </button>

          <button
            type="button"
            onClick={() => setEmergencyOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 text-xs font-bold bg-[#B91C1C] text-white"
          >
            <ShieldAlert className="w-5 h-5" />
            <span>SOS Help</span>
          </button>
        </nav>
      )}

      {/* Persistent Full-Screen Emergency Help Overlay */}
      <EmergencyOverlay isOpen={emergencyOpen} onClose={() => setEmergencyOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <SmritiProvider>
      <SmritiCareShell />
    </SmritiProvider>
  );
}
