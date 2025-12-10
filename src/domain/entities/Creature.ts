// Entity: Creature
// Representa uma criatura do jogo

import { Resources } from '../value-objects/Resources';

export type CreatureType = 'goblin' | 'orc' | 'wolf' | 'skeleton' | 'troll' | 'dragon' | 'bandit';

export class Creature {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly type: CreatureType,
    public readonly level: number,
    public readonly health: number,
    public readonly maxHealth: number,
    public readonly attack: number,
    public readonly defense: number,
    public readonly experienceReward: number,
    public readonly goldReward: number,
    public readonly resourceRewards: Partial<Resources>,
    public readonly icon: string,
    public readonly color: string,
    public readonly description: string
  ) {
    // Validações
    if (level < 1) throw new Error('Nível da criatura deve ser pelo menos 1');
    if (health < 0) throw new Error('Vida da criatura não pode ser negativa'); // Permite 0 para criaturas mortas
    if (health > maxHealth) throw new Error('Vida não pode exceder vida máxima');
    if (attack < 0) throw new Error('Ataque não pode ser negativo');
    if (defense < 0) throw new Error('Defesa não pode ser negativa');
  }

  // Recebe dano
  takeDamage(amount: number): Creature {
    const newHealth = Math.max(0, this.health - amount);
    return new Creature(
      this.id,
      this.name,
      this.type,
      this.level,
      newHealth,
      this.maxHealth,
      this.attack,
      this.defense,
      this.experienceReward,
      this.goldReward,
      this.resourceRewards,
      this.icon,
      this.color,
      this.description
    );
  }

  // Verifica se está morta
  isDead(): boolean {
    return this.health <= 0;
  }
}

