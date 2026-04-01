export type PetStage = 'egg' | 'baby' | 'child' | 'teen' | 'adult' | 'elder';

export interface PetStats {
  hunger: number;    // 0-100, decreases over time (higher = more full)
  happiness: number; // 0-100, decreases over time
  energy: number;    // 0-100, decreases when active, recovers when resting
}

export interface PetState {
  name: string;
  stage: PetStage;
  activityPoints: number; // total statusline calls — drives evolution
  lastUpdated: string;    // ISO timestamp of last stat decay calculation
  stats: PetStats;
  alive: boolean;
  birthDate: string; // ISO timestamp
}
