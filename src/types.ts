export type UserIdentity =
  | 'Student'
  | 'Exam aspirant'
  | 'Freelancer'
  | 'Content creator'
  | 'Professional'
  | 'Gamer'
  | 'Parent'
  | 'Other';

export interface UserProfile {
  username: string;
  age: number;
  identity: UserIdentity;
  subIdentity: string;
  joinedAt: string;
  soundMuted: boolean;
  soundVolume: number; // 0.0 to 1.0
  soundStyle: 'zen' | 'retro' | 'sitar';
  theme: 'light' | 'dark';
  focusGoalMinutes: number;
}

export interface FocusSession {
  id: string;
  type: 'pomodoro' | 'custom' | 'stopwatch';
  durationMinutes: number;
  distractionCount: number;
  completed: boolean;
  timestamp: string; // ISO string
  notes: string;
  aiFeedback?: string;
}

export interface DistractionIntercept {
  id: string;
  app: string;
  reason: string;
  timestamp: string; // ISO string
  allowed: boolean; // whether they ended up going anyway or stayed strong
}

export interface AppConfig {
  name: string;
  category: string;
  suggestedPrompt: string;
}
