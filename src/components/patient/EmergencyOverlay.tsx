import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  HeartPulse,
  MapPin,
  PhoneCall,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useSmriti } from '../../context/SmritiContext';
import type { EmergencyAlertLog } from '../../types/smriticare';

interface EmergencyOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export function EmergencyOverlay({ isOpen, onClose }: EmergencyOverlayProps) {
  const { state, t, triggerEmergencyAlert, updateAlertStatus } = useSmriti();
  const [activeAlert, setActiveAlert] = useState<EmergencyAlertLog | null>(null);
  const [liveStatus, setLiveStatus] = useState<EmergencyAlertLog['status']>('sending');
  const [secondsLeft, setSecondsLeft] = useState<number>(10);

  const primaryContact = state.emergencyContacts.find((c) => c.tier === 'primary');
  const fallbackContact = state.emergencyContacts.find((c) => c.tier === 'fallback_1');

  useEffect(() => {
    if (!isOpen) {
      setActiveAlert(null);
      setLiveStatus('sending');
      setSecondsLeft(10);
    }
  }, [isOpen]);

  // Delivery progression: sending -> delivered_primary -> 10s fallback escalation demo
  useEffect(() => {
    if (!activeAlert) return;

    if (liveStatus === 'sending') {
      const deliverTimer = window.setTimeout(() => {
        setLiveStatus('delivered_primary');
        updateAlertStatus(activeAlert.id, 'delivered_primary');
        setSecondsLeft(10);
      }, 1200);
      return () => window.clearTimeout(deliverTimer);
    }

    if (liveStatus === 'delivered_primary') {
      const countdown = window.setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            setLiveStatus('escalated_fallback');
            updateAlertStatus(
              activeAlert.id,
              'escalated_fallback',
              fallbackContact?.name || 'Arjun Kulkarni'
            );
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => window.clearInterval(countdown);
    }
  }, [activeAlert, liveStatus, fallbackContact?.name, updateAlertStatus]);

  if (!isOpen) return null;

  const handleOptionTap = (reason: string, includeLocation = false) => {
    const created = triggerEmergencyAlert(reason, includeLocation);
    setActiveAlert(created);
    setLiveStatus('sending');
    setSecondsLeft(10);
  };

  const handleInstantEscalate = () => {
    if (!activeAlert) return;
    setLiveStatus('escalated_fallback');
    setSecondsLeft(0);
    updateAlertStatus(
      activeAlert.id,
      'escalated_fallback',
      fallbackContact?.name || 'Arjun Kulkarni'
    );
  };

  const handleResolveAndClose = () => {
    if (activeAlert) {
      updateAlertStatus(activeAlert.id, 'resolved');
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#FAF7F2] overflow-y-auto flex flex-col justify-between p-5 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label="Emergency Help"
    >
      {/* Top Close Bar */}
      <div className="max-w-4xl w-full mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-[#B91C1C]">
          <ShieldAlert className="w-8 h-8 shrink-0" />
          <span className="text-xl sm:text-2xl font-bold">{t.emergencyHelpBtn}</span>
        </div>

        <button
          type="button"
          onClick={handleResolveAndClose}
          className="min-h-[52px] px-5 py-2.5 rounded-2xl bg-white border border-[#D7CBB7] hover:bg-[#EFE7DA] text-lg font-semibold text-[#14212E] flex items-center gap-2"
        >
          <X className="w-6 h-6" />
          <span>{t.emergencyClose}</span>
        </button>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl w-full mx-auto my-auto py-8">
        {!activeAlert ? (
          <div className="space-y-8">
            <div className="text-center space-y-2">
              <h1 className="text-3xl sm:text-4xl font-bold text-[#14212E]">{t.emergencyTitle}</h1>
              <p className="text-xl text-[#43505E]">{t.emergencySubtitle}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <button
                type="button"
                onClick={() => handleOptionTap('I need help.')}
                className="min-h-[136px] bg-[#B91C1C] hover:bg-[#991B1B] text-white rounded-3xl p-7 text-left flex items-center gap-5 transition-transform active:scale-[0.98]"
              >
                <AlertCircle className="w-12 h-12 shrink-0" />
                <span className="text-2xl sm:text-3xl font-bold leading-snug">
                  {t.emergencyBtnHelp}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleOptionTap('I am not feeling well.')}
                className="min-h-[136px] bg-[#B91C1C] hover:bg-[#991B1B] text-white rounded-3xl p-7 text-left flex items-center gap-5 transition-transform active:scale-[0.98]"
              >
                <HeartPulse className="w-12 h-12 shrink-0" />
                <span className="text-2xl sm:text-3xl font-bold leading-snug">
                  {t.emergencyBtnUnwell}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleOptionTap('Please call my family.')}
                className="min-h-[136px] bg-[#0F5C5C] hover:bg-[#0B4747] text-white rounded-3xl p-7 text-left flex items-center gap-5 transition-transform active:scale-[0.98]"
              >
                <PhoneCall className="w-12 h-12 shrink-0" />
                <span className="text-2xl sm:text-3xl font-bold leading-snug">
                  {t.emergencyBtnCallFamily}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleOptionTap('I am lost.', true)}
                className="min-h-[136px] bg-[#B45309] hover:bg-[#92400E] text-white rounded-3xl p-7 text-left flex items-center gap-5 transition-transform active:scale-[0.98]"
              >
                <MapPin className="w-12 h-12 shrink-0" />
                <span className="text-2xl sm:text-3xl font-bold leading-snug">
                  {t.emergencyBtnLost}
                </span>
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white border-2 border-[#D7CBB7] rounded-3xl p-7 sm:p-10 space-y-8 text-center">
            {/* Status Progression Indicator */}
            <div className="inline-flex items-center gap-3 px-5 py-3 rounded-2xl bg-[#E8F3F1] border border-[#B7D7D2] text-[#0F5C5C] text-lg font-bold">
              <CheckCircle2 className="w-6 h-6 shrink-0" />
              <span>
                {liveStatus === 'sending'
                  ? t.emergencySending
                  : liveStatus === 'delivered_primary'
                    ? `${t.emergencyDelivered} (${primaryContact?.name || 'Priya Kulkarni'})`
                    : `${t.emergencyEscalated} (${fallbackContact?.name || 'Arjun Kulkarni'})`}
              </span>
            </div>

            <div className="space-y-3">
              <h2 className="text-3xl sm:text-4xl font-bold text-[#14212E]">
                Stay calm, {state.patientProfile.preferredHonorific}. We are alerting{' '}
                {liveStatus === 'escalated_fallback'
                  ? fallbackContact?.name || 'Arjun'
                  : primaryContact?.name || 'Priya'}{' '}
                right now.
              </h2>
              <p className="text-xl text-[#43505E] max-w-2xl mx-auto">
                {t.emergencyReassurance}
              </p>
            </div>

            {/* Triggered Reason & Simulated Location if Lost */}
            <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl p-5 max-w-2xl mx-auto text-left space-y-2">
              <div className="text-lg font-semibold text-[#14212E]">
                Alert Sent: {activeAlert.reason}
              </div>
              <div className="text-base text-[#43505E]">
                Primary Contact: {primaryContact?.name} ({primaryContact?.phone})
              </div>
              {activeAlert.locationNote && (
                <div className="pt-2 border-t border-[#E2D9C8] flex items-start gap-2.5 text-lg font-medium text-[#92400E]">
                  <MapPin className="w-6 h-6 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Shared Current Location: </span>
                    <span>{activeAlert.locationNote}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Fallback Escalation Demo Controls */}
            {liveStatus === 'delivered_primary' && (
              <div className="bg-[#FDF4E7] border border-[#F3D8B3] rounded-2xl p-5 max-w-2xl mx-auto space-y-4">
                <p className="text-lg font-medium text-[#92400E] tabular-nums">
                  Auto-escalating to Fallback #1 ({fallbackContact?.name}) if no response in{' '}
                  <span className="font-bold">{secondsLeft}s</span>
                </p>
                <button
                  type="button"
                  onClick={handleInstantEscalate}
                  className="min-h-[52px] px-6 py-3 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-white text-lg font-semibold inline-flex items-center gap-2"
                >
                  <span>{t.emergencySimulateNoResponse}</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            )}

            {liveStatus === 'escalated_fallback' && (
              <div className="bg-[#FEF2F2] border border-[#FECACA] rounded-2xl p-5 max-w-2xl mx-auto text-lg font-semibold text-[#991B1B]">
                Escalation Active: SMS & Call Alert sent to {fallbackContact?.name} (
                {fallbackContact?.phone})
              </div>
            )}

            <div className="pt-2">
              <button
                type="button"
                onClick={handleResolveAndClose}
                className="min-h-[60px] px-8 py-4 rounded-2xl bg-[#0F5C5C] hover:bg-[#0B4747] text-white text-xl font-semibold"
              >
                {t.emergencyIAmSafe}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="max-w-4xl w-full mx-auto text-center text-base text-[#43505E]">
        All alerts are logged automatically in the Caregiver Portal for family & doctor review.
      </div>
    </div>
  );
}
