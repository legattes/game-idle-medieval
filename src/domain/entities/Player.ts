// Entity: Player
// Representa o jogador com sua lógica de domínio

import { Resources } from '../value-objects/Resources';
import { Attributes } from '../value-objects/Attributes';

export class Player {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly level: number,
    public readonly experience: number,
    public readonly experienceToNextLevel: number,
    public readonly resources: Resources,
    public readonly maxConcurrentActions: number,
    public readonly health: number,
    public readonly maxHealth: number,
    public readonly attributes: Attributes,
    public readonly weaponId?: string,
    public readonly armorId?: string
  ) {
    // Validações de invariantes
    if (level < 1) throw new Error('Nível deve ser pelo menos 1');
    if (experience < 0) throw new Error('Experiência não pode ser negativa');
    if (health < 0) throw new Error('Vida não pode ser negativa');
    if (health > maxHealth) throw new Error('Vida não pode exceder vida máxima');
  }

  // Métodos de domínio retornam novas instâncias (imutabilidade)
  addExperience(amount: number): Player {
    let newExp = this.experience + amount;
    let newLevel = this.level;
    let newExpToNext = this.experienceToNextLevel;

    // Calcular subida de nível
    while (newExp >= newExpToNext && newLevel < 100) {
      newExp -= newExpToNext;
      newLevel++;
      newExpToNext = this.calculateExpForLevel(newLevel);
    }

    const newMaxConcurrentActions = this.calculateMaxConcurrentActions(newLevel);

    return new Player(
      this.id,
      this.name,
      newLevel,
      newExp,
      newExpToNext,
      this.resources,
      newMaxConcurrentActions,
      this.health,
      this.maxHealth,
      this.attributes,
      this.weaponId,
      this.armorId
    );
  }

  addResources(resources: Partial<Resources>): Player {
    return new Player(
      this.id,
      this.name,
      this.level,
      this.experience,
      this.experienceToNextLevel,
      this.resources.add(resources),
      this.maxConcurrentActions,
      this.health,
      this.maxHealth,
      this.attributes,
      this.weaponId,
      this.armorId
    );
  }

  subtractResources(resources: Partial<Resources>): Player {
    return new Player(
      this.id,
      this.name,
      this.level,
      this.experience,
      this.experienceToNextLevel,
      this.resources.subtract(resources),
      this.maxConcurrentActions,
      this.health,
      this.maxHealth,
      this.attributes,
      this.weaponId,
      this.armorId
    );
  }

  updateHealth(newHealth: number): Player {
    const clampedHealth = Math.max(0, Math.min(newHealth, this.maxHealth));
    return new Player(
      this.id,
      this.name,
      this.level,
      this.experience,
      this.experienceToNextLevel,
      this.resources,
      this.maxConcurrentActions,
      clampedHealth,
      this.maxHealth,
      this.attributes,
      this.weaponId,
      this.armorId
    );
  }

  updateAttributes(newAttributes: Attributes): Player {
    return new Player(
      this.id,
      this.name,
      this.level,
      this.experience,
      this.experienceToNextLevel,
      this.resources,
      this.maxConcurrentActions,
      this.health,
      this.maxHealth,
      newAttributes,
      this.weaponId,
      this.armorId
    );
  }

  updateMaxHealth(newMaxHealth: number): Player {
    const newHealth = Math.min(this.health, newMaxHealth);
    return new Player(
      this.id,
      this.name,
      this.level,
      this.experience,
      this.experienceToNextLevel,
      this.resources,
      this.maxConcurrentActions,
      newHealth,
      newMaxHealth,
      this.attributes,
      this.weaponId,
      this.armorId
    );
  }

  // Regras de negócio
  private calculateExpForLevel(level: number): number {
    return Math.floor(100 * Math.pow(1.5, level - 1));
  }

  private calculateMaxConcurrentActions(level: number): number {
    return 1 + Math.floor(level / 3);
  }

  // Verifica se está morto
  isDead(): boolean {
    return this.health <= 0;
  }

  // Verifica se está vivo
  isAlive(): boolean {
    return this.health > 0;
  }

  // Ressuscita o jogador (restaura vida para metade da vida máxima)
  respawn(): Player {
    if (this.health > 0) {
      return this; // Já está vivo
    }
    const newHealth = Math.floor(this.maxHealth * 0.5);
    return this.updateHealth(newHealth);
  }

  // Factory method
  static create(name: string, id?: string): Player {
    const playerId = id || `player_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    return new Player(
      playerId,
      name,
      1,
      0,
      100,
      new Resources(),
      1,
      100,
      100,
      new Attributes(10, 10, 10, 10)
    );
  }

  // Serialização para persistência
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      level: this.level,
      experience: this.experience,
      experienceToNextLevel: this.experienceToNextLevel,
      resources: this.resources.toJSON(),
      maxConcurrentActions: this.maxConcurrentActions,
      health: this.health,
      maxHealth: this.maxHealth,
      attributes: this.attributes.toJSON(),
      weaponId: this.weaponId,
      armorId: this.armorId
    };
  }

  static fromJSON(data: any): Player {
    return new Player(
      data.id,
      data.name,
      data.level,
      data.experience,
      data.experienceToNextLevel,
      Resources.fromJSON(data.resources),
      data.maxConcurrentActions,
      data.health,
      data.maxHealth,
      Attributes.fromJSON(data.attributes),
      data.weaponId,
      data.armorId
    );
  }
}

