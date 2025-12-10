// Use Case: PurchaseUpgrade
// Caso de uso para comprar um upgrade

import { GameState } from '../../domain/entities/GameState';
import { Upgrade } from '../../domain/entities/Upgrade';
import { GameEngine } from '../../domain/services/GameEngine';
import { IGameRepository } from '../../domain/repositories/IGameRepository';

export interface PurchaseUpgradeRequest {
  userId: string | null;
  upgradeId: string;
}

export interface PurchaseUpgradeResponse {
  success: boolean;
  gameState?: GameState;
  error?: string;
}

export class PurchaseUpgradeUseCase {
  constructor(
    private gameEngine: GameEngine,
    private gameRepository: IGameRepository
  ) {}

  async execute(request: PurchaseUpgradeRequest): Promise<PurchaseUpgradeResponse> {
    try {
      // Carregar estado atual
      const currentState = await this.gameRepository.load(request.userId);
      if (!currentState) {
        return { success: false, error: 'Estado do jogo não encontrado' };
      }

      // Processar progresso offline primeiro
      const processedState = this.gameEngine.processOfflineProgress(currentState);

      // Encontrar upgrade
      const upgrade = processedState.upgrades.find(u => u.id === request.upgradeId);
      if (!upgrade) {
        return { success: false, error: 'Upgrade não encontrado' };
      }

      // Verificar se pode melhorar
      if (!upgrade.canUpgrade()) {
        return { success: false, error: 'Este upgrade já está no nível máximo!' };
      }

      // Verificar se tem ouro suficiente
      const cost = upgrade.getNextLevelCost();
      if (!processedState.player.resources.hasEnough({ gold: cost })) {
        return { success: false, error: `Você precisa de ${cost} de ouro para comprar este upgrade!` };
      }

      // Aplicar upgrade
      const upgraded = upgrade.upgrade();
      const updatedUpgrades = processedState.upgrades.map(u => 
        u.id === request.upgradeId ? upgraded : u
      );

      // Deduzir ouro
      const updatedPlayer = processedState.player.subtractResources({ gold: cost });

      // Aplicar efeitos do upgrade (simplificado - precisa de UpgradeService)
      // Por enquanto, apenas atualizar o jogador
      const updatedState = processedState
        .updatePlayer(updatedPlayer)
        .updateUpgrades(updatedUpgrades);

      // Salvar estado atualizado
      await this.gameRepository.save(request.userId, updatedState);

      return {
        success: true,
        gameState: updatedState
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Erro ao comprar upgrade'
      };
    }
  }
}

