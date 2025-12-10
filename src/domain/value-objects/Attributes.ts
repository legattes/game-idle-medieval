// Value Object: Attributes
// Representa os atributos do jogador de forma imutável

export class Attributes {
  constructor(
    public readonly strength: number = 0,
    public readonly agility: number = 0,
    public readonly endurance: number = 0,
    public readonly intelligence: number = 0
  ) {
    // Validar valores não negativos
    if (strength < 0 || agility < 0 || endurance < 0 || intelligence < 0) {
      throw new Error('Atributos não podem ser negativos');
    }
  }

  // Métodos de operação retornam novas instâncias (imutabilidade)
  add(other: Partial<Attributes>): Attributes {
    return new Attributes(
      this.strength + (other.strength || 0),
      this.agility + (other.agility || 0),
      this.endurance + (other.endurance || 0),
      this.intelligence + (other.intelligence || 0)
    );
  }

  getTotal(): number {
    return this.strength + this.agility + this.endurance + this.intelligence;
  }

  // Serialização para persistência
  toJSON() {
    return {
      strength: this.strength,
      agility: this.agility,
      endurance: this.endurance,
      intelligence: this.intelligence
    };
  }

  static fromJSON(data: any): Attributes {
    return new Attributes(
      data.strength || 0,
      data.agility || 0,
      data.endurance || 0,
      data.intelligence || 0
    );
  }
}

