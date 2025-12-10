// Use Case: ExecuteCombatTurn
// Caso de uso para executar um turno de combate

import { GameState } from '../../domain/entities/GameState';
import { CombatEngine } from '../../domain/services/CombatEngine';
import { GameEngine } from '../../domain/services/GameEngine';
import { LuckSystem } from '../../domain/services/LuckSystem';
import { IGameRepository } from '../../domain/repositories/IGameRepository';

export interface ExecuteCombatTurnRequest {
  userId: string | null;
}

export interface ExecuteCombatTurnResponse {
  success: boolean;
  gameState?: GameState;
  error?: string;
}

export class ExecuteCombatTurnUseCase {
  constructor(
    private gameEngine: GameEngine,
    private combatEngine: CombatEngine,
    private gameRepository: IGameRepository,
    private luckSystem: LuckSystem
  ) {}

  async execute(request: ExecuteCombatTurnRequest): Promise<ExecuteCombatTurnResponse> {
    try {
      // Carregar estado atual
      const currentState = await this.gameRepository.load(request.userId);
      if (!currentState) {
        return { success: false, error: 'Estado do jogo não encontrado' };
      }

      // Verificar se está em combate
      if (!currentState.combat.isActive) {
        return { success: false, error: 'Você não está em combate!' };
      }

      // Executar round de combate
      const updatedCombat = this.combatEngine.executeCombatRound(
        currentState.combat,
        currentState.player,
        currentState.difficultyModifier
      );

      let updatedState = currentState.updateCombat(updatedCombat);
      let updatedPlayer = currentState.player.updateHealth(updatedCombat.playerHealth);

      // Verificar resultado do combate
      const isVictory = updatedCombat.result === 'victory' || 
                       (updatedCombat.creature && updatedCombat.creature.isDead()) ||
                       (updatedCombat.creatureHealth <= 0 && updatedCombat.creature);
      const isDefeat = updatedCombat.result === 'defeat' || updatedCombat.playerHealth <= 0;

      if (isDefeat) {
        // Jogador morreu - finalizar combate como derrota
        updatedState = updatedState
          .updatePlayer(updatedPlayer)
          .updateCombat(updatedCombat.end('defeat'));
      } else if (isVictory && updatedCombat.creature) {
        // Vitória - calcular sorte e aplicar recompensas
        const luckFactors = {
          baseLuck: 50, // Base de sorte (será expandido no futuro)
          levelBonus: updatedPlayer.level * 0.5 // Bônus por nível
        };
        const totalLuck = this.luckSystem.calculateTotalLuck(luckFactors);
        const luckMultiplier = this.luckSystem.getLootMultiplier(totalLuck);

        const rewards = this.combatEngine.getCombatRewards(updatedCombat.creature, luckMultiplier);
        
        if (rewards.experience) {
          updatedPlayer = updatedPlayer.addExperience(rewards.experience);
        }
        if (rewards.resources) {
          updatedPlayer = updatedPlayer.addResources(rewards.resources);
        }

        // Finalizar combate com recompensas
        updatedState = updatedState
          .updatePlayer(updatedPlayer)
          .updateCombat(updatedCombat.end('victory', rewards));
      } else {
        // Combate continua
        updatedState = updatedState
          .updatePlayer(updatedPlayer)
          .updateCombat(updatedCombat);
      }

      // Salvar estado atualizado
      await this.gameRepository.save(request.userId, updatedState);

      return {
        success: true,
        gameState: updatedState
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Erro ao executar turno de combate'
      };
    }
  }
}

