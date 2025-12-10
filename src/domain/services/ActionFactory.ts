// Domain Service: ActionFactory
// Cria ações baseadas no tipo

import { Action, ActionType, ActionRewards } from '../entities/Action';
import { ITimeProvider } from './GameEngine';

export interface ActionDefinition {
  name: string;
  description: string;
  baseDuration: number; // em milissegundos
  baseRewards: ActionRewards;
}

export class ActionFactory {
  private readonly definitions: Record<ActionType, ActionDefinition>;

  constructor(
    private timeProvider: ITimeProvider,
    definitions: Record<ActionType, ActionDefinition>
  ) {
    this.definitions = definitions;
  }

  create(type: ActionType, startTime?: number): Action {
    const definition = this.definitions[type];
    if (!definition) {
      throw new Error(`Tipo de ação ${type} não encontrado`);
    }

    const now = startTime || this.timeProvider.now();
    const id = `action_${now}_${Math.random().toString(36).substr(2, 9)}`;

    return Action.create(
      type,
      definition.name,
      definition.description,
      definition.baseDuration,
      definition.baseRewards,
      now
    );
  }

  getDefinition(type: ActionType): ActionDefinition {
    return this.definitions[type];
  }
}

