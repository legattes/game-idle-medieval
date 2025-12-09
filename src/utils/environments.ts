// Sistema de ambientes e geração procedural de criaturas

import { Environment, EnvironmentData, CreatureType } from '../types';

export const ENVIRONMENTS: Record<Environment, EnvironmentData> = {
  forest: {
    id: 'forest',
    name: 'Floresta',
    description: 'Uma floresta densa e misteriosa',
    availableCreatures: ['wolf', 'goblin', 'orc', 'bandit'],
    difficultyModifier: 1.0,
    icon: '🌲'
  },
  cave: {
    id: 'cave',
    name: 'Caverna',
    description: 'Uma caverna escura e perigosa',
    availableCreatures: ['goblin', 'skeleton', 'troll'],
    difficultyModifier: 1.1,
    icon: '🕳️'
  },
  mountain: {
    id: 'mountain',
    name: 'Montanha',
    description: 'Picos rochosos e íngremes',
    availableCreatures: ['orc', 'troll', 'dragon'],
    difficultyModifier: 1.15,
    icon: '⛰️'
  },
  plains: {
    id: 'plains',
    name: 'Planícies',
    description: 'Campos abertos e vastos',
    availableCreatures: ['wolf', 'bandit', 'orc'],
    difficultyModifier: 0.9,
    icon: '🌾'
  },
  swamp: {
    id: 'swamp',
    name: 'Pântano',
    description: 'Um pântano úmido e traiçoeiro',
    availableCreatures: ['goblin', 'skeleton', 'troll'],
    difficultyModifier: 1.05,
    icon: '🌊'
  },
  dungeon: {
    id: 'dungeon',
    name: 'Masmorra',
    description: 'Uma masmorra sombria e cheia de perigos',
    availableCreatures: ['skeleton', 'troll', 'dragon'],
    difficultyModifier: 1.2,
    icon: '🏰'
  },
  castle: {
    id: 'castle',
    name: 'Castelo',
    description: 'Um castelo abandonado',
    availableCreatures: ['skeleton', 'bandit', 'dragon'],
    difficultyModifier: 1.1,
    icon: '🏯'
  }
};

export function getEnvironmentCreatures(environment: Environment): CreatureType[] {
  return ENVIRONMENTS[environment].availableCreatures;
}

export function getEnvironmentDifficultyModifier(environment: Environment): number {
  return ENVIRONMENTS[environment].difficultyModifier;
}

export function getRandomEnvironment(): Environment {
  const environments = Object.keys(ENVIRONMENTS) as Environment[];
  return environments[Math.floor(Math.random() * environments.length)];
}

// Função para calcular dificuldade balanceada baseada em condições
export function calculateDifficultyModifier(
  baseModifier: number,
  conditions: {
    difficultyModifier?: number;
    timeOfDay?: 'day' | 'night';
    weather?: 'clear' | 'rain' | 'fog';
    specialEvent?: string;
  }
): number {
  let modifier = baseModifier;
  
  // Modificador de dificuldade explícito (-0.3 a +0.3)
  if (conditions.difficultyModifier !== undefined) {
    modifier += conditions.difficultyModifier;
  }
  
  // Condições futuras (preparado para implementação)
  if (conditions.timeOfDay === 'night') {
    // Criaturas podem ser mais fortes à noite (futuro)
    modifier += 0.1;
  }
  
  if (conditions.weather === 'fog') {
    // Visibilidade reduzida pode aumentar dificuldade (futuro)
    modifier += 0.05;
  }
  
  // Limitar entre 0.5 e 1.5 para manter balanceamento
  return Math.max(0.5, Math.min(1.5, modifier));
}

