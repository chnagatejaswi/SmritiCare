export type LanguageCode = 'en' | 'hi' | 'te';

export type AppMode = 'patient' | 'caregiver';

export type PatientView = 'home' | 'calm' | 'saathi' | 'games';

export type CaregiverTab = 'overview' | 'vault' | 'routine' | 'medicine' | 'safety';

export type MoodType = 'calm' | 'tired' | 'anxious';

export type MedicineRoutineTime = 'morning' | 'afternoon' | 'night';

export interface MedicineItem {
  id: string;
  name: string;
  purpose: string;
  routineTime: MedicineRoutineTime;
  photoUrl: string;
}

export interface PatientProfile {
  name: string;
  preferredHonorific: string;
  age: number;
  hometown: string;
  livingWith: string;
  simulatedLocation: string;
  avatarUrl: string;
  caregiverPin: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  relationship: string;
  memoryNote: string;
  photoUrl: string;
}

export interface MemoryTopic {
  id: string;
  category: string;
  value: string;
  notes: string;
}

export interface RoutineTask {
  id: string;
  time: string;
  title: string;
  description: string;
  category: 'medication' | 'meal' | 'walk' | 'music' | 'general';
  completed: boolean;
}

export interface ItemLocation {
  id: string;
  item: string;
  location: string;
}

export interface EmergencyContact {
  id: string;
  tier: 'primary' | 'fallback_1' | 'fallback_2';
  name: string;
  relationship: string;
  phone: string;
}

export interface EmergencyAlertLog {
  id: string;
  timestamp: string;
  reason: string;
  locationNote?: string;
  primaryContactName: string;
  fallbackContactName?: string;
  status: 'sending' | 'delivered_primary' | 'escalated_fallback' | 'resolved';
}

export interface DailyCognitiveRecord {
  day: string;
  date: string;
  gamesPlayed: number;
  avgResponseSeconds: number;
  accuracyPercent: number;
  mood: MoodType;
  tasksCompleted: number;
  tasksTotal: number;
}

export interface SmritiCareState {
  language: LanguageCode;
  patientProfile: PatientProfile;
  familyMembers: FamilyMember[];
  memoryTopics: MemoryTopic[];
  routineTasks: RoutineTask[];
  itemLocations: ItemLocation[];
  medicineGameEnabled: boolean;
  medicines: MedicineItem[];
  emergencyContacts: EmergencyContact[];
  emergencyAlerts: EmergencyAlertLog[];
  cognitiveHistory: DailyCognitiveRecord[];
  lastMoodCheckIn: { mood: MoodType; timestamp: string } | null;
  ddaLevel: number; // 1 = Gentle, 2 = Balanced, 3 = Engaging
}
