// Infrastructure: GameStateSerializer
// Serviço compartilhado para serialização/deserialização de GameState

import { GameState } from '../../domain/entities/GameState';
import { Player } from '../../domain/entities/Player';
import { Action } from '../../domain/entities/Action';
import { Quest } from '../../domain/entities/Quest';
import { Upgrade } from '../../domain/entities/Upgrade';
import { CombatState } from '../../domain/entities/CombatState';
import { Creature } from '../../domain/entities/Creature';

export class GameStateSerializer {
  /**
   * Serializa GameState para formato JSON
   */
  serialize(gameState: GameState): any {
    return {
      player: gameState.player.toJSON(),
      activeActions: gameState.activeActions.map(a => this.serializeAction(a)),
      availableQuests: gameState.availableQuests.map(q => this.serializeQuest(q)),
      completedQuests: gameState.completedQuests,
      upgrades: gameState.upgrades.map(u => this.serializeUpgrade(u)),
      combat: this.serializeCombatState(gameState.combat),
      difficultyModifier: gameState.difficultyModifier,
      lastUpdateTime: gameState.lastUpdateTime
    };
  }

  /**
   * Deserializa JSON para GameState
   */
  deserialize(data: any): GameState {
    const player = Player.fromJSON(data.player);
    
    const actions = (data.activeActions || []).map((a: any) => this.deserializeAction(a));
    const quests = (data.availableQuests || []).map((q: any) => this.deserializeQuest(q));
    const upgrades = (data.upgrades || []).map((u: any) => this.deserializeUpgrade(u));
    const combat = this.deserializeCombatState(data.combat || {});

    return new GameState(
      player,
      actions,
      quests,
      data.completedQuests || [],
      upgrades,
      combat,
      data.difficultyModifier || 1.0,
      data.lastUpdateTime || Date.now()
    );
  }

  private serializeAction(action: Action): any {
    return {
      id: action.id,
      type: action.type,
      name: action.name,
      description: action.description,
      duration: action.duration,
      startTime: action.startTime,
      endTime: action.endTime,
      rewards: action.rewards,
      status: action.status
    };
  }

  private deserializeAction(data: any): Action {
    return new Action(
      data.id,
      data.type,
      data.name,
      data.description,
      data.duration,
      data.startTime,
      data.endTime,
      data.rewards,
      data.status
    );
  }

  private serializeQuest(quest: Quest): any {
    return {
      id: quest.id,
      title: quest.title,
      description: quest.description,
      type: quest.type,
      requirements: quest.requirements,
      rewards: quest.rewards,
      status: quest.status,
      generatedAt: quest.generatedAt,
      objectives: quest.objectives,
      progress: quest.progress
    };
  }

  private deserializeQuest(data: any): Quest {
    return new Quest(
      data.id,
      data.title,
      data.description,
      data.type,
      data.requirements,
      data.rewards,
      data.status,
      data.generatedAt,
      data.objectives || [],
      data.progress || {}
    );
  }

  private serializeUpgrade(upgrade: Upgrade): any {
    return {
      id: upgrade.id,
      name: upgrade.name,
      description: upgrade.description,
      category: upgrade.category,
      baseCost: upgrade.baseCost,
      level: upgrade.level,
      maxLevel: upgrade.maxLevel,
      effect: upgrade.effect,
      icon: upgrade.icon
    };
  }

  private deserializeUpgrade(data: any): Upgrade {
    return new Upgrade(
      data.id,
      data.name,
      data.description,
      data.category,
      data.baseCost,
      data.level,
      data.maxLevel,
      data.effect,
      data.icon
    );
  }

  private serializeCombatState(combat: CombatState): any {
    return {
      isActive: combat.isActive,
      creature: combat.creature ? this.serializeCreature(combat.creature) : null,
      playerHealth: combat.playerHealth,
      creatureHealth: combat.creatureHealth,
      turn: combat.turn,
      log: combat.log,
      result: combat.result,
      environment: combat.environment
    };
  }

  private deserializeCombatState(data: any): CombatState {
    if (!data.isActive || !data.creature) {
      return CombatState.create();
    }

    const creature = this.deserializeCreature(data.creature);
    return CombatState.start(
      creature,
      data.playerHealth,
      data.environment
    );
  }

  private serializeCreature(creature: Creature): any {
    return {
      id: creature.id,
      name: creature.name,
      type: creature.type,
      level: creature.level,
      health: creature.health,
      maxHealth: creature.maxHealth,
      attack: creature.attack,
      defense: creature.defense,
      experienceReward: creature.experienceReward,
      goldReward: creature.goldReward,
      resourceRewards: creature.resourceRewards,
      icon: creature.icon,
      color: creature.color,
      description: creature.description
    };
  }

  private deserializeCreature(data: any): Creature {
    return new Creature(
      data.id,
      data.name,
      data.type,
      data.level,
      data.health,
      data.maxHealth,
      data.attack,
      data.defense,
      data.experienceReward,
      data.goldReward,
      data.resourceRewards || {},
      data.icon,
      data.color,
      data.description
    );
  }
}

