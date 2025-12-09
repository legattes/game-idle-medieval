// Sistema de upgrades do jogo

import { Upgrade, UpgradeCategory, Attributes } from '../types';

export const UPGRADE_DEFINITIONS: Omit<Upgrade, 'level'>[] = [
  // Upgrades de Combate
  {
    id: 'strength_training',
    name: 'Treino de Força',
    description: 'Aumenta sua força física, melhorando o dano em combate',
    category: 'combat',
    cost: 50,
    maxLevel: 10,
    effect: {
      attribute: 'strength',
      attributeBonus: 2
    },
    icon: '💪'
  },
  {
    id: 'agility_training',
    name: 'Treino de Agilidade',
    description: 'Aumenta sua agilidade, melhorando velocidade e precisão',
    category: 'combat',
    cost: 50,
    maxLevel: 10,
    effect: {
      attribute: 'agility',
      attributeBonus: 2
    },
    icon: '🏃'
  },
  {
    id: 'endurance_training',
    name: 'Treino de Resistência',
    description: 'Aumenta sua resistência, aumentando vida máxima',
    category: 'combat',
    cost: 50,
    maxLevel: 10,
    effect: {
      attribute: 'endurance',
      attributeBonus: 2,
      maxHealthBonus: 10
    },
    icon: '🛡️'
  },
  
  // Upgrades de Sobrevivência
  {
    id: 'vitality',
    name: 'Vitalidade',
    description: 'Aumenta sua vida máxima permanentemente',
    category: 'survival',
    cost: 100,
    maxLevel: 5,
    effect: {
      maxHealthBonus: 25
    },
    icon: '❤️'
  },
  {
    id: 'regeneration',
    name: 'Regeneração',
    description: 'Regenera vida ao longo do tempo',
    category: 'survival',
    cost: 150,
    maxLevel: 5,
    effect: {
      healthBonus: 5 // regenera por nível
    },
    icon: '✨'
  },
  
  // Upgrades de Eficiência
  {
    id: 'quick_hands',
    name: 'Mãos Rápidas',
    description: 'Reduz o tempo de todas as ações',
    category: 'efficiency',
    cost: 200,
    maxLevel: 5,
    effect: {
      actionDurationReduction: 5 // 5% por nível
    },
    icon: '⚡'
  },
  {
    id: 'focused_mind',
    name: 'Mente Focada',
    description: 'Aumenta inteligência, melhorando eficiência geral',
    category: 'efficiency',
    cost: 75,
    maxLevel: 10,
    effect: {
      attribute: 'intelligence',
      attributeBonus: 2
    },
    icon: '🧠'
  },
  
  // Upgrades de Recursos
  {
    id: 'gold_finder',
    name: 'Caçador de Ouro',
    description: 'Aumenta o ouro ganho em todas as ações',
    category: 'resources',
    cost: 100,
    maxLevel: 5,
    effect: {
      resourceBonus: {
        gold: 10 // 10% por nível
      }
    },
    icon: '💰'
  },
  {
    id: 'resource_master',
    name: 'Mestre de Recursos',
    description: 'Aumenta todos os recursos ganhos',
    category: 'resources',
    cost: 300,
    maxLevel: 3,
    effect: {
      resourceBonus: {
        gold: 5,
        wood: 5,
        stone: 5,
        food: 5,
        fish: 5,
        pelts: 5
      }
    },
    icon: '📦'
  },
  {
    id: 'hunter_master',
    name: 'Mestre Caçador',
    description: 'Aumenta recursos ganhos em caçadas',
    category: 'resources',
    cost: 150,
    maxLevel: 5,
    effect: {
      resourceBonus: {
        food: 15,
        pelts: 15
      }
    },
    icon: '🎯'
  },
  {
    id: 'fisherman_master',
    name: 'Mestre Pescador',
    description: 'Aumenta recursos ganhos em pescarias',
    category: 'resources',
    cost: 150,
    maxLevel: 5,
    effect: {
      resourceBonus: {
        fish: 20,
        food: 10
      }
    },
    icon: '🎣'
  }
];

export function createInitialUpgrades(): Upgrade[] {
  return UPGRADE_DEFINITIONS.map(def => ({
    ...def,
    level: 0
  }));
}

export function getUpgradeCost(upgrade: Upgrade): number {
  // Custo aumenta com o nível (custo base * (nível + 1))
  return upgrade.cost * (upgrade.level + 1);
}

export function canAffordUpgrade(upgrade: Upgrade, gold: number): boolean {
  return gold >= getUpgradeCost(upgrade);
}

export function canUpgrade(upgrade: Upgrade): boolean {
  return upgrade.level < upgrade.maxLevel;
}

export function applyUpgradeEffects(
  attributes: Attributes,
  maxHealth: number,
  upgrades: Upgrade[]
): { attributes: Attributes; maxHealth: number } {
  let updatedAttributes = { ...attributes };
  let updatedMaxHealth = maxHealth;
  
  upgrades.forEach(upgrade => {
    if (upgrade.level === 0) return;
    
    const effect = upgrade.effect;
    const level = upgrade.level;
    
    // Aplicar bônus de atributo
    if (effect.attribute && effect.attributeBonus) {
      updatedAttributes[effect.attribute] += effect.attributeBonus * level;
    }
    
    // Aplicar bônus de vida máxima
    if (effect.maxHealthBonus) {
      updatedMaxHealth += effect.maxHealthBonus * level;
    }
  });
  
  return { attributes: updatedAttributes, maxHealth: updatedMaxHealth };
}

export function getUpgradeCategoryName(category: UpgradeCategory): string {
  const names: Record<UpgradeCategory, string> = {
    combat: 'Combate',
    survival: 'Sobrevivência',
    efficiency: 'Eficiência',
    resources: 'Recursos'
  };
  return names[category];
}

export function getUpgradeCategoryColor(category: UpgradeCategory): string {
  const colors: Record<UpgradeCategory, string> = {
    combat: '#dc143c',
    survival: '#228b22',
    efficiency: '#9370db',
    resources: '#d4af37'
  };
  return colors[category];
}

