// Entity: CombatState
// Representa o estado de um combate

import { Creature } from './Creature';

export type CombatResult = 'victory' | 'defeat' | 'ongoing' | null;

export interface CombatLogEntry {
  turn: number;
  actor: 'player' | 'creature';
  action: string;
  damage?: number;
  isCritical?: boolean;
  isBlocked?: boolean;
  blockedAmount?: number;
  baseDamage?: number;
  attackValue?: number;
  defenseValue?: number;
  message: string;
}

export interface CombatRewards {
  experience: number;
  resources?: Partial<{ gold: number; wood: number; stone: number; food: number; fish: number; pelts: number }>;
}

export class CombatState {
  constructor(
    public readonly isActive: boolean,
    public readonly creature: Creature | null,
    public readonly playerHealth: number,
    public readonly creatureHealth: number,
    public readonly turn: 'player' | 'creature',
    public readonly log: readonly CombatLogEntry[],
    public readonly result: CombatResult,
    public readonly environment?: string,
    public readonly rewards?: CombatRewards
  ) {
    // Validações
    if (isActive && !creature) {
      throw new Error('Combate ativo requer uma criatura');
    }
    if (playerHealth < 0) throw new Error('Vida do jogador não pode ser negativa');
    if (creatureHealth < 0) throw new Error('Vida da criatura não pode ser negativa');
  }

  // Factory method para combate inativo
  static create(): CombatState {
    return new CombatState(
      false,
      null,
      0,
      0,
      'player',
      [],
      null,
      undefined,
      undefined
    );
  }

  // Factory method para iniciar combate
  static start(creature: Creature, playerHealth: number, environment?: string): CombatState {
    return new CombatState(
      true,
      creature,
      playerHealth,
      creature.health,
      'player',
      [],
      'ongoing',
      environment,
      undefined
    );
  }

  // Atualiza vida do jogador
  updatePlayerHealth(newHealth: number): CombatState {
    const result = newHealth <= 0 ? 'defeat' : this.result;
    return new CombatState(
      this.isActive,
      this.creature,
      Math.max(0, newHealth),
      this.creatureHealth,
      this.turn,
      this.log,
      result,
      this.environment,
      this.rewards
    );
  }

  // Atualiza vida da criatura
  updateCreatureHealth(newHealth: number): CombatState {
    const result = newHealth <= 0 ? 'victory' : this.result;
    return new CombatState(
      this.isActive,
      this.creature,
      this.playerHealth,
      Math.max(0, newHealth),
      this.turn,
      this.log,
      result,
      this.environment,
      this.rewards
    );
  }

  // Atualiza a criatura (usado quando ela recebe dano)
  // Sincroniza creatureHealth com a vida da criatura
  updateCreature(newCreature: Creature | null): CombatState {
    const newCreatureHealth = newCreature ? newCreature.health : this.creatureHealth;
    // Não alterar result aqui - será feito no end() quando necessário
    // Manter o result atual para não interferir na lógica de combate
    return new CombatState(
      this.isActive,
      newCreature,
      this.playerHealth,
      newCreatureHealth,
      this.turn,
      this.log,
      this.result,
      this.environment,
      this.rewards
    );
  }

  // Adiciona entrada ao log
  addLogEntry(entry: CombatLogEntry): CombatState {
    return new CombatState(
      this.isActive,
      this.creature,
      this.playerHealth,
      this.creatureHealth,
      this.turn,
      [...this.log, entry],
      this.result,
      this.environment,
      this.rewards
    );
  }

  // Alterna turno
  switchTurn(): CombatState {
    return new CombatState(
      this.isActive,
      this.creature,
      this.playerHealth,
      this.creatureHealth,
      this.turn === 'player' ? 'creature' : 'player',
      this.log,
      this.result,
      this.environment,
      this.rewards
    );
  }

  // Finaliza combate
  end(result: CombatResult, rewards?: CombatRewards): CombatState {
    return new CombatState(
      false,
      this.creature,
      this.playerHealth,
      this.creatureHealth,
      this.turn,
      this.log,
      result,
      this.environment,
      rewards || this.rewards
    );
  }

  // Limpa o combate (reseta para estado inicial)
  clear(): CombatState {
    return CombatState.create();
  }
}

