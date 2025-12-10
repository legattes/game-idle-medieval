// Domain Service: UpgradeFactory
// Cria upgrades iniciais

import { Upgrade, UpgradeCategory, UpgradeEffect } from '../entities/Upgrade';

export interface UpgradeDefinition {
  id: string;
  name: string;
  description: string;
  category: UpgradeCategory;
  baseCost: number;
  maxLevel: number;
  effect: UpgradeEffect;
  icon: string;
}

export class UpgradeFactory {
  constructor(private definitions: UpgradeDefinition[]) {}

  createInitialUpgrades(): Upgrade[] {
    return this.definitions.map(def => 
      new Upgrade(
        def.id,
        def.name,
        def.description,
        def.category,
        def.baseCost,
        0, // nível inicial
        def.maxLevel,
        def.effect,
        def.icon
      )
    );
  }

  createUpgrade(id: string, level: number = 0): Upgrade | null {
    const def = this.definitions.find(d => d.id === id);
    if (!def) return null;

    return new Upgrade(
      def.id,
      def.name,
      def.description,
      def.category,
      def.baseCost,
      level,
      def.maxLevel,
      def.effect,
      def.icon
    );
  }
}

