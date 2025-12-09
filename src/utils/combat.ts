// Sistema de combate

import { CombatState, Creature, CombatLogEntry, Player, Environment } from '../types';
import { calculatePlayerDamage, calculateCreatureDamage, getPlayerAttack, getPlayerDefense } from './creatures';

export function createCombatState(creature: Creature, player: Player, environment?: Environment): CombatState {
  const rewards = getCombatRewards(creature);
  
  return {
    isActive: true,
    creature,
    playerHealth: player.health,
    creatureHealth: creature.health,
    turn: 'player',
    log: [],
    result: 'ongoing',
    rewards,
    environment
  };
}

export function executePlayerTurn(
  combatState: CombatState,
  player: Player,
  difficultyModifier: number = 1.0
): CombatState {
  if (combatState.result !== 'ongoing' || combatState.turn !== 'player') {
    return combatState;
  }
  
  const weaponBonus = 0; // Futuro: pegar bônus da arma equipada
  const playerAttack = getPlayerAttack(player.attributes, weaponBonus);
  const creatureDefense = combatState.creature!.defense;
  const damageResult = calculatePlayerDamage(playerAttack, creatureDefense, difficultyModifier);
  
  const newCreatureHealth = Math.max(0, combatState.creatureHealth - damageResult.damage);
  
  // Construir mensagem detalhada
  let message = `Você ataca ${combatState.creature!.name}`;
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
    attackValue: playerAttack,
    defenseValue: creatureDefense,
    message
  };
  
  const newLog = [...combatState.log, logEntry];
  
  // Verificar se criatura foi derrotada
  if (newCreatureHealth <= 0) {
    return {
      ...combatState,
      creatureHealth: 0,
      turn: 'player',
      log: newLog,
      result: 'victory'
    };
  }
  
  // Próximo turno é da criatura
  return {
    ...combatState,
    creatureHealth: newCreatureHealth,
    turn: 'creature',
    log: newLog,
    result: 'ongoing'
  };
}

export function executeCreatureTurn(
  combatState: CombatState,
  player: Player,
  difficultyModifier: number = 1.0
): CombatState {
  if (combatState.result !== 'ongoing' || combatState.turn !== 'creature') {
    return combatState;
  }
  
  const creature = combatState.creature!;
  const armorBonus = 0; // Futuro: pegar bônus da armadura equipada
  const playerDefense = getPlayerDefense(player.attributes, armorBonus);
  const damageResult = calculateCreatureDamage(creature.attack, playerDefense, difficultyModifier);
  
  const newPlayerHealth = Math.max(0, combatState.playerHealth - damageResult.damage);
  
  // Construir mensagem detalhada
  let message = `${creature.name} ataca você`;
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
    attackValue: creature.attack,
    defenseValue: playerDefense,
    message
  };
  
  const newLog = [...combatState.log, logEntry];
  
  // Verificar se jogador foi derrotado
  if (newPlayerHealth <= 0) {
    return {
      ...combatState,
      playerHealth: 0,
      turn: 'creature',
      log: newLog,
      result: 'defeat'
    };
  }
  
  // Próximo turno é do jogador
  return {
    ...combatState,
    playerHealth: newPlayerHealth,
    turn: 'player',
    log: newLog,
    result: 'ongoing'
  };
}

export function executeCombatRound(
  combatState: CombatState,
  player: Player,
  difficultyModifier: number = 1.0
): CombatState {
  if (combatState.result !== 'ongoing') {
    return combatState;
  }
  
  // Turno do jogador
  let newState = executePlayerTurn(combatState, player, difficultyModifier);
  
  // Se criatura ainda está viva, turno da criatura
  if (newState.result === 'ongoing' && newState.turn === 'creature') {
    newState = executeCreatureTurn(newState, player, difficultyModifier);
  }
  
  return newState;
}

export function getCombatRewards(creature: Creature): {
  experience: number;
  resources: Partial<import('../types').Resources>;
} {
  return {
    experience: creature.experienceReward,
    resources: {
      gold: creature.goldReward,
      ...creature.resourceRewards
    }
  };
}

