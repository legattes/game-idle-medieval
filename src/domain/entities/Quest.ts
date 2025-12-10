// Entity: Quest
// Representa uma missão do jogo

import { Resources } from '../value-objects/Resources';
import { ActionType } from './Action';

export type QuestType = 'hunt' | 'collect' | 'explore' | 'train' | 'story' | 'survival' | 'resource';
export type QuestStatus = 'available' | 'in_progress' | 'completed' | 'failed';
export type QuestObjectiveType = 
  | 'complete_action'
  | 'lose_health'
  | 'gain_resource'
  | 'spend_gold'
  | 'reach_level'
  | 'complete_upgrade';

export interface QuestRequirements {
  level?: number;
  resources?: Partial<Resources>;
  completedQuests?: string[];
}

export interface QuestRewards {
  experience: number;
  resources?: Partial<Resources>;
}

export interface QuestObjective {
  type: QuestObjectiveType;
  target: number;
  actionType?: ActionType;
  resourceType?: keyof Resources;
  upgradeId?: string;
  description: string;
}

export interface QuestProgress {
  [key: string]: number;
}

export class Quest {
  constructor(
    public readonly id: string,
    public readonly title: string,
    public readonly description: string,
    public readonly type: QuestType,
    public readonly requirements: QuestRequirements | undefined,
    public readonly rewards: QuestRewards,
    public readonly status: QuestStatus,
    public readonly generatedAt: number,
    public readonly objectives: readonly QuestObjective[],
    public readonly progress: QuestProgress
  ) {}

  // Verifica se a missão está completa
  isCompleted(): boolean {
    return this.status === 'completed';
  }

  // Atualiza progresso
  updateProgress(key: string, value: number): Quest {
    const newProgress = { ...this.progress, [key]: value };
    const isComplete = this.objectives.every((obj, idx) => {
      const progressKey = `${obj.type}_${idx}`;
      return (newProgress[progressKey] || 0) >= obj.target;
    });

    return new Quest(
      this.id,
      this.title,
      this.description,
      this.type,
      this.requirements,
      this.rewards,
      isComplete ? 'completed' : this.status,
      this.generatedAt,
      this.objectives,
      newProgress
    );
  }

  // Marca como completa
  markCompleted(): Quest {
    return new Quest(
      this.id,
      this.title,
      this.description,
      this.type,
      this.requirements,
      this.rewards,
      'completed',
      this.generatedAt,
      this.objectives,
      this.progress
    );
  }
}

