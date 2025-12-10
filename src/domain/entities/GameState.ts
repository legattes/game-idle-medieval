// Entity: GameState
// Representa o estado completo do jogo

import { Player } from './Player';
import { Action } from './Action';
import { Quest } from './Quest';
import { Upgrade } from './Upgrade';
import { CombatState } from './CombatState';

export class GameState {
  constructor(
    public readonly player: Player,
    public readonly activeActions: readonly Action[],
    public readonly availableQuests: readonly Quest[],
    public readonly completedQuests: readonly string[],
    public readonly upgrades: readonly Upgrade[],
    public readonly combat: CombatState,
    public readonly difficultyModifier: number,
    public readonly lastUpdateTime: number
  ) {
    // Validações de invariantes
    if (difficultyModifier < 0.5 || difficultyModifier > 2.0) {
      throw new Error('Modificador de dificuldade deve estar entre 0.5 e 2.0');
    }
  }

  // Métodos de domínio retornam novas instâncias
  updatePlayer(newPlayer: Player): GameState {
    return new GameState(
      newPlayer,
      this.activeActions,
      this.availableQuests,
      this.completedQuests,
      this.upgrades,
      this.combat,
      this.difficultyModifier,
      Date.now()
    );
  }

  updateActions(newActions: readonly Action[]): GameState {
    return new GameState(
      this.player,
      newActions,
      this.availableQuests,
      this.completedQuests,
      this.upgrades,
      this.combat,
      this.difficultyModifier,
      Date.now()
    );
  }

  updateQuests(newQuests: readonly Quest[]): GameState {
    return new GameState(
      this.player,
      this.activeActions,
      newQuests,
      this.completedQuests,
      this.upgrades,
      this.combat,
      this.difficultyModifier,
      Date.now()
    );
  }

  updateCombat(newCombat: CombatState): GameState {
    return new GameState(
      this.player,
      this.activeActions,
      this.availableQuests,
      this.completedQuests,
      this.upgrades,
      newCombat,
      this.difficultyModifier,
      Date.now()
    );
  }

  updateUpgrades(newUpgrades: readonly Upgrade[]): GameState {
    return new GameState(
      this.player,
      this.activeActions,
      this.availableQuests,
      this.completedQuests,
      newUpgrades,
      this.combat,
      this.difficultyModifier,
      Date.now()
    );
  }

  updateCompletedQuests(newCompletedQuests: readonly string[]): GameState {
    return new GameState(
      this.player,
      this.activeActions,
      this.availableQuests,
      newCompletedQuests,
      this.upgrades,
      this.combat,
      this.difficultyModifier,
      Date.now()
    );
  }

  updateDifficultyModifier(newModifier: number): GameState {
    const clamped = Math.max(0.5, Math.min(2.0, newModifier));
    return new GameState(
      this.player,
      this.activeActions,
      this.availableQuests,
      this.completedQuests,
      this.upgrades,
      this.combat,
      clamped,
      Date.now()
    );
  }

  // Factory method
  static create(player: Player): GameState {
    return new GameState(
      player,
      [],
      [],
      [],
      [],
      CombatState.create(),
      1.0,
      Date.now()
    );
  }
}

