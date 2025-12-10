// Sistema de geração procedural

import { Quest, QuestType, QuestRewards, QuestRequirements } from '../types';
import { generateQuestObjective, createQuestProgress } from './quests';

// Seed para geração procedural (pode ser baseado em data ou aleatório)
let proceduralSeed = Date.now();

// Gerador de números pseudo-aleatórios simples
function seededRandom(): number {
  proceduralSeed = (proceduralSeed * 9301 + 49297) % 233280;
  return proceduralSeed / 233280;
}

export function setSeed(seed: number): void {
  proceduralSeed = seed;
}

export function randomInt(min: number, max: number): number {
  return Math.floor(seededRandom() * (max - min + 1)) + min;
}

export function randomFloat(min: number, max: number): number {
  return seededRandom() * (max - min) + min;
}

export function randomChoice<T>(array: T[]): T {
  return array[randomInt(0, array.length - 1)];
}

// Templates para geração de missões
export const QUEST_TEMPLATES: Record<QuestType, {
  titles: string[];
  descriptions: string[];
  baseRewards: { experience: number };
}> = {
  hunt: {
    titles: [
      'Caça ao Javali Selvagem',
      'Perseguir o Lobo Cinzento',
      'Rastrear o Urso Pardo',
      'Caçar Cervos na Floresta',
      'Eliminar Ameaças da Floresta'
    ],
    descriptions: [
      'Vá até a floresta escura e caçe {target}. Retorne com os troféus.',
      'Os aldeões estão preocupados com {target}. Ajude-os eliminando a ameaça.',
      'Um {target} foi avistado nas proximidades. Traga sua pele como prova.'
    ],
    baseRewards: { experience: 50 }
  },
  collect: {
    titles: [
      'Coleta de Ervas Medicinais',
      'Buscar Madeira para Construção',
      'Coletar Pedras para o Muro',
      'Encontrar Frutas Silvestres',
      'Coleta de Recursos'
    ],
    descriptions: [
      'A vila precisa de {resource}. Colete {amount} unidades.',
      'Vá até {location} e colete {amount} {resource}.',
      'Os artesãos precisam de {resource}. Ajude-os coletando.'
    ],
    baseRewards: { experience: 30 }
  },
  explore: {
    titles: [
      'Explorar Ruínas Antigas',
      'Descobrir Novo Território',
      'Mapear a Floresta',
      'Investigar Caverna Misteriosa',
      'Explorar Região Desconhecida'
    ],
    descriptions: [
      'Rumores falam de {location}. Explore e descubra seus segredos.',
      'Ninguém jamais voltou de {location}. Seja o primeiro a explorar.',
      'Uma {location} foi descoberta. Investigue e traga informações.'
    ],
    baseRewards: { experience: 75 }
  },
  train: {
    titles: [
      'Treinar com o Mestre de Armas',
      'Praticar Combate',
      'Aperfeiçoar Habilidades',
      'Treino Intensivo',
      'Desafio de Combate'
    ],
    descriptions: [
      'Passe {time} treinando suas habilidades de combate.',
      'O mestre de armas oferece treinamento. Aproveite a oportunidade.',
      'Melhore suas habilidades através de treinamento rigoroso.'
    ],
    baseRewards: { experience: 40 }
  },
  story: {
    titles: [
      'A Lenda do Cavaleiro Perdido',
      'Mistérios da Torre Antiga',
      'A Profecia Esquecida',
      'História dos Antigos',
      'Segredos do Reino'
    ],
    descriptions: [
      'Uma história antiga fala de {story}. Descubra a verdade.',
      'Os anciãos contam sobre {story}. Investigue e aprenda.',
      'Um pergaminho revela segredos sobre {story}. Explore.'
    ],
    baseRewards: { experience: 100 }
  },
  survival: {
    titles: [
      'Sobreviver à Noite',
      'Resistir ao Inverno',
      'Enfrentar a Tempestade'
    ],
    descriptions: [
      'Sobreviva às condições adversas e retorne com vida.',
      'Teste suas habilidades de sobrevivência.'
    ],
    baseRewards: { experience: 60 }
  },
  resource: {
    titles: [
      'Coletar Recursos',
      'Reunir Suprimentos',
      'Buscar Materiais'
    ],
    descriptions: [
      'Colete recursos para a vila.',
      'Reúna materiais necessários.'
    ],
    baseRewards: { experience: 35 }
  }
};

const TARGETS = ['javali', 'lobo', 'urso', 'cervo', 'raposa'];
const RESOURCES = ['madeira', 'pedra', 'ervas', 'frutas', 'minérios'];
const LOCATIONS = ['floresta', 'montanha', 'caverna', 'ruínas', 'vale', 'pântano'];
const STORIES = ['cavaleiro perdido', 'torre antiga', 'profecia', 'tesouro escondido'];

export function generateQuest(type?: QuestType): Quest {
  // Tipos de missão disponíveis
  const availableTypes: QuestType[] = ['hunt', 'collect', 'train', 'explore', 'survival', 'resource', 'story'];
  const questType = type || randomChoice<QuestType>(availableTypes);
  
  const template = QUEST_TEMPLATES[questType] || QUEST_TEMPLATES.hunt;
  
  const title = randomChoice(template.titles);
  let description = randomChoice(template.descriptions);
  
  // Substituir placeholders na descrição
  if (questType === 'hunt') {
    const target = randomChoice(TARGETS);
    description = description.replace('{target}', target);
  } else if (questType === 'collect' || questType === 'resource') {
    const resource = randomChoice(RESOURCES);
    const amount = randomInt(5, 20);
    description = description
      .replace('{resource}', resource)
      .replace('{amount}', amount.toString());
  } else if (questType === 'explore') {
    const location = randomChoice(LOCATIONS);
    description = description.replace('{location}', location);
  } else if (questType === 'story') {
    const story = randomChoice(STORIES);
    description = description.replace('{story}', story);
  }
  
  // Gerar objetivos baseados no tipo de missão
  const objectives = [];
  const objectiveCount = randomInt(1, 2); // 1-2 objetivos por missão
  
  for (let i = 0; i < objectiveCount; i++) {
    const objective = generateQuestObjective(questType);
    objectives.push(objective);
  }
  
  // Criar progresso inicial
  const progress = createQuestProgress(objectives);
  
  // Gerar recompensas baseadas no tipo e nível
  const baseExp = template.baseRewards.experience;
  const experience = baseExp + randomInt(-10, 30);
  
  const rewards: QuestRewards = {
    experience,
    resources: generateQuestResources(questType)
  };
  
  // Gerar requisitos aleatórios (opcional)
  const requirements: QuestRequirements | undefined = 
    randomInt(1, 3) === 1 ? {
      level: randomInt(1, 5)
    } : undefined;
  
  return {
    id: `quest_${Date.now()}_${randomInt(1000, 9999)}`,
    title,
    description,
    type: questType,
    requirements,
    rewards,
    status: 'available',
    generatedAt: Date.now(),
    objectives,
    progress
  };
}

function generateQuestResources(type: QuestType): Partial<import('../types').Resources> {
  const resources: Partial<import('../types').Resources> = {};
  
  switch (type) {
    case 'hunt':
      resources.gold = randomInt(10, 50);
      resources.food = randomInt(5, 15);
      resources.pelts = randomInt(1, 5);
      break;
    case 'collect':
      resources.wood = randomInt(10, 30);
      resources.stone = randomInt(5, 20);
      break;
    case 'explore':
      resources.gold = randomInt(20, 80);
      break;
    case 'train':
      resources.gold = randomInt(5, 25);
      break;
    case 'story':
      resources.gold = randomInt(30, 100);
      break;
    case 'survival':
      resources.gold = randomInt(15, 60);
      resources.food = randomInt(10, 25);
      break;
    case 'resource':
      resources.wood = randomInt(5, 20);
      resources.stone = randomInt(5, 15);
      resources.gold = randomInt(5, 20);
      break;
  }
  
  return resources;
}

// Gerar múltiplas missões
export function generateQuests(count: number, type?: QuestType): Quest[] {
  return Array.from({ length: count }, () => generateQuest(type));
}

