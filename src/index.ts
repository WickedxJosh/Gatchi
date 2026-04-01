#!/usr/bin/env node
import { renderStatus, renderStatusLine } from './display';
import { feedPet, loadState, playWithPet, renamePet, resetPet, saveState, updatePet } from './pet';

const [, , command, ...args] = process.argv;

switch (command) {
  case 'statusline': {
    const state = loadState();
    const updated = updatePet(state);
    saveState(updated);
    process.stdout.write(renderStatusLine(updated));
    break;
  }

  case 'status': {
    const state = loadState();
    const updated = updatePet(state);
    saveState(updated);
    console.log(renderStatus(updated));
    break;
  }

  case 'feed': {
    const state = feedPet(updatePet(loadState()));
    saveState(state);
    console.log(`Fed ${state.name}! 🍎`);
    console.log(renderStatus(state));
    break;
  }

  case 'play': {
    const state = playWithPet(updatePet(loadState()));
    saveState(state);
    console.log(`Played with ${state.name}! 🎉`);
    console.log(renderStatus(state));
    break;
  }

  case 'name': {
    const newName = args[0];
    if (!newName) {
      console.error('Usage: claude-code-tamagotchi name <new-name>');
      process.exit(1);
    }
    const state = renamePet(loadState(), newName);
    saveState(state);
    console.log(`Renamed to ${newName}!`);
    break;
  }

  case 'reset': {
    resetPet();
    console.log('🥚 A new egg has appeared...');
    break;
  }

  default: {
    console.log(`claude-code-tamagotchi — a virtual pet for your Claude Code status line

Commands:
  statusline       Output the status line string (used by Claude Code)
  status           Show detailed pet stats
  feed             Feed your pet (+30 hunger, +5 happiness)
  play             Play with your pet (+25 happiness, -10 energy)
  name <name>      Rename your pet
  reset            Reset your pet and start over

Setup (~/.claude/settings.json):
  {
    "statusLine": {
      "type": "command",
      "command": "bunx claude-code-tamagotchi statusline",
      "padding": 0
    }
  }

Evolution stages (by activity points):
  🥚 egg → 🐣 baby (50) → 🐥 child (300) → 🦊 teen (1000) → 🐲 adult (3000) → 🌟🐲 elder (10000)`);
    break;
  }
}
