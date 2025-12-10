// Entity: Action
// Representa uma ação do jogador

import { Resources } from '../value-objects/Resources';

export type ActionType = 'hunt' | 'fish' | 'train' | 'explore' | 'craft';
export type ActionStatus = 'pending' | 'in_progress' | 'completed' | 'failed';

export interface ActionRewards {
  experience?: number;
  resources?: Partial<{
    gold: number;
    wood: number;
    stone: number;
    food: number;
    fish: number;
    pelts: number;
  }>;
}

export class Action {
  constructor(
    public readonly id: string,
    public readonly type: ActionType,
    public readonly name: string,
    public readonly description: string,
    public readonly duration: number, // em milissegundos
    public readonly startTime: number,
    public readonly endTime: number,
    public readonly rewards: ActionRewards,
    public readonly status: ActionStatus
  ) {
    // Validações
    if (duration <= 0) throw new Error('Duração deve ser positiva');
    if (endTime <= startTime) throw new Error('Tempo de término deve ser após início');
  }

  // Verifica se a ação está completa
  isCompleted(currentTime: number): boolean {
    return this.status === 'completed' || (this.status === 'in_progress' && currentTime >= this.endTime);
  }

  // Calcula progresso (0-100)
  getProgress(currentTime: number): number {
    if (this.status === 'completed') return 100;
    if (this.status !== 'in_progress') return 0;
    
    const elapsed = currentTime - this.startTime;
    const progress = Math.min(100, (elapsed / this.duration) * 100);
    return Math.max(0, progress);
  }

  // Calcula tempo restante em milissegundos
  getTimeRemaining(currentTime: number): number {
    if (this.status !== 'in_progress') return 0;
    return Math.max(0, this.endTime - currentTime);
  }

  // Marca como completa
  markCompleted(): Action {
    return new Action(
      this.id,
      this.type,
      this.name,
      this.description,
      this.duration,
      this.startTime,
      this.endTime,
      this.rewards,
      'completed'
    );
  }

  // Factory method
  static create(
    type: ActionType,
    name: string,
    description: string,
    duration: number,
    rewards: ActionRewards,
    startTime?: number
  ): Action {
    const now = startTime || Date.now();
    const id = `action_${now}_${Math.random().toString(36).substr(2, 9)}`;
    
    return new Action(
      id,
      type,
      name,
      description,
      duration,
      now,
      now + duration,
      rewards,
      'in_progress'
    );
  }
}

