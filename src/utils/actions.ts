// Sistema de ações do jogo

import { Action, ActionType, ActionRewards, Resources } from '../types';

export const ACTION_DEFINITIONS: Record<ActionType, {
  name: string;
  description: string;
  baseDuration: number; // em milissegundos
  baseRewards: ActionRewards;
}> = {
  hunt: {
    name: 'Caçar',
    description: 'Vá até a floresta e caçe animais selvagens',
    baseDuration: 5 * 60 * 1000, // 5 minutos
    baseRewards: {
      experience: 20,
      resources: {
        food: 3,
        pelts: 1,
        gold: 5
      }
    }
  },
  fish: {
    name: 'Pescar',
    description: 'Pesque no rio próximo à vila',
    baseDuration: 3 * 60 * 1000, // 3 minutos
    baseRewards: {
      experience: 15,
      resources: {
        fish: 2,
        food: 1,
        gold: 3
      }
    }
  },
  train: {
    name: 'Treinar',
    description: 'Pratique suas habilidades de combate',
    baseDuration: 10 * 60 * 1000, // 10 minutos
    baseRewards: {
      experience: 30,
      resources: {
        gold: 2
      }
    }
  },
  explore: {
    name: 'Explorar',
    description: 'Explore áreas desconhecidas do reino',
    baseDuration: 15 * 60 * 1000, // 15 minutos
    baseRewards: {
      experience: 40,
      resources: {
        gold: 10,
        wood: 2
      }
    }
  },
  craft: {
    name: 'Criar',
    description: 'Crie itens úteis usando seus recursos',
    baseDuration: 7 * 60 * 1000, // 7 minutos
    baseRewards: {
      experience: 25,
      resources: {
        gold: 8
      }
    }
  }
};

export function createAction(type: ActionType): Action {
  const definition = ACTION_DEFINITIONS[type];
  const now = Date.now();
  
  return {
    id: `action_${now}_${Math.random().toString(36).substr(2, 9)}`,
    type,
    name: definition.name,
    description: definition.description,
    duration: definition.baseDuration,
    startTime: now,
    endTime: now + definition.baseDuration,
    rewards: { ...definition.baseRewards },
    status: 'in_progress'
  };
}

export function calculateOfflineProgress(
  actions: Action[],
  lastUpdateTime: number
): {
  completedActions: Action[];
  updatedActions: Action[];
} {
  const now = Date.now();
  const completedActions: Action[] = [];
  const updatedActions: Action[] = [];
  
  actions.forEach(action => {
    if (action.status === 'in_progress') {
      if (now >= action.endTime) {
        completedActions.push({
          ...action,
          status: 'completed'
        });
      } else {
        updatedActions.push(action);
      }
    } else {
      updatedActions.push(action);
    }
  });
  
  return { completedActions, updatedActions };
}

export function applyActionRewards(
  resources: Resources,
  rewards: ActionRewards
): Resources {
  const updated = { ...resources };
  
  if (rewards.experience) {
    // Experiência será aplicada separadamente
  }
  
  if (rewards.resources) {
    Object.entries(rewards.resources).forEach(([key, value]) => {
      if (value !== undefined) {
        updated[key as keyof Resources] = (updated[key as keyof Resources] || 0) + value;
      }
    });
  }
  
  return updated;
}

export function getActionProgress(action: Action): number {
  if (action.status !== 'in_progress') {
    return action.status === 'completed' ? 100 : 0;
  }
  
  const now = Date.now();
  const elapsed = now - action.startTime;
  const progress = Math.min(100, (elapsed / action.duration) * 100);
  
  return Math.max(0, progress);
}

export function getTimeRemaining(action: Action): number {
  if (action.status !== 'in_progress') {
    return 0;
  }
  
  const now = Date.now();
  const remaining = action.endTime - now;
  
  return Math.max(0, remaining);
}

