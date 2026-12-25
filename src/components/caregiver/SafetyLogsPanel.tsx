import { useState } from 'react';
import { Check, Phone, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useSmriti } from '../../context/SmritiContext';
import type { EmergencyContact } from '../../types/smriticare';

export function SafetyLogsPanel() {
  const { state, updateEmergencyContact, updateAlertStatus } = useSmriti();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<EmergencyContact | null>(null);

  const startEdit = (contact: EmergencyContact) => {
    setEditingId(contact.id);
    setDraft({ ...contact });
  };

  const saveEdit = () => {
    if (!draft) return;
    updateEmergencyContact(draft);
    setEditingId(null);
    setDraft(null);
  };

  const getTierLabel = (tier: EmergencyContact['tier']) => {
    if (tier === 'primary') return 'Primary Caregiver';
    if (tier === 'fallback_1') return 'Fallback Contact #1';
    return 'Fallback Contact #2';
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'sending':
        return { text: 'Sending Alert...', style: 'text-[#B45309] bg-[#FDF4E7]' };
      case 'delivered_primary':
        return { text: 'Delivered to Primary', style: 'text-[#0F5C5C] bg-[#E8F3F1]' };
      case 'escalated_fallback':
        return { text: 'Escalated to Fallback #1', style: 'text-[#991B1B] bg-[#FEF2F2]' };
      default:
        return { text: 'Resolved', style: 'text-[#15803D] bg-[#F0FDF4]' };
    }
  };

  return (
    <div className="space-y-10">
      {/* Emergency Contacts Tier Configuration */}
      <section className="space-y-5">
        <div>
          <h2 className="text-2xl font-bold text-[#14212E] flex items-center gap-2.5">
            <Phone className="w-6 h-6 text-[#0F5C5C]" />
            <span>Emergency Contacts & Escalation Chain</span>
          </h2>
          <p className="text-sm text-[#43505E]">
            Alerts notify the Primary Caregiver first and escalate automatically to Fallback #1 if
            unacknowledged.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {state.emergencyContacts.map((contact) => {
            const isEditing = editingId === contact.id && draft;
            return (
              <div
                key={contact.id}
                className="bg-white border border-[#E2D9C8] rounded-2xl p-5 space-y-4 flex flex-col justify-between"
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <div className="text-xs font-bold text-[#0F5C5C]">
                      {getTierLabel(contact.tier)}
                    </div>
                    <input
                      type="text"
                      value={draft.name}
                      onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] border border-[#D7CBB7] text-sm"
                      placeholder="Name"
                    />
                    <input
                      type="text"
                      value={draft.relationship}
                      onChange={(e) => setDraft({ ...draft, relationship: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] border border-[#D7CBB7] text-sm"
                      placeholder="Relationship"
                    />
                    <input
                      type="text"
                      value={draft.phone}
                      onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-[#FAF7F2] border border-[#D7CBB7] text-sm font-mono-tabular"
                      placeholder="Phone"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={saveEdit}
                        className="flex-1 py-2 rounded-lg bg-[#0F5C5C] text-white text-xs font-semibold flex items-center justify-center gap-1"
                      >
                        <Check className="w-4 h-4" />
                        <span>Save</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="px-3 py-2 rounded-lg border border-[#D7CBB7] text-xs font-semibold"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="space-y-1.5">
                      <div className="text-xs font-semibold text-[#0F5C5C]">
                        {getTierLabel(contact.tier)}
                      </div>
                      <h3 className="text-lg font-bold text-[#14212E]">{contact.name}</h3>
                      <p className="text-sm text-[#43505E]">{contact.relationship}</p>
                      <p className="text-base font-semibold text-[#14212E] font-mono-tabular pt-1">
                        {contact.phone}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => startEdit(contact)}
                      className="self-start px-3.5 py-1.5 rounded-lg border border-[#D7CBB7] hover:bg-[#FAF7F2] text-xs font-semibold text-[#14212E]"
                    >
                      Edit Contact
                    </button>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Timestamped Alert Logs */}
      <section className="space-y-4 pt-6 border-t border-[#E2D9C8]">
        <div>
          <h2 className="text-2xl font-bold text-[#14212E] flex items-center gap-2.5">
            <ShieldAlert className="w-6 h-6 text-[#B91C1C]" />
            <span>Emergency Alert History</span>
          </h2>
          <p className="text-sm text-[#43505E]">
            Live log of every help request triggered from Patient Mode with delivery & escalation
            status.
          </p>
        </div>

        <div className="bg-white border border-[#E2D9C8] rounded-2xl overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2D9C8] bg-[#FAF7F2] text-xs font-semibold text-[#43505E]">
                <th className="py-3.5 px-4">Timestamp</th>
                <th className="py-3.5 px-4">Trigger Reason</th>
                <th className="py-3.5 px-4">Contacts Notified</th>
                <th className="py-3.5 px-4">Delivery Status</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE7DA] text-sm">
              {state.emergencyAlerts.map((alert) => {
                const badge = getStatusLabel(alert.status);
                return (
                  <tr key={alert.id} className="hover:bg-[#FAF7F2]/60">
                    <td className="py-3.5 px-4 font-mono-tabular text-[#43505E] whitespace-nowrap">
                      {alert.timestamp}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#14212E]">{alert.reason}</div>
                      {alert.locationNote && (
                        <div className="text-xs text-[#92400E] mt-0.5">{alert.locationNote}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-[#43505E]">
                      <div>Primary: {alert.primaryContactName}</div>
                      {alert.fallbackContactName && (
                        <div className="text-xs text-[#991B1B]">
                          Escalated: {alert.fallbackContactName}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-lg text-xs font-semibold ${badge.style}`}
                      >
                        {badge.text}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      {alert.status !== 'resolved' ? (
                        <button
                          type="button"
                          onClick={() => updateAlertStatus(alert.id, 'resolved')}
                          className="px-3 py-1.5 rounded-lg bg-[#0F5C5C] text-white text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Mark Resolved</span>
                        </button>
                      ) : (
                        <span className="text-xs text-[#6B7682]">Closed</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
