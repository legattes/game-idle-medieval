// Use Case: CompleteQuest
// Caso de uso para completar uma missão

import { GameState } from '../../domain/entities/GameState';
import { GameEngine } from '../../domain/services/GameEngine';
import { QuestProgressService } from '../../domain/services/QuestProgressService';
import { QuestGenerator } from '../../domain/services/QuestGenerator';
import { IGameRepository } from '../../domain/repositories/IGameRepository';

export interface CompleteQuestRequest {
  userId: string | null;
  questId: string;
}

export interface CompleteQuestResponse {
  success: boolean;
  gameState?: GameState;
  error?: string;
}

export class CompleteQuestUseCase {
  constructor(
    private gameEngine: GameEngine,
    private questProgressService: QuestProgressService,
    private questGenerator: QuestGenerator,
    private gameRepository: IGameRepository
  ) {}

  async execute(request: CompleteQuestRequest): Promise<CompleteQuestResponse> {
    try {
      // Carregar estado atual
      const currentState = await this.gameRepository.load(request.userId);
      if (!currentState) {
        return { success: false, error: 'Estado do jogo não encontrado' };
      }

      // Processar progresso offline primeiro
      const processedState = this.gameEngine.processOfflineProgress(currentState);

      // Encontrar missão
      const quest = processedState.availableQuests.find(q => q.id === request.questId);
      if (!quest) {
        return { success: false, error: 'Missão não encontrada' };
      }

      // Verificar se está completa
      if (!this.questProgressService.isQuestComplete(quest)) {
        return { success: false, error: 'Missão ainda não está completa' };
      }

      // Marcar como completa e aplicar recompensas
      const completedQuest = quest.markCompleted();
      let updatedPlayer = processedState.player;

      // Aplicar recompensas
      if (completedQuest.rewards.experience) {
        updatedPlayer = updatedPlayer.addExperience(completedQuest.rewards.experience);
      }
      if (completedQuest.rewards.resources) {
        updatedPlayer = updatedPlayer.addResources(completedQuest.rewards.resources);
      }

      // Atualizar lista de missões
      const updatedQuests = processedState.availableQuests.map(q =>
        q.id === request.questId ? completedQuest : q
      );

      // Adicionar à lista de completadas
      const completedQuests = [...processedState.completedQuests, request.questId];

      // Remover missões completadas e gerar novas se necessário
      const activeQuests = updatedQuests.filter(q => !q.isCompleted());
      const questsToGenerate = Math.max(0, 3 - activeQuests.length);
      const newQuests = questsToGenerate > 0
        ? this.questGenerator.generateMultiple(questsToGenerate)
        : [];

      const finalQuests = [...activeQuests, ...newQuests];

      // Atualizar estado
      const updatedState = processedState
        .updatePlayer(updatedPlayer)
        .updateQuests(finalQuests)
        .updateCompletedQuests(completedQuests);

      // Salvar estado atualizado
      await this.gameRepository.save(request.userId, finalState);

      return {
        success: true,
        gameState: finalState
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Erro ao completar missão'
      };
    }
  }
}

