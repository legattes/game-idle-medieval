// Use Case: CollectActionRewards
// Caso de uso para coletar recompensas de uma ação completada

import { GameState } from '../../domain/entities/GameState';
import { GameEngine } from '../../domain/services/GameEngine';
import { IGameRepository } from '../../domain/repositories/IGameRepository';

export interface CollectActionRewardsRequest {
  userId: string | null;
  actionId: string;
}

export interface CollectActionRewardsResponse {
  success: boolean;
  gameState?: GameState;
  error?: string;
}

export class CollectActionRewardsUseCase {
  constructor(
    private gameEngine: GameEngine,
    private gameRepository: IGameRepository
  ) {}

  async execute(request: CollectActionRewardsRequest): Promise<CollectActionRewardsResponse> {
    try {
      // Carregar estado atual
      const currentState = await this.gameRepository.load(request.userId);
      if (!currentState) {
        return { success: false, error: 'Estado do jogo não encontrado' };
      }

      // Processar progresso offline primeiro
      const processedState = this.gameEngine.processOfflineProgress(currentState);

      // Coletar recompensas através do GameEngine
      const updatedState = this.gameEngine.collectActionRewards(processedState, request.actionId);

      // Salvar estado atualizado
      await this.gameRepository.save(request.userId, updatedState);

      return {
        success: true,
        gameState: updatedState
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Erro ao coletar recompensas'
      };
    }
  }
}

