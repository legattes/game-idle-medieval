// Tipos principais do jogo

export interface Player {
  id: string;
  name: string;
  level: number;
  experience: number;
  experienceToNextLevel: number;
  resources: Resources;
  maxConcurrentActions: number;
  lastSaveTime: number;
  // Atributos básicos
  health: number;
  maxHealth: number;
  attributes: Attributes;
  // Equipamentos (preparado para futuro)
  weaponId?: string; // ID da arma equipada
  armorId?: string; // ID da armadura equipada
}

export interface Attributes {
  strength: number;      // Força - afeta dano físico
  agility: number;       // Agilidade - afeta velocidade e precisão
  endurance: number;     // Resistência - afeta vida máxima e defesa
  intelligence: number;  // Inteligência - afeta eficiência de ações
}

export interface Resources {
  gold: number;
  wood: number;
  stone: number;
  food: number;
  fish: number;
  pelts: number;
}

export interface Action {
  id: string;
  type: ActionType;
  name: string;
  description: string;
  duration: number; // em milissegundos
  startTime: number;
  endTime: number;
  rewards: ActionRewards;
  status: ActionStatus;
}

export type ActionType = 'hunt' | 'fish' | 'train' | 'explore' | 'craft';

export type ActionStatus = 'pending' | 'in_progress' | 'completed' | 'failed';

export interface ActionRewards {
  experience?: number;
  resources?: Partial<Resources>;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  type: QuestType;
  requirements?: QuestRequirements;
  rewards: QuestRewards;
  status: QuestStatus;
  generatedAt: number;
  // Sistema de objetivos e progresso
  objectives: QuestObjective[];
  progress: QuestProgress;
}

export type QuestType = 'hunt' | 'collect' | 'explore' | 'train' | 'story' | 'survival' | 'resource';

export type QuestStatus = 'available' | 'in_progress' | 'completed' | 'failed';

export interface QuestRequirements {
  level?: number;
  resources?: Partial<Resources>;
  completedQuests?: string[];
}

export interface QuestRewards {
  experience: number;
  resources?: Partial<Resources>;
}

// Tipos de objetivos de missão
export type QuestObjectiveType = 
  | 'complete_action'      // Completar ações de um tipo específico
  | 'lose_health'          // Perder vida
  | 'gain_resource'        // Ganhar recursos
  | 'spend_gold'           // Gastar ouro
  | 'reach_level'          // Alcançar nível
  | 'complete_upgrade';    // Completar upgrades

export interface QuestObjective {
  type: QuestObjectiveType;
  target: number; // quantidade necessária
  actionType?: ActionType; // para objetivos de ação
  resourceType?: keyof Resources; // para objetivos de recurso
  upgradeId?: string; // para objetivos de upgrade
  description: string; // descrição amigável
}

export interface QuestProgress {
  [key: string]: number; // chave é o tipo de objetivo, valor é o progresso atual
}

export interface Upgrade {
  id: string;
  name: string;
  description: string;
  category: UpgradeCategory;
  cost: number; // em ouro
  level: number; // nível atual do upgrade (0 = não comprado)
  maxLevel: number;
  effect: UpgradeEffect;
  icon: string;
}

export type UpgradeCategory = 'combat' | 'survival' | 'efficiency' | 'resources';

export interface UpgradeEffect {
  attribute?: keyof Attributes;
  attributeBonus?: number; // bônus por nível
  healthBonus?: number;
  maxHealthBonus?: number;
  actionDurationReduction?: number; // redução percentual na duração das ações
  resourceBonus?: Partial<Resources>; // bônus percentual nos recursos ganhos
}

export interface Creature {
  id: string;
  name: string;
  type: CreatureType;
  level: number;
  health: number;
  maxHealth: number;
  attack: number;
  defense: number;
  experienceReward: number;
  goldReward: number;
  resourceRewards?: Partial<Resources>;
  icon: string;
  color: string;
  description: string;
}

export type CreatureType = 'goblin' | 'orc' | 'wolf' | 'skeleton' | 'troll' | 'dragon' | 'bandit';

export type Environment = 'forest' | 'cave' | 'mountain' | 'plains' | 'swamp' | 'dungeon' | 'castle';

export interface EnvironmentData {
  id: Environment;
  name: string;
  description: string;
  availableCreatures: CreatureType[];
  difficultyModifier: number; // Multiplicador de dificuldade (0.8 a 1.2)
  icon: string;
}

export interface CreatureGenerationConditions {
  environment?: Environment;
  playerLevel: number;
  difficultyModifier?: number; // -0.3 a +0.3 (mais fraco ou mais forte)
  timeOfDay?: 'day' | 'night'; // Futuro
  weather?: 'clear' | 'rain' | 'fog'; // Futuro
  specialEvent?: string; // Futuro
}

export interface CombatState {
  isActive: boolean;
  creature: Creature | null;
  playerHealth: number;
  creatureHealth: number;
  turn: 'player' | 'creature';
  log: CombatLogEntry[];
  result: 'victory' | 'defeat' | 'ongoing' | null;
  rewards?: {
    experience: number;
    resources: Partial<Resources>;
  };
  environment?: Environment;
}

export interface CombatLogEntry {
  turn: number;
  actor: 'player' | 'creature';
  action: string;
  damage?: number;
  isCritical?: boolean;
  isBlocked?: boolean;
  blockedAmount?: number;
  baseDamage?: number;
  attackValue?: number;
  defenseValue?: number;
  message: string;
}

export interface GameState {
  player: Player;
  activeActions: Action[];
  availableQuests: Quest[];
  completedQuests: string[];
  upgrades: Upgrade[];
  combat: CombatState;
  difficultyModifier: number; // Modificador global de dificuldade (0.5 a 2.0)
  lastUpdateTime: number;
}

