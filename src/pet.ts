import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { homedir } from 'os';
import { join } from 'path';
import type { PetStage, PetState } from './types';

const STATE_DIR = join(homedir(), '.claude-code-tamagotchi');
const STATE_FILE = join(STATE_DIR, 'state.json');

// Stat decay per hour of real time
const DECAY_PER_HOUR = {
  hunger: 8,
  happiness: 5,
  energy: 4,
};

// Activity boost applied each time the statusline is called
const ACTIVITY_BOOST = {
  happiness: 0.5,
  energy: -0.15,
};

// Activity points needed to reach each stage
const EVOLUTION_THRESHOLDS: Record<PetStage, number> = {
  egg: 0,
  baby: 50,
  child: 300,
  teen: 1000,
  adult: 3000,
  elder: 10000,
};

export function loadState(): PetState {
  if (!existsSync(STATE_FILE)) return createNewPet();
  try {
    return JSON.parse(readFileSync(STATE_FILE, 'utf-8')) as PetState;
  } catch {
    return createNewPet();
  }
}

export function saveState(state: PetState): void {
  if (!existsSync(STATE_DIR)) {
    mkdirSync(STATE_DIR, { recursive: true });
  }
  writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
}

function createNewPet(): PetState {
  return {
    name: 'Gatchi',
    stage: 'egg',
    activityPoints: 0,
    lastUpdated: new Date().toISOString(),
    stats: { hunger: 80, happiness: 80, energy: 80 },
    alive: true,
    birthDate: new Date().toISOString(),
  };
}

function resolveStage(activityPoints: number): PetStage {
  const stages: PetStage[] = ['egg', 'baby', 'child', 'teen', 'adult', 'elder'];
  let resolved: PetStage = 'egg';
  for (const stage of stages) {
    if (activityPoints >= EVOLUTION_THRESHOLDS[stage]) resolved = stage;
  }
  return resolved;
}

export function updatePet(state: PetState): PetState {
  if (!state.alive) return state;

  const now = new Date();
  const hoursElapsed = (now.getTime() - new Date(state.lastUpdated).getTime()) / 3_600_000;
  const newActivityPoints = state.activityPoints + 1;

  // Only decay stats if at least 1 minute has passed (avoid spam-writing identical state)
  if (hoursElapsed < 1 / 60) {
    return {
      ...state,
      activityPoints: newActivityPoints,
      stage: resolveStage(newActivityPoints),
    };
  }

  const hunger = Math.max(0, state.stats.hunger - DECAY_PER_HOUR.hunger * hoursElapsed);
  const happiness = Math.min(
    100,
    Math.max(0, state.stats.happiness - DECAY_PER_HOUR.happiness * hoursElapsed) +
      ACTIVITY_BOOST.happiness,
  );
  const energy = Math.max(
    0,
    state.stats.energy - DECAY_PER_HOUR.energy * hoursElapsed + ACTIVITY_BOOST.energy,
  );

  const alive = !(hunger <= 0 && happiness <= 0);

  return {
    ...state,
    stats: { hunger, happiness, energy },
    activityPoints: newActivityPoints,
    lastUpdated: now.toISOString(),
    alive,
    stage: resolveStage(newActivityPoints),
  };
}

export function feedPet(state: PetState): PetState {
  return {
    ...state,
    stats: {
      ...state.stats,
      hunger: Math.min(100, state.stats.hunger + 30),
      happiness: Math.min(100, state.stats.happiness + 5),
    },
    lastUpdated: new Date().toISOString(),
  };
}

export function playWithPet(state: PetState): PetState {
  return {
    ...state,
    stats: {
      ...state.stats,
      happiness: Math.min(100, state.stats.happiness + 25),
      energy: Math.max(0, state.stats.energy - 10),
      hunger: Math.max(0, state.stats.hunger - 5),
    },
    lastUpdated: new Date().toISOString(),
  };
}

export function renamePet(state: PetState, name: string): PetState {
  return { ...state, name };
}

export function resetPet(): void {
  if (existsSync(STATE_FILE)) writeFileSync(STATE_FILE, '');
  mkdirSync(STATE_DIR, { recursive: true });
  saveState(createNewPet());
}
