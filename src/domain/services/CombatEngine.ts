// Domain Service: CombatEngine
// Lógica pura de combate, sem dependências externas

import { CombatState, CombatLogEntry } from '../entities/CombatState';
import { Creature } from '../entities/Creature';
import { Player } from '../entities/Player';
import { Attributes } from '../value-objects/Attributes';

export interface IRandomProvider {
  random(): number; // Retorna número entre 0 e 1
  randomInt(min: number, max: number): number;
}

export interface DamageResult {
  damage: number;
  isCritical: boolean;
  isBlocked: boolean;
  blockedAmount: number;
  baseDamage: number;
}

export class CombatEngine {
  constructor(private randomProvider: IRandomProvider) {}

  /**
   * Calcula dano do jogador contra criatura
   */
  calculatePlayerDamage(
    playerAttributes: Attributes,
    creatureDefense: number,
    difficultyModifier: number = 1.0,
    weaponBonus: number = 0
  ): DamageResult {
    const playerAttack = this.getPlayerAttack(playerAttributes, weaponBonus);
    return this.calculateDamage(playerAttack, creatureDefense, true, difficultyModifier);
  }

  /**
   * Calcula dano da criatura contra jogador
   */
  calculateCreatureDamage(
    creatureAttack: number,
    playerAttributes: Attributes,
    difficultyModifier: number = 1.0,
    armorBonus: number = 0
  ): DamageResult {
    const playerDefense = this.getPlayerDefense(playerAttributes, armorBonus);
    return this.calculateDamage(creatureAttack, playerDefense, false, difficultyModifier);
  }

  /**
   * Executa turno do jogador
   */
  executePlayerTurn(
    combatState: CombatState,
    player: Player,
    difficultyModifier: number = 1.0
  ): CombatState {
    if (combatState.result !== 'ongoing' || combatState.turn !== 'player' || !combatState.creature) {
      return combatState;
    }

    const weaponBonus = 0; // Futuro: pegar bônus da arma equipada
    const damageResult = this.calculatePlayerDamage(
      player.attributes,
      combatState.creature.defense,
      difficultyModifier,
      weaponBonus
    );

    const updatedCreature = combatState.creature.takeDamage(damageResult.damage);
    const newCreatureHealth = updatedCreature.health;

    // Construir mensagem
    let message = `Você ataca ${combatState.creature.name}`;
    if (damageResult.isCritical) {
      message += ' com um GOLPE CRÍTICO';
    }
    message += ` causando ${damageResult.damage} de dano`;
    if (damageResult.isBlocked && damageResult.blockedAmount > 0) {
      message += ` (${damageResult.blockedAmount} bloqueado pela defesa)`;
    }
    message += '!';

    const logEntry: CombatLogEntry = {
      turn: combatState.log.length + 1,
      actor: 'player',
      action: 'attack',
      damage: damageResult.damage,
      isCritical: damageResult.isCritical,
      isBlocked: damageResult.isBlocked,
      blockedAmount: damageResult.blockedAmount,
      baseDamage: damageResult.baseDamage,
      attackValue: this.getPlayerAttack(player.attributes, weaponBonus),
      defenseValue: combatState.creature.defense,
      message
    };

    let updatedState = combatState
      .addLogEntry(logEntry)
      .updateCreature(updatedCreature);

    // Verificar se criatura foi derrotada
    if (updatedCreature.isDead() || newCreatureHealth <= 0) {
      // Garantir que o combate está finalizado (recompensas serão adicionadas no use case)
      const finalState = updatedState.end('victory');
      return finalState;
    }

    // Próximo turno é da criatura
    return updatedState.switchTurn();
  }

  /**
   * Executa turno da criatura
   */
  executeCreatureTurn(
    combatState: CombatState,
    player: Player,
    difficultyModifier: number = 1.0
  ): CombatState {
    if (combatState.result !== 'ongoing' || combatState.turn !== 'creature' || !combatState.creature) {
      return combatState;
    }

    const armorBonus = 0; // Futuro: pegar bônus da armadura equipada
    const damageResult = this.calculateCreatureDamage(
      combatState.creature.attack,
      player.attributes,
      difficultyModifier,
      armorBonus
    );

    const newPlayerHealth = Math.max(0, combatState.playerHealth - damageResult.damage);

    // Construir mensagem
    let message = `${combatState.creature.name} ataca você`;
    if (damageResult.isCritical) {
      message += ' com um GOLPE CRÍTICO';
    }
    message += ` causando ${damageResult.damage} de dano`;
    if (damageResult.isBlocked && damageResult.blockedAmount > 0) {
      message += ` (${damageResult.blockedAmount} bloqueado pela sua defesa)`;
    }
    message += '!';

    const logEntry: CombatLogEntry = {
      turn: combatState.log.length + 1,
      actor: 'creature',
      action: 'attack',
      damage: damageResult.damage,
      isCritical: damageResult.isCritical,
      isBlocked: damageResult.isBlocked,
      blockedAmount: damageResult.blockedAmount,
      baseDamage: damageResult.baseDamage,
      attackValue: combatState.creature.attack,
      defenseValue: this.getPlayerDefense(player.attributes, armorBonus),
      message
    };

    let updatedState = combatState.addLogEntry(logEntry).updatePlayerHealth(newPlayerHealth);

    // Verificar se jogador foi derrotado
    if (newPlayerHealth <= 0) {
      return updatedState.end('defeat');
    }

    // Próximo turno é do jogador
    return updatedState.switchTurn();
  }

  /**
   * Executa um round completo (jogador + criatura)
   */
  executeCombatRound(
    combatState: CombatState,
    player: Player,
    difficultyModifier: number = 1.0
  ): CombatState {
    if (combatState.result !== 'ongoing') {
      return combatState;
    }

    // Turno do jogador
    let newState = this.executePlayerTurn(combatState, player, difficultyModifier);

    // Se criatura ainda está viva e combate continua, turno da criatura
    if (newState.result === 'ongoing' && 
        newState.turn === 'creature' && 
        newState.creature && 
        !newState.creature.isDead() &&
        newState.creatureHealth > 0) {
      newState = this.executeCreatureTurn(newState, player, difficultyModifier);
    }

    return newState;
  }

  /**
   * Calcula recompensas de combate com sistema de sorte
   */
  getCombatRewards(
    creature: Creature,
    luckMultiplier: number = 1.0
  ): {
    experience: number;
    resources: Partial<{ gold: number; wood: number; stone: number; food: number; fish: number; pelts: number }>;
  } {
    // Aplicar multiplicador de sorte aos recursos
    const baseGold = creature.goldReward;
    const goldReward = Math.floor(baseGold * luckMultiplier);

    const resources: Partial<{ gold: number; wood: number; stone: number; food: number; fish: number; pelts: number }> = {
      gold: goldReward
    };

    // Aplicar sorte aos recursos adicionais
    if (creature.resourceRewards) {
      Object.entries(creature.resourceRewards).forEach(([key, value]) => {
        if (value) {
          resources[key as keyof typeof resources] = Math.floor(value * luckMultiplier);
        }
      });
    }

    return {
      experience: creature.experienceReward,
      resources
    };
  }

  // Métodos privados

  private calculateDamage(
    attack: number,
    defense: number,
    isPlayer: boolean,
    difficultyModifier: number
  ): DamageResult {
    const criticalChance = isPlayer ? 0.1 : 0.05;
    const isCritical = this.randomProvider.random() < criticalChance;

    const minDamagePercent = isPlayer ? 0.3 : 0.4;
    const minDamage = Math.max(1, Math.floor(attack * minDamagePercent));

    const defenseReduction = isPlayer ? 0.6 : 0.5;
    const effectiveDefense = Math.floor(defense * defenseReduction);

    let baseDamage = Math.max(minDamage, attack - effectiveDefense);
    baseDamage = Math.floor(baseDamage * difficultyModifier);

    // Variação aleatória de ±20%
    const variance = this.randomProvider.randomInt(-20, 20);
    baseDamage = Math.floor(baseDamage * (1 + variance / 100));

    if (isCritical) {
      baseDamage = Math.floor(baseDamage * 1.75);
    }

    const blockChance = Math.min(0.25, defense / (attack * 3));
    const isBlocked = this.randomProvider.random() < blockChance;
    const blockedAmount = isBlocked ? Math.floor(baseDamage * 0.25) : 0;

    const finalDamage = Math.max(1, baseDamage - blockedAmount);

    return {
      damage: finalDamage,
      isCritical,
      isBlocked,
      blockedAmount,
      baseDamage
    };
  }

  private getPlayerAttack(attributes: Attributes, weaponBonus: number = 0): number {
    const baseAttack = Math.floor(
      attributes.strength * 2.5 +
      attributes.agility * 0.8 +
      attributes.intelligence * 0.3
    );
    return baseAttack + weaponBonus;
  }

  private getPlayerDefense(attributes: Attributes, armorBonus: number = 0): number {
    const baseDefense = Math.floor(
      attributes.endurance * 2 +
      attributes.agility * 0.5
    );
    return baseDefense + armorBonus;
  }
}

