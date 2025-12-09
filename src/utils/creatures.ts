// Sistema de criaturas e combate

import { Creature, CreatureType, Resources, CreatureGenerationConditions, Environment } from '../types';
import { randomInt, randomChoice } from './procedural';
import { getEnvironmentCreatures, getEnvironmentDifficultyModifier, calculateDifficultyModifier, getRandomEnvironment } from './environments';

export const CREATURE_DEFINITIONS: Record<CreatureType, Omit<Creature, 'id' | 'health'>> = {
  goblin: {
    name: 'Goblin',
    type: 'goblin',
    level: 1,
    maxHealth: 80, // Aumentado para combates mais longos
    attack: 5,
    defense: 3, // Aumentado
    experienceReward: 15,
    goldReward: 10,
    resourceRewards: { gold: 5 },
    icon: '👹',
    color: '#228b22',
    description: 'Um pequeno goblin fraco mas ágil'
  },
  orc: {
    name: 'Orc',
    type: 'orc',
    level: 2,
    maxHealth: 150, // Aumentado
    attack: 12,
    defense: 8, // Aumentado
    experienceReward: 30,
    goldReward: 25,
    resourceRewards: { gold: 15, food: 3 },
    icon: '👺',
    color: '#8b4513',
    description: 'Um orc forte e agressivo'
  },
  wolf: {
    name: 'Lobo Selvagem',
    type: 'wolf',
    level: 1,
    maxHealth: 100, // Aumentado
    attack: 8,
    defense: 5, // Aumentado
    experienceReward: 20,
    goldReward: 15,
    resourceRewards: { pelts: 2, food: 2 },
    icon: '🐺',
    color: '#808080',
    description: 'Um lobo feroz da floresta'
  },
  skeleton: {
    name: 'Esqueleto',
    type: 'skeleton',
    level: 3,
    maxHealth: 120, // Aumentado
    attack: 10,
    defense: 12, // Aumentado (esqueletos são mais resistentes)
    experienceReward: 40,
    goldReward: 30,
    resourceRewards: { gold: 20 },
    icon: '💀',
    color: '#c0c0c0',
    description: 'Um esqueleto reanimado'
  },
  troll: {
    name: 'Troll',
    type: 'troll',
    level: 4,
    maxHealth: 250, // Aumentado
    attack: 18,
    defense: 15, // Aumentado
    experienceReward: 60,
    goldReward: 50,
    resourceRewards: { gold: 30, stone: 5 },
    icon: '👾',
    color: '#654321',
    description: 'Um troll grande e resistente'
  },
  bandit: {
    name: 'Bandido',
    type: 'bandit',
    level: 2,
    maxHealth: 120, // Aumentado
    attack: 10,
    defense: 6, // Aumentado
    experienceReward: 35,
    goldReward: 40,
    resourceRewards: { gold: 25 },
    icon: '🗡️',
    color: '#8b0000',
    description: 'Um bandido humano perigoso'
  },
  dragon: {
    name: 'Dragão',
    type: 'dragon',
    level: 10,
    maxHealth: 600, // Aumentado
    attack: 40,
    defense: 30, // Aumentado
    experienceReward: 200,
    goldReward: 200,
    resourceRewards: { gold: 100, food: 10 },
    icon: '🐉',
    color: '#dc143c',
    description: 'Um dragão poderoso e temível'
  }
};

export function generateCreature(conditions: CreatureGenerationConditions): Creature {
  // Determinar ambiente (padrão: aleatório se não especificado)
  const environment = conditions.environment || getRandomEnvironment();
  
  // Obter criaturas disponíveis no ambiente
  let availableTypes = getEnvironmentCreatures(environment);
  
  // Filtrar criaturas baseado no nível do jogador (garantir que sejam apropriadas)
  const playerLevel = conditions.playerLevel;
  availableTypes = availableTypes.filter(type => {
    const baseCreature = CREATURE_DEFINITIONS[type];
    // Criaturas muito acima do nível do jogador não aparecem
    return baseCreature.level <= playerLevel + 3;
  });
  
  // Se não houver criaturas apropriadas, usar todas disponíveis no ambiente
  if (availableTypes.length === 0) {
    availableTypes = getEnvironmentCreatures(environment);
  }
  
  // Escolher tipo de criatura do ambiente
  const creatureType = randomChoice(availableTypes);
  const baseCreature = CREATURE_DEFINITIONS[creatureType];
  
  // Calcular modificador de dificuldade
  const baseDifficultyModifier = getEnvironmentDifficultyModifier(environment);
  const finalDifficultyModifier = calculateDifficultyModifier(baseDifficultyModifier, {
    difficultyModifier: conditions.difficultyModifier,
    timeOfDay: conditions.timeOfDay,
    weather: conditions.weather,
    specialEvent: conditions.specialEvent
  });
  
  // Escalar criatura baseada no nível do jogador e dificuldade
  // Nível da criatura: entre 70% e 130% do nível do jogador (balanceado)
  const levelRange = 0.3; // ±30% de variação
  const creatureLevelMultiplier = 0.7 + (randomInt(0, 60) / 100); // 0.7 a 1.3
  const creatureLevel = Math.max(1, Math.floor(playerLevel * creatureLevelMultiplier));
  
  // Aplicar modificador de dificuldade
  const levelMultiplier = Math.max(0.5, creatureLevel / baseCreature.level) * finalDifficultyModifier;
  
  // Calcular stats com balanceamento
  // Garantir que criaturas sejam desafiadoras mas possíveis de vencer
  const scaledMaxHealth = Math.floor(baseCreature.maxHealth * levelMultiplier);
  const scaledAttack = Math.floor(baseCreature.attack * levelMultiplier);
  const scaledDefense = Math.floor(baseCreature.defense * levelMultiplier);
  
  // Recompensas escaladas (mais recompensas para criaturas mais difíceis)
  const rewardMultiplier = levelMultiplier * (1 + (finalDifficultyModifier - 1) * 0.5);
  const scaledExp = Math.floor(baseCreature.experienceReward * rewardMultiplier);
  const scaledGold = Math.floor(baseCreature.goldReward * rewardMultiplier);
  
  return {
    id: `creature_${Date.now()}_${randomInt(1000, 9999)}`,
    ...baseCreature,
    level: creatureLevel,
    maxHealth: scaledMaxHealth,
    health: scaledMaxHealth,
    attack: scaledAttack,
    defense: scaledDefense,
    experienceReward: scaledExp,
    goldReward: scaledGold,
    resourceRewards: baseCreature.resourceRewards ? {
      ...Object.fromEntries(
        Object.entries(baseCreature.resourceRewards).map(([key, value]) => [
          key,
          Math.floor((value || 0) * rewardMultiplier)
        ])
      )
    } as Partial<Resources> : undefined
  };
}

// Função de compatibilidade (mantida para não quebrar código existente)
export function generateCreatureLegacy(playerLevel: number): Creature {
  return generateCreature({
    playerLevel,
    environment: getRandomEnvironment()
  });
}

export interface DamageResult {
  damage: number;
  isCritical: boolean;
  isBlocked: boolean;
  blockedAmount: number;
  baseDamage: number;
}

export function calculateDamage(attack: number, defense: number, isPlayer: boolean = false, difficultyModifier: number = 1.0): DamageResult {
  // Chance de crítico baseada em agilidade (para jogador) ou aleatória (para criatura)
  const criticalChance = isPlayer ? 0.1 : 0.05; // 10% para jogador, 5% para criatura
  const isCritical = Math.random() < criticalChance;
  
  // Cálculo melhorado de dano
  // Dano mínimo baseado em porcentagem do ataque (garante dano significativo)
  const minDamagePercent = isPlayer ? 0.3 : 0.4; // Criaturas causam pelo menos 40% do ataque
  const minDamage = Math.max(1, Math.floor(attack * minDamagePercent));
  
  // Defesa efetiva reduzida (defesa não bloqueia tudo)
  const defenseReduction = isPlayer ? 0.6 : 0.5; // Criaturas ignoram mais defesa
  const effectiveDefense = Math.floor(defense * defenseReduction);
  
  // Dano base: ataque - defesa efetiva, mas nunca abaixo do mínimo
  let baseDamage = Math.max(minDamage, attack - effectiveDefense);
  
  // Aplicar modificador de dificuldade
  baseDamage = Math.floor(baseDamage * difficultyModifier);
  
  // Variação aleatória de ±20%
  const variance = randomInt(-20, 20);
  baseDamage = Math.floor(baseDamage * (1 + variance / 100));
  
  // Crítico aumenta dano em 75% (mais impactante)
  if (isCritical) {
    baseDamage = Math.floor(baseDamage * 1.75);
  }
  
  // Chance de bloqueio reduzida (defesa muito alta pode bloquear parte do dano)
  const blockChance = Math.min(0.25, defense / (attack * 3));
  const isBlocked = Math.random() < blockChance;
  const blockedAmount = isBlocked ? Math.floor(baseDamage * 0.25) : 0;
  
  const finalDamage = Math.max(1, baseDamage - blockedAmount);
  
  return {
    damage: finalDamage,
    isCritical,
    isBlocked,
    blockedAmount,
    baseDamage
  };
}

export function calculatePlayerDamage(playerAttack: number, creatureDefense: number, difficultyModifier: number = 1.0): DamageResult {
  return calculateDamage(playerAttack, creatureDefense, true, difficultyModifier);
}

export function calculateCreatureDamage(creatureAttack: number, playerDefense: number, difficultyModifier: number = 1.0): DamageResult {
  return calculateDamage(creatureAttack, playerDefense, false, difficultyModifier);
}

export function getPlayerAttack(playerAttributes: import('../types').Attributes, weaponBonus: number = 0): number {
  // Ataque baseado em força (principal), agilidade (secundária) e inteligência (bônus)
  // Força: 2.5x (principal)
  // Agilidade: 0.8x (velocidade e precisão)
  // Inteligência: 0.3x (táticas de combate)
  const baseAttack = Math.floor(
    playerAttributes.strength * 2.5 +
    playerAttributes.agility * 0.8 +
    playerAttributes.intelligence * 0.3
  );
  return baseAttack + weaponBonus;
}

export function getPlayerDefense(playerAttributes: import('../types').Attributes, armorBonus: number = 0): number {
  // Defesa baseada principalmente em resistência
  // Resistência: 2x (principal)
  // Agilidade: 0.5x (esquiva)
  const baseDefense = Math.floor(
    playerAttributes.endurance * 2 +
    playerAttributes.agility * 0.5
  );
  return baseDefense + armorBonus;
}

