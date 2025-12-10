// Domain Service: QuestGenerator
// Gera missões proceduralmente, sem dependências externas

import { Quest, QuestType, QuestObjective, QuestRequirements, QuestRewards } from '../entities/Quest';
import { ActionType } from '../entities/Action';
import { Resources } from '../value-objects/Resources';

export interface IRandomProvider {
  randomInt(min: number, max: number): number;
  randomChoice<T>(array: T[]): T;
}

export interface QuestTemplate {
  titles: string[];
  descriptions: string[];
  baseRewards: { experience: number };
}

export class QuestGenerator {
  private readonly templates: Record<QuestType, QuestTemplate>;
  private readonly targets: string[];
  private readonly resources: string[];
  private readonly locations: string[];
  private readonly stories: string[];

  constructor(
    private randomProvider: IRandomProvider,
    templates: Record<QuestType, QuestTemplate>,
    targets: string[],
    resources: string[],
    locations: string[],
    stories: string[]
  ) {
    this.templates = templates;
    this.targets = targets;
    this.resources = resources;
    this.locations = locations;
    this.stories = stories;
  }

  generate(type?: QuestType): Quest {
    const availableTypes: QuestType[] = ['hunt', 'collect', 'train', 'explore', 'survival', 'resource', 'story'];
    const questType = type || this.randomProvider.randomChoice(availableTypes);
    
    const template = this.templates[questType];
    if (!template) {
      throw new Error(`Template para tipo de missão ${questType} não encontrado`);
    }

    const title = this.randomProvider.randomChoice(template.titles);
    let description = this.randomProvider.randomChoice(template.descriptions);

    // Substituir placeholders
    if (questType === 'hunt') {
      const target = this.randomProvider.randomChoice(this.targets);
      description = description.replace('{target}', target);
    } else if (questType === 'collect' || questType === 'resource') {
      const resource = this.randomProvider.randomChoice(this.resources);
      const amount = this.randomProvider.randomInt(5, 20);
      description = description.replace('{resource}', resource);
      description = description.replace('{amount}', amount.toString());
    } else if (questType === 'explore') {
      const location = this.randomProvider.randomChoice(this.locations);
      description = description.replace('{location}', location);
    } else if (questType === 'story') {
      const story = this.randomProvider.randomChoice(this.stories);
      description = description.replace('{story}', story);
    }

    // Gerar objetivos (simplificado por enquanto)
    const objectives: QuestObjective[] = [];
    const objectiveCount = this.randomProvider.randomInt(1, 2);
    
    // Por enquanto, objetivos simples baseados no tipo
    for (let i = 0; i < objectiveCount; i++) {
      if (questType === 'hunt') {
        objectives.push({
          type: 'complete_action',
          target: this.randomProvider.randomInt(5, 15),
          actionType: 'hunt',
          description: `Caçar ${this.randomProvider.randomInt(5, 15)} vezes`
        });
      } else if (questType === 'collect') {
        objectives.push({
          type: 'gain_resource',
          target: this.randomProvider.randomInt(10, 30),
          resourceType: 'wood',
          description: `Coletar ${this.randomProvider.randomInt(10, 30)} de madeira`
        });
      } else {
        objectives.push({
          type: 'complete_action',
          target: this.randomProvider.randomInt(3, 10),
          actionType: questType === 'train' ? 'train' : 'explore',
          description: `Completar ${this.randomProvider.randomInt(3, 10)} ações`
        });
      }
    }

    // Criar progresso inicial
    const progress: Record<string, number> = {};
    objectives.forEach((obj, idx) => {
      progress[`${obj.type}_${idx}`] = 0;
    });

    // Gerar recompensas
    const baseExp = template.baseRewards.experience;
    const experience = baseExp + this.randomProvider.randomInt(-10, 30);
    
    const rewards: QuestRewards = {
      experience,
      resources: this.generateQuestResources(questType)
    };

    // Requisitos opcionais
    const requirements: QuestRequirements | undefined = 
      this.randomProvider.randomInt(1, 3) === 1 ? {
        level: this.randomProvider.randomInt(1, 5)
      } : undefined;

    const id = `quest_${Date.now()}_${this.randomProvider.randomInt(1000, 9999)}`;

    return new Quest(
      id,
      title,
      description,
      questType,
      requirements,
      rewards,
      'available',
      Date.now(),
      objectives,
      progress
    );
  }

  generateMultiple(count: number, type?: QuestType): Quest[] {
    return Array.from({ length: count }, () => this.generate(type));
  }

  private generateQuestResources(type: QuestType): Partial<Resources> {
    const resources: Partial<Resources> = {};

    switch (type) {
      case 'hunt':
        resources.gold = this.randomProvider.randomInt(10, 50);
        resources.food = this.randomProvider.randomInt(5, 15);
        resources.pelts = this.randomProvider.randomInt(1, 5);
        break;
      case 'collect':
        resources.wood = this.randomProvider.randomInt(10, 30);
        resources.stone = this.randomProvider.randomInt(5, 20);
        break;
      case 'explore':
        resources.gold = this.randomProvider.randomInt(20, 80);
        break;
      case 'train':
        resources.gold = this.randomProvider.randomInt(5, 25);
        break;
      case 'story':
        resources.gold = this.randomProvider.randomInt(30, 100);
        break;
      case 'survival':
        resources.gold = this.randomProvider.randomInt(15, 60);
        resources.food = this.randomProvider.randomInt(10, 25);
        break;
      case 'resource':
        resources.wood = this.randomProvider.randomInt(5, 20);
        resources.stone = this.randomProvider.randomInt(5, 15);
        resources.gold = this.randomProvider.randomInt(5, 20);
        break;
    }

    return resources;
  }
}

