// Use Case: GetCombatOptions
// Retorna 3 opções de combate (fácil, médio, difícil)

import { Creature } from '../../domain/entities/Creature';
import { CreatureGenerator, CreatureGenerationConditions } from '../../domain/services/CreatureGenerator';
import { GameEngine } from '../../domain/services/GameEngine';
import { IGameRepository } from '../../domain/repositories/IGameRepository';

export interface CombatOption {
  creature: Creature;
  difficulty: 'easy' | 'medium' | 'hard';
  difficultyStars: number; // 1-5 estrelas
  estimatedDifficulty: string;
}

export interface GetCombatOptionsRequest {
  userId: string | null;
  environment?: string;
}

export interface GetCombatOptionsResponse {
  success: boolean;
  options?: CombatOption[];
  error?: string;
}

export class GetCombatOptionsUseCase {
  constructor(
    private gameEngine: GameEngine,
    private gameRepository: IGameRepository,
    private creatureGenerator: CreatureGenerator
  ) {}

  async execute(request: GetCombatOptionsRequest): Promise<GetCombatOptionsResponse> {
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

      // Processar progresso offline primeiro
      const processedState = this.gameEngine.processOfflineProgress(currentState);
      const playerLevel = processedState.player.level;

      // Gerar 3 criaturas com dificuldades diferentes
      const options: CombatOption[] = [];

      // Fácil: nível do jogador - 2 a nível do jogador
      const easyCreature = this.generateCreatureForDifficulty(
        playerLevel,
        -2,
        0,
        request.environment
      );
      options.push({
        creature: easyCreature,
        difficulty: 'easy',
        difficultyStars: 1,
        estimatedDifficulty: 'Fácil'
      });

      // Médio: nível do jogador a nível do jogador + 1
      const mediumCreature = this.generateCreatureForDifficulty(
        playerLevel,
        0,
        1,
        request.environment
      );
      options.push({
        creature: mediumCreature,
        difficulty: 'medium',
        difficultyStars: 3,
        estimatedDifficulty: 'Médio'
      });

      // Difícil: nível do jogador + 1 a nível do jogador + 3
      const hardCreature = this.generateCreatureForDifficulty(
        playerLevel,
        1,
        3,
        request.environment
      );
      options.push({
        creature: hardCreature,
        difficulty: 'hard',
        difficultyStars: 5,
        estimatedDifficulty: 'Difícil'
      });

      return {
        success: true,
        options
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Erro ao buscar opções de combate'
      };
    }
  }

  private generateCreatureForDifficulty(
    playerLevel: number,
    minLevelOffset: number,
    maxLevelOffset: number,
    environment?: string
  ): Creature {
    const targetLevel = playerLevel + minLevelOffset + Math.floor(Math.random() * (maxLevelOffset - minLevelOffset + 1));
    const actualLevel = Math.max(1, targetLevel);

    const conditions: CreatureGenerationConditions = {
      playerLevel: actualLevel,
      environment,
      difficultyModifier: 0 // Usar nível para controlar dificuldade
    };

    return this.creatureGenerator.generate(conditions);
  }
}

