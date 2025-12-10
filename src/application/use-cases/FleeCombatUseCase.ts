// Use Case: FleeCombat
// Caso de uso para fugir de um combate

import { GameState } from '../../domain/entities/GameState';
import { CombatState } from '../../domain/entities/CombatState';
import { GameEngine } from '../../domain/services/GameEngine';
import { IGameRepository } from '../../domain/repositories/IGameRepository';

export interface FleeCombatRequest {
  userId: string | null;
}

export interface FleeCombatResponse {
  success: boolean;
  gameState?: GameState;
  error?: string;
}

export class FleeCombatUseCase {
  constructor(
    private gameEngine: GameEngine,
    private gameRepository: IGameRepository
  ) {}

  async execute(request: FleeCombatRequest): Promise<FleeCombatResponse> {
    try {
      console.log('FleeCombatUseCase: executando', request.userId);
      
      // Carregar estado atual
      const currentState = await this.gameRepository.load(request.userId);
      if (!currentState) {
        console.error('FleeCombatUseCase: estado não encontrado');
        return { success: false, error: 'Estado do jogo não encontrado' };
      }

      console.log('FleeCombatUseCase: estado carregado', {
        isActive: currentState.combat.isActive,
        result: currentState.combat.result
      });

      // Verificar se está em combate ou se há um resultado (vitória/derrota)
      if (!currentState.combat.isActive && 
          currentState.combat.result !== 'victory' && 
          currentState.combat.result !== 'defeat') {
        console.log('FleeCombatUseCase: não está em combate');
        return { success: false, error: 'Você não está em combate!' };
      }

      // Limpar combate (fechar após vitória/derrota ou fugir durante combate)
      const clearedCombat = currentState.combat.clear();
      console.log('FleeCombatUseCase: combate limpo', {
        isActive: clearedCombat.isActive,
        result: clearedCombat.result
      });
      
      const updatedState = currentState.updateCombat(clearedCombat);

      // Salvar estado atualizado
      await this.gameRepository.save(request.userId, updatedState);
      console.log('FleeCombatUseCase: estado salvo');

      return {
        success: true,
        gameState: updatedState
      };
    } catch (error: any) {
      console.error('FleeCombatUseCase: erro', error);
      return {
        success: false,
        error: error.message || 'Erro ao fugir do combate'
      };
    }
  }
}

