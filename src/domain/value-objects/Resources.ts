// Value Object: Resources
// Representa os recursos do jogo de forma imutável

export class Resources {
  constructor(
    public readonly gold: number = 0,
    public readonly wood: number = 0,
    public readonly stone: number = 0,
    public readonly food: number = 0,
    public readonly fish: number = 0,
    public readonly pelts: number = 0
  ) {
    // Validar valores não negativos
    if (gold < 0 || wood < 0 || stone < 0 || food < 0 || fish < 0 || pelts < 0) {
      throw new Error('Recursos não podem ser negativos');
    }
  }

  // Métodos de operação retornam novas instâncias (imutabilidade)
  add(other: Partial<Resources>): Resources {
    return new Resources(
      this.gold + (other.gold || 0),
      this.wood + (other.wood || 0),
      this.stone + (other.stone || 0),
      this.food + (other.food || 0),
      this.fish + (other.fish || 0),
      this.pelts + (other.pelts || 0)
    );
  }

  subtract(other: Partial<Resources>): Resources {
    return new Resources(
      Math.max(0, this.gold - (other.gold || 0)),
      Math.max(0, this.wood - (other.wood || 0)),
      Math.max(0, this.stone - (other.stone || 0)),
      Math.max(0, this.food - (other.food || 0)),
      Math.max(0, this.fish - (other.fish || 0)),
      Math.max(0, this.pelts - (other.pelts || 0))
    );
  }

  hasEnough(required: Partial<Resources>): boolean {
    return (
      this.gold >= (required.gold || 0) &&
      this.wood >= (required.wood || 0) &&
      this.stone >= (required.stone || 0) &&
      this.food >= (required.food || 0) &&
      this.fish >= (required.fish || 0) &&
      this.pelts >= (required.pelts || 0)
    );
  }

  // Serialização para persistência
  toJSON() {
    return {
      gold: this.gold,
      wood: this.wood,
      stone: this.stone,
      food: this.food,
      fish: this.fish,
      pelts: this.pelts
    };
  }

  static fromJSON(data: any): Resources {
    return new Resources(
      data.gold || 0,
      data.wood || 0,
      data.stone || 0,
      data.food || 0,
      data.fish || 0,
      data.pelts || 0
    );
  }
}

