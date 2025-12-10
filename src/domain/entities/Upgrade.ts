// Entity: Upgrade
// Representa um upgrade do jogo

import { Attributes } from '../value-objects/Attributes';
import { Resources } from '../value-objects/Resources';

export type UpgradeCategory = 'combat' | 'survival' | 'efficiency' | 'resources';

export interface UpgradeEffect {
  attribute?: keyof Attributes;
  attributeBonus?: number;
  healthBonus?: number;
  maxHealthBonus?: number;
  actionDurationReduction?: number;
  resourceBonus?: Partial<Resources>;
}

export class Upgrade {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly description: string,
    public readonly category: UpgradeCategory,
    public readonly baseCost: number,
    public readonly level: number,
    public readonly maxLevel: number,
    public readonly effect: UpgradeEffect,
    public readonly icon: string
  ) {
    // Validações
    if (level < 0) throw new Error('Nível não pode ser negativo');
    if (level > maxLevel) throw new Error('Nível não pode exceder nível máximo');
    if (baseCost < 0) throw new Error('Custo não pode ser negativo');
  }

  // Calcula custo para o próximo nível
  getNextLevelCost(): number {
    if (this.level >= this.maxLevel) return Infinity;
    return Math.floor(this.baseCost * Math.pow(1.5, this.level));
  }

  // Verifica se pode ser melhorado
  canUpgrade(): boolean {
    return this.level < this.maxLevel;
  }

  // Melhora o upgrade
  upgrade(): Upgrade {
    if (!this.canUpgrade()) {
      throw new Error('Upgrade já está no nível máximo');
    }
    return new Upgrade(
      this.id,
      this.name,
      this.description,
      this.category,
      this.baseCost,
      this.level + 1,
      this.maxLevel,
      this.effect,
      this.icon
    );
  }
}

