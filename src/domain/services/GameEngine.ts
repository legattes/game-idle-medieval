// Domain Service: GameEngine
// Orquestra a lógica de jogo pura, sem dependências externas

import { GameState } from '../entities/GameState';
import { Player } from '../entities/Player';
import { Action, ActionType } from '../entities/Action';
import { Quest } from '../entities/Quest';

export interface ITimeProvider {
  now(): number;
}

export class GameEngine {
  constructor(private timeProvider: ITimeProvider) {}

  /**
   * Processa progresso offline das ações
   */
  processOfflineProgress(gameState: GameState): GameState {
    const now = this.timeProvider.now();
    const timeDiff = now - gameState.lastUpdateTime;

    if (timeDiff <= 0) return gameState;

    let updatedState = gameState;
    const completedActions: Action[] = [];

    // Processar cada ação
    updatedState.activeActions.forEach(action => {
      if (action.status === 'in_progress' && action.isCompleted(now)) {
        completedActions.push(action.markCompleted());
      }
    });

    // Remover ações completadas e aplicar recompensas
    if (completedActions.length > 0) {
      let updatedPlayer = updatedState.player;
      let updatedQuests = [...updatedState.availableQuests];

      completedActions.forEach(action => {
        // Aplicar recompensas ao jogador
        if (action.rewards.experience) {
          updatedPlayer = updatedPlayer.addExperience(action.rewards.experience);
        }
        if (action.rewards.resources) {
          updatedPlayer = updatedPlayer.addResources(action.rewards.resources);
        }

        // Atualizar progresso das missões
        updatedQuests = updatedQuests.map(quest => {
          if (quest.isCompleted()) return quest;
          // Lógica de atualização de progresso de missões
          return quest;
        });
      });

      // Remover ações completadas
      const remainingActions = updatedState.activeActions.filter(
        action => !completedActions.some(ca => ca.id === action.id)
      );

      updatedState = updatedState.updatePlayer(updatedPlayer);
      updatedState = updatedState.updateActions(remainingActions);
      updatedState = updatedState.updateQuests(updatedQuests);
    }

    return updatedState;
  }

  /**
   * Valida se pode iniciar uma nova ação
   */
  canStartAction(gameState: GameState, actionType: ActionType): boolean {
    const inProgressActions = gameState.activeActions.filter(
      a => a.status === 'in_progress'
    );
    return inProgressActions.length < gameState.player.maxConcurrentActions;
  }

  /**
   * Inicia uma nova ação
   */
  startAction(gameState: GameState, action: Action): GameState {
    if (!this.canStartAction(gameState, action.type)) {
      throw new Error(`Limite de ações simultâneas atingido (${gameState.player.maxConcurrentActions})`);
    }

    const newActions = [...gameState.activeActions, action];
    return gameState.updateActions(newActions);
  }

  /**
   * Coleta recompensas de uma ação completada
   */
  collectActionRewards(gameState: GameState, actionId: string): GameState {
    const action = gameState.activeActions.find(a => a.id === actionId);
    if (!action) {
      throw new Error(`Ação ${actionId} não encontrada`);
    }
    if (action.status !== 'completed') {
      throw new Error('Ação ainda não está completa');
    }

    let updatedPlayer = gameState.player;

    // Aplicar recompensas
    if (action.rewards.experience) {
      updatedPlayer = updatedPlayer.addExperience(action.rewards.experience);
    }
    if (action.rewards.resources) {
      updatedPlayer = updatedPlayer.addResources(action.rewards.resources);
    }

    // Remover ação
    const remainingActions = gameState.activeActions.filter(a => a.id !== actionId);

    return gameState
      .updatePlayer(updatedPlayer)
      .updateActions(remainingActions);
  }
}

