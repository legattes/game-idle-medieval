// Use Case: StartAction
// Caso de uso para iniciar uma ação no jogo

import { GameState } from '../../domain/entities/GameState';
import { Action, ActionType } from '../../domain/entities/Action';
import { GameEngine } from '../../domain/services/GameEngine';
import { IGameRepository } from '../../domain/repositories/IGameRepository';

export interface StartActionRequest {
  userId: string | null;
  actionType: ActionType;
}

export interface StartActionResponse {
  success: boolean;
  gameState?: GameState;
  error?: string;
}

export class StartActionUseCase {
  constructor(
    private gameEngine: GameEngine,
    private gameRepository: IGameRepository,
    private actionFactory: (type: ActionType) => Action
  ) {}

  async execute(request: StartActionRequest): Promise<StartActionResponse> {
    try {
      // Carregar estado atual
      const currentState = await this.gameRepository.load(request.userId);
      if (!currentState) {
        return { success: false, error: 'Estado do jogo não encontrado' };
      }

      // Processar progresso offline primeiro
      const processedState = this.gameEngine.processOfflineProgress(currentState);

      // Criar nova ação
      const newAction = this.actionFactory(request.actionType);

      // Iniciar ação através do GameEngine
      const updatedState = this.gameEngine.startAction(processedState, newAction);

      // Salvar estado atualizado
      await this.gameRepository.save(request.userId, updatedState);

      return {
        success: true,
        gameState: updatedState
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Erro ao iniciar ação'
      };
    }
  }
}

