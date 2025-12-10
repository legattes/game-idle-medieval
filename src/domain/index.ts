// Barrel export para Domain Layer
// Facilita imports: import { Player, GameState } from '@/domain'

// Entities
export { Player } from './entities/Player';
export { Action, ActionType, ActionStatus, ActionRewards } from './entities/Action';
export { Quest, QuestType, QuestStatus, QuestObjective, QuestRequirements, QuestRewards } from './entities/Quest';
export { Upgrade, UpgradeCategory, UpgradeEffect } from './entities/Upgrade';
export { Creature, CreatureType } from './entities/Creature';
export { CombatState, CombatResult, CombatLogEntry } from './entities/CombatState';
export { GameState } from './entities/GameState';

// Value Objects
export { Resources } from './value-objects/Resources';
export { Attributes } from './value-objects/Attributes';

// Services
export { GameEngine, ITimeProvider } from './services/GameEngine';

// Repositories
export { IGameRepository } from './repositories/IGameRepository';

