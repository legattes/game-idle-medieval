// Utilitários relacionados ao jogador

import { Player, Resources, ActionRewards, Attributes } from '../types';

export function createNewPlayer(name: string): Player {
  const baseAttributes: Attributes = {
    strength: 10,
    agility: 10,
    endurance: 10,
    intelligence: 10
  };
  
  const baseMaxHealth = 100;
  
  return {
    id: `player_${Date.now()}`,
    name,
    level: 1,
    experience: 0,
    experienceToNextLevel: 100,
    resources: {
      gold: 50,
      wood: 10,
      stone: 5,
      food: 5,
      fish: 0,
      pelts: 0
    },
    maxConcurrentActions: 1,
    lastSaveTime: Date.now(),
    health: baseMaxHealth,
    maxHealth: baseMaxHealth,
    attributes: baseAttributes,
    weaponId: undefined,
    armorId: undefined
  };
}

export function addExperience(player: Player, exp: number): Player {
  let newExp = player.experience + exp;
  let newLevel = player.level;
  let expToNext = player.experienceToNextLevel;
  
  // Calcular level ups
  while (newExp >= expToNext) {
    newExp -= expToNext;
    newLevel++;
    expToNext = calculateExpToNextLevel(newLevel);
    
    // Aumentar slots de ações a cada 3 níveis
    if (newLevel % 3 === 0) {
      // Isso será atualizado no GameState
    }
  }
  
  return {
    ...player,
    level: newLevel,
    experience: newExp,
    experienceToNextLevel: expToNext
  };
}

export function calculateExpToNextLevel(level: number): number {
  // Fórmula exponencial para experiência necessária
  return Math.floor(100 * Math.pow(1.5, level - 1));
}

export function calculateMaxConcurrentActions(level: number): number {
  // Começa com 1 ação, aumenta a cada 3 níveis
  return 1 + Math.floor((level - 1) / 3);
}

export function applyRewards(player: Player, rewards: ActionRewards): Player {
  let updated = { ...player };
  
  // Aplicar experiência
  if (rewards.experience) {
    updated = addExperience(updated, rewards.experience);
  }
  
  // Aplicar recursos
  if (rewards.resources) {
    updated.resources = { ...updated.resources };
    Object.entries(rewards.resources).forEach(([key, value]) => {
      if (value !== undefined) {
        const resourceKey = key as keyof Resources;
        updated.resources[resourceKey] = (updated.resources[resourceKey] || 0) + value;
      }
    });
  }
  
  return updated;
}

