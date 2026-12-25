import React, { createContext, useContext, useEffect, useState } from 'react';
import { DEFAULT_SMRITICARE_STATE } from '../data/defaultData';
import { TRANSLATIONS, type Translations } from '../data/translations';
import type {
  EmergencyAlertLog,
  EmergencyContact,
  FamilyMember,
  ItemLocation,
  LanguageCode,
  MedicineItem,
  MemoryTopic,
  MoodType,
  RoutineTask,
  SmritiCareState,
} from '../types/smriticare';

const STORAGE_KEY = 'smriticare_state_v1';

interface SmritiContextValue {
  state: SmritiCareState;
  t: Translations;
  setLanguage: (lang: LanguageCode) => void;
  recordMood: (mood: MoodType) => void;
  toggleRoutineTask: (taskId: string) => void;
  addRoutineTask: (task: Omit<RoutineTask, 'id' | 'completed'>) => void;
  deleteRoutineTask: (taskId: string) => void;
  addFamilyMember: (member: Omit<FamilyMember, 'id'>) => void;
  deleteFamilyMember: (id: string) => void;
  addMemoryTopic: (topic: Omit<MemoryTopic, 'id'>) => void;
  deleteMemoryTopic: (id: string) => void;
  addItemLocation: (item: Omit<ItemLocation, 'id'>) => void;
  deleteItemLocation: (id: string) => void;
  toggleMedicineGameEnabled: (enabled: boolean) => void;
  addMedicineItem: (item: Omit<MedicineItem, 'id'>) => void;
  updateMedicineItem: (item: MedicineItem) => void;
  deleteMedicineItem: (id: string) => void;
  updateEmergencyContact: (contact: EmergencyContact) => void;
  triggerEmergencyAlert: (reason: string, includeLocation?: boolean) => EmergencyAlertLog;
  updateAlertStatus: (alertId: string, status: EmergencyAlertLog['status'], fallbackName?: string) => void;
  recordGameSession: (avgResponseSeconds: number, accuracyPercent: number, nextDdaLevel?: number) => void;
  resetDemoData: () => void;
}

const SmritiContext = createContext<SmritiContextValue | null>(null);

function loadInitialState(): SmritiCareState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SMRITICARE_STATE;
    const parsed = JSON.parse(raw) as Partial<SmritiCareState>;
    return {
      ...DEFAULT_SMRITICARE_STATE,
      ...parsed,
      medicineGameEnabled:
        parsed.medicineGameEnabled ?? DEFAULT_SMRITICARE_STATE.medicineGameEnabled,
      medicines: parsed.medicines ?? DEFAULT_SMRITICARE_STATE.medicines,
      patientProfile: {
        ...DEFAULT_SMRITICARE_STATE.patientProfile,
        ...(parsed.patientProfile || {}),
      },
    };
  } catch {
    return DEFAULT_SMRITICARE_STATE;
  }
}

export function SmritiProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SmritiCareState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('Could not persist SmritiCare state to localStorage:', err);
    }
  }, [state]);

  const setLanguage = (lang: LanguageCode) => {
    setState((prev) => ({ ...prev, language: lang }));
  };

  const recordMood = (mood: MoodType) => {
    const nowTime = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setState((prev) => {
      const updatedHistory = [...prev.cognitiveHistory];
      if (updatedHistory.length > 0) {
        const lastIdx = updatedHistory.length - 1;
        updatedHistory[lastIdx] = {
          ...updatedHistory[lastIdx],
          mood,
        };
      }
      return {
        ...prev,
        cognitiveHistory: updatedHistory,
        lastMoodCheckIn: {
          mood,
          timestamp: `Today, ${nowTime}`,
        },
      };
    });
  };

  const toggleRoutineTask = (taskId: string) => {
    setState((prev) => {
      const routineTasks = prev.routineTasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      );
      const completedCount = routineTasks.filter((t) => t.completed).length;
      const updatedHistory = [...prev.cognitiveHistory];
      if (updatedHistory.length > 0) {
        const lastIdx = updatedHistory.length - 1;
        updatedHistory[lastIdx] = {
          ...updatedHistory[lastIdx],
          tasksCompleted: completedCount,
          tasksTotal: routineTasks.length,
        };
      }
      return {
        ...prev,
        routineTasks,
        cognitiveHistory: updatedHistory,
      };
    });
  };

  const addRoutineTask = (task: Omit<RoutineTask, 'id' | 'completed'>) => {
    const newTask: RoutineTask = {
      ...task,
      id: `task-${Date.now()}`,
      completed: false,
    };
    setState((prev) => ({
      ...prev,
      routineTasks: [...prev.routineTasks, newTask],
    }));
  };

  const deleteRoutineTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      routineTasks: prev.routineTasks.filter((t) => t.id !== taskId),
    }));
  };

  const addFamilyMember = (member: Omit<FamilyMember, 'id'>) => {
    const newMember: FamilyMember = {
      ...member,
      id: `fam-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      familyMembers: [...prev.familyMembers, newMember],
    }));
  };

  const deleteFamilyMember = (id: string) => {
    setState((prev) => ({
      ...prev,
      familyMembers: prev.familyMembers.filter((f) => f.id !== id),
    }));
  };

  const addMemoryTopic = (topic: Omit<MemoryTopic, 'id'>) => {
    const newTopic: MemoryTopic = {
      ...topic,
      id: `topic-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      memoryTopics: [...prev.memoryTopics, newTopic],
    }));
  };

  const deleteMemoryTopic = (id: string) => {
    setState((prev) => ({
      ...prev,
      memoryTopics: prev.memoryTopics.filter((m) => m.id !== id),
    }));
  };

  const addItemLocation = (item: Omit<ItemLocation, 'id'>) => {
    const newItem: ItemLocation = {
      ...item,
      id: `item-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      itemLocations: [...prev.itemLocations, newItem],
    }));
  };

  const deleteItemLocation = (id: string) => {
    setState((prev) => ({
      ...prev,
      itemLocations: prev.itemLocations.filter((i) => i.id !== id),
    }));
  };

  const toggleMedicineGameEnabled = (enabled: boolean) => {
    setState((prev) => ({ ...prev, medicineGameEnabled: enabled }));
  };

  const addMedicineItem = (item: Omit<MedicineItem, 'id'>) => {
    const newMed: MedicineItem = {
      ...item,
      id: `med-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      medicines: [...prev.medicines, newMed],
    }));
  };

  const updateMedicineItem = (item: MedicineItem) => {
    setState((prev) => ({
      ...prev,
      medicines: prev.medicines.map((m) => (m.id === item.id ? item : m)),
    }));
  };

  const deleteMedicineItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      medicines: prev.medicines.filter((m) => m.id !== id),
    }));
  };

  const updateEmergencyContact = (contact: EmergencyContact) => {
    setState((prev) => ({
      ...prev,
      emergencyContacts: prev.emergencyContacts.map((c) => (c.id === contact.id ? contact : c)),
    }));
  };

  const triggerEmergencyAlert = (reason: string, includeLocation = false): EmergencyAlertLog => {
    const primary = state.emergencyContacts.find((c) => c.tier === 'primary');
    const newAlert: EmergencyAlertLog = {
      id: `alert-${Date.now()}`,
      timestamp: new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }),
      reason,
      locationNote: includeLocation ? state.patientProfile.simulatedLocation : undefined,
      primaryContactName: primary?.name || 'Priya Kulkarni',
      status: 'sending',
    };
    setState((prev) => ({
      ...prev,
      emergencyAlerts: [newAlert, ...prev.emergencyAlerts],
    }));
    return newAlert;
  };

  const updateAlertStatus = (
    alertId: string,
    status: EmergencyAlertLog['status'],
    fallbackName?: string
  ) => {
    setState((prev) => ({
      ...prev,
      emergencyAlerts: prev.emergencyAlerts.map((a) =>
        a.id === alertId
          ? {
              ...a,
              status,
              fallbackContactName: fallbackName ?? a.fallbackContactName,
            }
          : a
      ),
    }));
  };

  const recordGameSession = (
    avgResponseSeconds: number,
    accuracyPercent: number,
    nextDdaLevel?: number
  ) => {
    setState((prev) => {
      const updatedHistory = [...prev.cognitiveHistory];
      if (updatedHistory.length > 0) {
        const lastIdx = updatedHistory.length - 1;
        const current = updatedHistory[lastIdx];
        const totalGames = current.gamesPlayed + 1;
        const blendedSpeed = Number(
          ((current.avgResponseSeconds * current.gamesPlayed + avgResponseSeconds) / totalGames).toFixed(
            1
          )
        );
        const blendedAcc = Math.round(
          (current.accuracyPercent * current.gamesPlayed + accuracyPercent) / totalGames
        );
        updatedHistory[lastIdx] = {
          ...current,
          gamesPlayed: totalGames,
          avgResponseSeconds: blendedSpeed,
          accuracyPercent: blendedAcc,
        };
      }
      return {
        ...prev,
        cognitiveHistory: updatedHistory,
        ddaLevel: nextDdaLevel ?? prev.ddaLevel,
      };
    });
  };

  const resetDemoData = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SMRITICARE_STATE));
    setState(DEFAULT_SMRITICARE_STATE);
  };

  const t = TRANSLATIONS[state.language];

  return (
    <SmritiContext.Provider
      value={{
        state,
        t,
        setLanguage,
        recordMood,
        toggleRoutineTask,
        addRoutineTask,
        deleteRoutineTask,
        addFamilyMember,
        deleteFamilyMember,
        addMemoryTopic,
        deleteMemoryTopic,
        addItemLocation,
        deleteItemLocation,
        toggleMedicineGameEnabled,
        addMedicineItem,
        updateMedicineItem,
        deleteMedicineItem,
        updateEmergencyContact,
        triggerEmergencyAlert,
        updateAlertStatus,
        recordGameSession,
        resetDemoData,
      }}
    >
      {children}
    </SmritiContext.Provider>
  );
}

export function useSmriti() {
  const ctx = useContext(SmritiContext);
  if (!ctx) throw new Error('useSmriti must be used within SmritiProvider');
  return ctx;
}
