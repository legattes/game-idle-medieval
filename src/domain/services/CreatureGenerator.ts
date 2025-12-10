// Domain Service: CreatureGenerator
// Gera criaturas baseadas em condições, sem dependências externas

import { Creature, CreatureType } from '../entities/Creature';
import { Resources } from '../value-objects/Resources';

export interface IRandomProvider {
  random(): number;
  randomInt(min: number, max: number): number;
  randomChoice<T>(array: T[]): T;
}

export interface CreatureGenerationConditions {
  environment?: string;
  playerLevel: number;
  difficultyModifier?: number; // -0.3 a +0.3
  timeOfDay?: 'day' | 'night';
  weather?: 'clear' | 'rain' | 'fog';
  specialEvent?: string;
}

export interface EnvironmentData {
  id: string;
  name: string;
  availableCreatures: CreatureType[];
  difficultyModifier: number;
}

export class CreatureGenerator {
  private readonly CREATURE_DEFINITIONS: Record<CreatureType, {
    name: string;
    type: CreatureType;
    level: number;
    maxHealth: number;
    attack: number;
    defense: number;
    experienceReward: number;
    goldReward: number;
    resourceRewards: Partial<Resources>;
    icon: string;
    color: string;
    description: string;
  }>;

  private readonly ENVIRONMENTS: Record<string, EnvironmentData>;

  constructor(
    private randomProvider: IRandomProvider,
    creatureDefinitions: Record<CreatureType, any>,
    environments: Record<string, EnvironmentData>
  ) {
    this.CREATURE_DEFINITIONS = creatureDefinitions;
    this.ENVIRONMENTS = environments;
  }

  generate(conditions: CreatureGenerationConditions): Creature {
    // Determinar ambiente
    const environment = conditions.environment || this.getRandomEnvironment();
    const envData = this.ENVIRONMENTS[environment];
    
    if (!envData) {
      throw new Error(`Ambiente ${environment} não encontrado`);
    }

    // Obter criaturas disponíveis no ambiente
    let availableTypes = [...envData.availableCreatures];

    // Filtrar criaturas baseado no nível do jogador
    const playerLevel = conditions.playerLevel;
    availableTypes = availableTypes.filter(type => {
      const baseCreature = this.CREATURE_DEFINITIONS[type];
      return baseCreature.level <= playerLevel + 3;
    });

    if (availableTypes.length === 0) {
      availableTypes = [...envData.availableCreatures];
    }

    // Escolher tipo de criatura
    const creatureType = this.randomProvider.randomChoice(availableTypes);
    const baseCreature = this.CREATURE_DEFINITIONS[creatureType];

    // Calcular modificador de dificuldade
    const baseDifficultyModifier = envData.difficultyModifier;
    let finalDifficultyModifier = baseDifficultyModifier;
    
    if (conditions.difficultyModifier !== undefined) {
      finalDifficultyModifier += conditions.difficultyModifier;
    }
    
    if (conditions.timeOfDay === 'night') {
      finalDifficultyModifier += 0.1;
    }
    
    if (conditions.weather === 'fog') {
      finalDifficultyModifier += 0.05;
    }
    
    finalDifficultyModifier = Math.max(0.5, Math.min(1.5, finalDifficultyModifier));

    // Escalar criatura baseada no nível do jogador
    const levelRange = 0.3;
    const creatureLevelMultiplier = 0.7 + (this.randomProvider.randomInt(0, 60) / 100);
    const creatureLevel = Math.max(1, Math.floor(playerLevel * creatureLevelMultiplier));

    const levelMultiplier = Math.max(0.5, creatureLevel / baseCreature.level) * finalDifficultyModifier;

    // Calcular stats escalados
    const scaledMaxHealth = Math.floor(baseCreature.maxHealth * levelMultiplier);
    const scaledAttack = Math.floor(baseCreature.attack * levelMultiplier);
    const scaledDefense = Math.floor(baseCreature.defense * levelMultiplier);

    // Recompensas escaladas
    const rewardMultiplier = levelMultiplier * (1 + (finalDifficultyModifier - 1) * 0.5);
    const scaledExp = Math.floor(baseCreature.experienceReward * rewardMultiplier);
    const scaledGold = Math.floor(baseCreature.goldReward * rewardMultiplier);

    // Escalar recursos
    const scaledResources: Partial<Resources> = {};
    if (baseCreature.resourceRewards) {
      Object.entries(baseCreature.resourceRewards).forEach(([key, value]) => {
        if (value !== undefined && value > 0) {
          scaledResources[key as keyof Resources] = Math.floor(value * rewardMultiplier);
        }
      });
    }

    const id = `creature_${Date.now()}_${this.randomProvider.randomInt(1000, 9999)}`;

    return new Creature(
      id,
      baseCreature.name,
      baseCreature.type,
      creatureLevel,
      scaledMaxHealth,
      scaledMaxHealth,
      scaledAttack,
      scaledDefense,
      scaledExp,
      scaledGold,
      scaledResources,
      baseCreature.icon,
      baseCreature.color,
      baseCreature.description
    );
  }

  private getRandomEnvironment(): string {
    const environments = Object.keys(this.ENVIRONMENTS);
    return this.randomProvider.randomChoice(environments);
  }
}

