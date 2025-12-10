// Domain Service: QuestProgressService
// Gerencia progresso e conclusão de missões

import { Quest, QuestObjectiveType } from '../entities/Quest';
import { ActionType } from '../entities/Action';
import { Resources } from '../value-objects/Resources';

export class QuestProgressService {
  /**
   * Atualiza progresso de uma missão baseado em um evento
   */
  updateQuestProgress(
    quest: Quest,
    objectiveType: QuestObjectiveType,
    amount: number,
    actionType?: ActionType,
    resourceType?: keyof Resources
  ): Quest {
    if (quest.isCompleted()) {
      return quest;
    }

    let updatedQuest = quest;

    // Atualizar progresso de cada objetivo relevante
    quest.objectives.forEach((objective, idx) => {
      const progressKey = `${objective.type}_${idx}`;
      let shouldUpdate = false;
      let progressAmount = amount;

      switch (objectiveType) {
        case 'complete_action':
          if (objective.type === 'complete_action' && objective.actionType === actionType) {
            shouldUpdate = true;
          }
          break;
        case 'gain_resource':
          if (objective.type === 'gain_resource' && objective.resourceType === resourceType) {
            shouldUpdate = true;
          }
          break;
        case 'spend_gold':
          if (objective.type === 'spend_gold') {
            shouldUpdate = true;
          }
          break;
        case 'reach_level':
          if (objective.type === 'reach_level') {
            shouldUpdate = true;
            progressAmount = amount; // nível atual
          }
          break;
        case 'lose_health':
          if (objective.type === 'lose_health') {
            shouldUpdate = true;
          }
          break;
        case 'complete_upgrade':
          if (objective.type === 'complete_upgrade' && objective.upgradeId) {
            shouldUpdate = true;
          }
          break;
      }

      if (shouldUpdate) {
        const currentProgress = quest.progress[progressKey] || 0;
        const newProgress = Math.min(objective.target, currentProgress + progressAmount);
        updatedQuest = updatedQuest.updateProgress(progressKey, newProgress);
      }
    });

    return updatedQuest;
  }

  /**
   * Verifica se uma missão está completa
   */
  isQuestComplete(quest: Quest): boolean {
    return quest.objectives.every((objective, idx) => {
      const progressKey = `${objective.type}_${idx}`;
      const progress = quest.progress[progressKey] || 0;
      return progress >= objective.target;
    });
  }

  /**
   * Marca missão como completa se todos os objetivos foram atingidos
   */
  checkAndCompleteQuest(quest: Quest): Quest {
    if (this.isQuestComplete(quest) && !quest.isCompleted()) {
      return quest.markCompleted();
    }
    return quest;
  }
}

