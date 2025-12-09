// Sistema de missões com objetivos e progresso

import { Quest, QuestObjective, QuestProgress, QuestObjectiveType, ActionType, Resources } from '../types';
import { randomInt, randomChoice } from './procedural';

// Templates de objetivos por tipo de missão
const OBJECTIVE_TEMPLATES: Record<string, {
  objectives: Omit<QuestObjective, 'description'>[];
  generateDescription: (obj: QuestObjective) => string;
}> = {
  hunt: {
    objectives: [
      { type: 'complete_action', target: 10, actionType: 'hunt' },
      { type: 'complete_action', target: 15, actionType: 'hunt' },
      { type: 'complete_action', target: 20, actionType: 'hunt' },
      { type: 'gain_resource', target: 30, resourceType: 'pelts' },
      { type: 'gain_resource', target: 50, resourceType: 'food' }
    ],
    generateDescription: (obj) => {
      if (obj.type === 'complete_action') {
        return `Caçar ${obj.target} vezes`;
      }
      if (obj.type === 'gain_resource') {
        const names: Record<string, string> = {
          pelts: 'peles',
          food: 'comida',
          gold: 'ouro'
        };
        return `Coletar ${obj.target} ${names[obj.resourceType || ''] || obj.resourceType}`;
      }
      return '';
    }
  },
  fish: {
    objectives: [
      { type: 'complete_action', target: 10, actionType: 'fish' },
      { type: 'complete_action', target: 15, actionType: 'fish' },
      { type: 'complete_action', target: 20, actionType: 'fish' },
      { type: 'gain_resource', target: 30, resourceType: 'fish' },
      { type: 'gain_resource', target: 50, resourceType: 'food' }
    ],
    generateDescription: (obj) => {
      if (obj.type === 'complete_action') {
        return `Pescar ${obj.target} vezes`;
      }
      if (obj.type === 'gain_resource') {
        const names: Record<string, string> = {
          fish: 'peixes',
          food: 'comida'
        };
        return `Coletar ${obj.target} ${names[obj.resourceType || ''] || obj.resourceType}`;
      }
      return '';
    }
  },
  train: {
    objectives: [
      { type: 'complete_action', target: 5, actionType: 'train' },
      { type: 'complete_action', target: 10, actionType: 'train' },
      { type: 'complete_action', target: 15, actionType: 'train' },
      { type: 'reach_level', target: 5 },
      { type: 'reach_level', target: 10 }
    ],
    generateDescription: (obj) => {
      if (obj.type === 'complete_action') {
        return `Treinar ${obj.target} vezes`;
      }
      if (obj.type === 'reach_level') {
        return `Alcançar nível ${obj.target}`;
      }
      return '';
    }
  },
  explore: {
    objectives: [
      { type: 'complete_action', target: 5, actionType: 'explore' },
      { type: 'complete_action', target: 10, actionType: 'explore' },
      { type: 'gain_resource', target: 100, resourceType: 'gold' },
      { type: 'reach_level', target: 3 }
    ],
    generateDescription: (obj) => {
      if (obj.type === 'complete_action') {
        return `Explorar ${obj.target} vezes`;
      }
      if (obj.type === 'gain_resource') {
        return `Coletar ${obj.target} de ouro`;
      }
      if (obj.type === 'reach_level') {
        return `Alcançar nível ${obj.target}`;
      }
      return '';
    }
  },
  survival: {
    objectives: [
      { type: 'lose_health', target: 10 },
      { type: 'lose_health', target: 25 },
      { type: 'lose_health', target: 50 },
      { type: 'gain_resource', target: 20, resourceType: 'food' }
    ],
    generateDescription: (obj) => {
      if (obj.type === 'lose_health') {
        return `Perder ${obj.target} de vida`;
      }
      if (obj.type === 'gain_resource') {
        return `Coletar ${obj.target} de comida`;
      }
      return '';
    }
  },
  resource: {
    objectives: [
      { type: 'gain_resource', target: 50, resourceType: 'gold' },
      { type: 'gain_resource', target: 100, resourceType: 'gold' },
      { type: 'gain_resource', target: 50, resourceType: 'wood' },
      { type: 'gain_resource', target: 50, resourceType: 'stone' },
      { type: 'spend_gold', target: 100 }
    ],
    generateDescription: (obj) => {
      if (obj.type === 'gain_resource') {
        const names: Record<string, string> = {
          gold: 'ouro',
          wood: 'madeira',
          stone: 'pedra',
          food: 'comida',
          fish: 'peixes',
          pelts: 'peles'
        };
        return `Coletar ${obj.target} de ${names[obj.resourceType || ''] || obj.resourceType}`;
      }
      if (obj.type === 'spend_gold') {
        return `Gastar ${obj.target} de ouro`;
      }
      return '';
    }
  }
};

export function generateQuestObjective(questType: string): QuestObjective {
  const template = OBJECTIVE_TEMPLATES[questType];
  if (!template) {
    // Fallback genérico
    return {
      type: 'complete_action',
      target: randomInt(5, 15),
      actionType: 'hunt',
      description: 'Completar ações'
    };
  }
  
  const objectiveTemplate = randomChoice(template.objectives);
  const description = template.generateDescription(objectiveTemplate as QuestObjective);
  
  return {
    ...objectiveTemplate,
    description
  } as QuestObjective;
}

export function createQuestProgress(objectives: QuestObjective[]): QuestProgress {
  const progress: QuestProgress = {};
  
  objectives.forEach((obj, index) => {
    const key = getObjectiveKey(obj, index);
    progress[key] = 0;
  });
  
  return progress;
}

export function getObjectiveKey(objective: QuestObjective, index: number): string {
  // Criar uma chave única para cada objetivo
  // Para objetivos do mesmo tipo na mesma missão, usar o índice para diferenciar
  if (objective.type === 'complete_action' && objective.actionType) {
    return `${objective.type}_${objective.actionType}_${index}`;
  }
  if (objective.type === 'gain_resource' && objective.resourceType) {
    return `${objective.type}_${objective.resourceType}_${index}`;
  }
  if (objective.type === 'lose_health') {
    return `${objective.type}_${index}`;
  }
  if (objective.type === 'spend_gold') {
    return `${objective.type}_${index}`;
  }
  if (objective.type === 'reach_level') {
    return `${objective.type}_${index}`;
  }
  return `objective_${index}`;
}

export function updateQuestProgress(
  quest: Quest,
  eventType: QuestObjectiveType,
  value: number = 1,
  actionType?: ActionType,
  resourceType?: keyof Resources
): Quest {
  const updatedProgress = { ...quest.progress };
  let progressUpdated = false;
  
  quest.objectives.forEach((obj, index) => {
    const key = getObjectiveKey(obj, index);
    
    // Verificar se este objetivo corresponde ao evento
    if (obj.type === eventType) {
      let shouldUpdate = false;
      
      if (eventType === 'complete_action' && obj.actionType === actionType) {
        shouldUpdate = true;
      } else if (eventType === 'gain_resource' && obj.resourceType === resourceType) {
        shouldUpdate = true;
      } else if (eventType === 'lose_health' || eventType === 'spend_gold' || eventType === 'reach_level') {
        shouldUpdate = true;
      }
      
      if (shouldUpdate) {
        updatedProgress[key] = Math.min(
          (updatedProgress[key] || 0) + value,
          obj.target
        );
        progressUpdated = true;
      }
    }
  });
  
  if (!progressUpdated) {
    return quest;
  }
  
  // Verificar se a missão foi completada
  const isCompleted = quest.objectives.every((obj, index) => {
    const key = getObjectiveKey(obj, index);
    return (updatedProgress[key] || 0) >= obj.target;
  });
  
  return {
    ...quest,
    progress: updatedProgress,
    status: isCompleted ? 'completed' : (quest.status === 'available' ? 'in_progress' : quest.status)
  };
}

export function checkQuestCompletion(quest: Quest): boolean {
  return quest.objectives.every((obj, index) => {
    const key = getObjectiveKey(obj, index);
    return (quest.progress[key] || 0) >= obj.target;
  });
}

export function getQuestProgressPercent(quest: Quest): number {
  if (quest.objectives.length === 0) return 0;
  
  let totalProgress = 0;
  let totalTarget = 0;
  
  quest.objectives.forEach((obj, index) => {
    const key = getObjectiveKey(obj, index);
    const current = quest.progress[key] || 0;
    totalProgress += Math.min(current, obj.target);
    totalTarget += obj.target;
  });
  
  return totalTarget > 0 ? (totalProgress / totalTarget) * 100 : 0;
}

