import type { PetStage, PetState } from './types';

const SPRITES: Record<PetStage, string> = {
  egg: '🥚',
  baby: '🐣',
  child: '🐥',
  teen: '🦊',
  adult: '🐲',
  elder: '🌟🐲',
};

function getMoodEmoji(state: PetState): string {
  if (!state.alive) return '💀';
  const { hunger, happiness, energy } = state.stats;
  if (hunger < 15) return '😫';
  if (energy < 15) return '😴';
  if (happiness < 15) return '😢';
  const avg = (hunger + happiness + energy) / 3;
  if (avg >= 85) return '🤩';
  if (avg >= 65) return '😊';
  if (avg >= 45) return '😐';
  if (avg >= 25) return '😕';
  return '😰';
}

function bar(value: number, segments = 5): string {
  const filled = Math.round((value / 100) * segments);
  return '█'.repeat(filled) + '░'.repeat(segments - filled);
}

export function renderStatusLine(state: PetState): string {
  if (!state.alive) {
    return `💀 ${state.name} has perished... run \`claude-code-tamagotchi reset\``;
  }
  const sprite = SPRITES[state.stage];
  const mood = getMoodEmoji(state);
  const avg = (state.stats.hunger + state.stats.happiness + state.stats.energy) / 3;
  return `${sprite}${mood} ${state.name} [${bar(avg)}]`;
}

export function renderStatus(state: PetState): string {
  const sprite = SPRITES[state.stage];
  const mood = getMoodEmoji(state);
  const ageDays = Math.floor(
    (Date.now() - new Date(state.birthDate).getTime()) / 86_400_000,
  );
  const nextStagePoints = getNextStagePoints(state.stage);
  const progressLine =
    nextStagePoints !== null
      ? `Progress to next stage: ${state.activityPoints} / ${nextStagePoints} pts`
      : `Max stage reached! (${state.activityPoints} pts total)`;

  const lines = [
    `${sprite} ${state.name} ${mood}`,
    `Stage: ${state.stage}   Age: ${ageDays}d`,
    progressLine,
    ``,
    `  Hunger:    [${bar(state.stats.hunger)}] ${Math.round(state.stats.hunger)}%`,
    `  Happiness: [${bar(state.stats.happiness)}] ${Math.round(state.stats.happiness)}%`,
    `  Energy:    [${bar(state.stats.energy)}] ${Math.round(state.stats.energy)}%`,
  ];

  if (!state.alive) {
    lines.unshift('💀  YOUR PET HAS DIED  💀', '');
    lines.push('', 'Run `claude-code-tamagotchi reset` to start over.');
  }

  return lines.join('\n');
}

function getNextStagePoints(stage: PetStage): number | null {
  const order: PetStage[] = ['egg', 'baby', 'child', 'teen', 'adult', 'elder'];
  const thresholds: Record<PetStage, number> = {
    egg: 0,
    baby: 50,
    child: 300,
    teen: 1000,
    adult: 3000,
    elder: 10000,
  };
  const idx = order.indexOf(stage);
  if (idx === -1 || idx === order.length - 1) return null;
  return thresholds[order[idx + 1]];
}
