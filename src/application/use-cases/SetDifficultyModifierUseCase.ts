// Use Case: SetDifficultyModifier
// Caso de uso para ajustar modificador de dificuldade

import { GameState } from '../../domain/entities/GameState';
import { GameEngine } from '../../domain/services/GameEngine';
import { IGameRepository } from '../../domain/repositories/IGameRepository';

export interface SetDifficultyModifierRequest {
  userId: string | null;
  modifier: number; // 0.5 a 2.0
}

export interface SetDifficultyModifierResponse {
  success: boolean;
  gameState?: GameState;
  error?: string;
}

export class SetDifficultyModifierUseCase {
  constructor(
    private gameEngine: GameEngine,
    private gameRepository: IGameRepository
  ) {}

  async execute(request: SetDifficultyModifierRequest): Promise<SetDifficultyModifierResponse> {
    try {
      // Validar modificador
      if (request.modifier < 0.5 || request.modifier > 2.0) {
        return { success: false, error: 'Modificador deve estar entre 0.5 e 2.0' };
      }

      // Carregar estado atual
      const currentState = await this.gameRepository.load(request.userId);
      if (!currentState) {
        return { success: false, error: 'Estado do jogo não encontrado' };
      }

      // Processar progresso offline primeiro
      const processedState = this.gameEngine.processOfflineProgress(currentState);

      // Atualizar modificador de dificuldade
      const updatedState = processedState.updateDifficultyModifier(request.modifier);

      // Salvar estado atualizado
      await this.gameRepository.save(request.userId, updatedState);

      return {
        success: true,
        gameState: updatedState
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Erro ao ajustar dificuldade'
      };
    }
  }
}

