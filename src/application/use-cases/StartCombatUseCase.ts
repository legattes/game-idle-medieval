// Use Case: StartCombat
// Caso de uso para iniciar um combate

import { GameState } from '../../domain/entities/GameState';
import { CombatState } from '../../domain/entities/CombatState';
import { Creature } from '../../domain/entities/Creature';
import { GameEngine } from '../../domain/services/GameEngine';
import { CreatureGenerator, CreatureGenerationConditions } from '../../domain/services/CreatureGenerator';
import { IGameRepository } from '../../domain/repositories/IGameRepository';

export interface StartCombatRequest {
  userId: string | null;
  creature: Creature; // Criatura selecionada pelo jogador
  environment?: string;
}

export interface StartCombatResponse {
  success: boolean;
  gameState?: GameState;
  error?: string;
}

export class StartCombatUseCase {
  constructor(
    private gameEngine: GameEngine,
    private gameRepository: IGameRepository,
    private creatureGenerator: CreatureGenerator
  ) {}

  async execute(request: StartCombatRequest): Promise<StartCombatResponse> {
    try {
      // Carregar estado atual
      const currentState = await this.gameRepository.load(request.userId);
      if (!currentState) {
        return { success: false, error: 'Estado do jogo não encontrado' };
      }

      // Verificar se já está em combate
      if (currentState.combat.isActive) {
        return { success: false, error: 'Você já está em combate!' };
      }

      // Verificar se jogador tem vida
      if (currentState.player.health <= 0) {
        return { success: false, error: 'Você está sem vida! Recupere-se antes de lutar.' };
      }

      // Processar progresso offline primeiro
      const processedState = this.gameEngine.processOfflineProgress(currentState);

      // Usar criatura fornecida na requisição
      const creature = request.creature;

      // Criar estado de combate
      const combatState = CombatState.start(
        creature,
        processedState.player.health,
        request.environment
      );

      // Atualizar estado do jogo
      const updatedState = processedState.updateCombat(combatState);

      // Salvar estado atualizado
      await this.gameRepository.save(request.userId, updatedState);

      return {
        success: true,
        gameState: updatedState
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Erro ao iniciar combate'
      };
    }
  }
}

