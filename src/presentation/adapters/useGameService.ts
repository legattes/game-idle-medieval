// Presentation Adapter: useGameService
// Hook React que conecta UI aos casos de uso da Application Layer

import React, { useState, useEffect, useCallback } from 'react';
import { GameState } from '../../domain/entities/GameState';
import { ActionType } from '../../domain/entities/Action';
import { StartActionUseCase } from '../../application/use-cases/StartActionUseCase';
import { CollectActionRewardsUseCase } from '../../application/use-cases/CollectActionRewardsUseCase';
import { StartCombatUseCase } from '../../application/use-cases/StartCombatUseCase';
import { ExecuteCombatTurnUseCase } from '../../application/use-cases/ExecuteCombatTurnUseCase';
import { PurchaseUpgradeUseCase } from '../../application/use-cases/PurchaseUpgradeUseCase';
import { CompleteQuestUseCase } from '../../application/use-cases/CompleteQuestUseCase';
import { FleeCombatUseCase } from '../../application/use-cases/FleeCombatUseCase';
import { SetDifficultyModifierUseCase } from '../../application/use-cases/SetDifficultyModifierUseCase';
import { CompositeGameRepository } from '../../infrastructure/persistence/CompositeGameRepository';
import { SystemTimeProvider } from '../../infrastructure/time/SystemTimeProvider';
import { SystemRandomProvider } from '../../infrastructure/random/SystemRandomProvider';
import { GameEngine } from '../../domain/services/GameEngine';
import { CombatEngine } from '../../domain/services/CombatEngine';
import { ActionFactory } from '../../domain/services/ActionFactory';
import { CreatureGenerator } from '../../domain/services/CreatureGenerator';
import { QuestGenerator } from '../../domain/services/QuestGenerator';
import { QuestProgressService } from '../../domain/services/QuestProgressService';
import { LuckSystem } from '../../domain/services/LuckSystem';
import { GetCombatOptionsUseCase, CombatOption } from '../../application/use-cases/GetCombatOptionsUseCase';
import { Player } from '../../domain/entities/Player';
import { Creature } from '../../domain/entities/Creature';
import { User } from 'firebase/auth';

// Importar definições de ações e criaturas (temporário - devem vir de configuração)
import { ACTION_DEFINITIONS } from '../../utils/actions';
import { CREATURE_DEFINITIONS } from '../../utils/creatures';
import { ENVIRONMENTS } from '../../utils/environments';
import { QUEST_TEMPLATES } from '../../utils/procedural';
import { UpgradeFactory } from '../../domain/services/UpgradeFactory';
import { CombatState } from '../../domain/entities/CombatState';
import { UPGRADE_DEFINITIONS } from '../../utils/upgrades';

export function useGameService(user: User | null = null) {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Inicializar dependências usando useMemo para evitar recriação
  const repository = React.useMemo(() => new CompositeGameRepository(), []);
  const timeProvider = React.useMemo(() => new SystemTimeProvider(), []);
  const randomProvider = React.useMemo(() => new SystemRandomProvider(), []);
  const gameEngine = React.useMemo(() => new GameEngine(timeProvider), [timeProvider]);
  const combatEngine = React.useMemo(() => new CombatEngine(randomProvider), [randomProvider]);
  const actionFactory = React.useMemo(() => new ActionFactory(timeProvider, ACTION_DEFINITIONS), [timeProvider]);
  
  // Criar CreatureGenerator com definições
  const creatureGenerator = React.useMemo(() => new CreatureGenerator(
    randomProvider,
    CREATURE_DEFINITIONS as any,
    ENVIRONMENTS as any
  ), [randomProvider]);

  // Criar QuestGenerator
  const questGenerator = React.useMemo(() => new QuestGenerator(
    randomProvider,
    QUEST_TEMPLATES as any,
    ['javali', 'lobo', 'urso', 'cervo', 'raposa'],
    ['madeira', 'pedra', 'ervas', 'frutas', 'minérios'],
    ['floresta', 'montanha', 'caverna', 'ruínas', 'vale', 'pântano'],
    ['cavaleiro perdido', 'torre antiga', 'profecia', 'tesouro escondido']
  ), [randomProvider]);

  // Criar QuestProgressService
  const questProgressService = React.useMemo(() => new QuestProgressService(), []);

  // Criar LuckSystem
  const luckSystem = React.useMemo(() => new LuckSystem(), []);

  // Criar UpgradeFactory
  // Adaptar UPGRADE_DEFINITIONS (que usa tipos antigos) para UpgradeDefinition
  const upgradeFactory = React.useMemo(() => {
    const adaptedDefinitions = UPGRADE_DEFINITIONS.map(def => ({
      id: def.id,
      name: def.name,
      description: def.description,
      category: def.category,
      baseCost: (def as any).cost || (def as any).baseCost || 0,
      maxLevel: def.maxLevel,
      effect: def.effect,
      icon: def.icon
    }));
    return new UpgradeFactory(adaptedDefinitions);
  }, []);

  // Casos de uso (usando useMemo para evitar recriação)
  const startActionUseCase = React.useMemo(() => new StartActionUseCase(
    gameEngine,
    repository,
    (type: ActionType) => actionFactory.create(type)
  ), [gameEngine, repository, actionFactory]);
  
  const collectActionRewardsUseCase = React.useMemo(() => new CollectActionRewardsUseCase(
    gameEngine,
    repository
  ), [gameEngine, repository]);
  
  const startCombatUseCase = React.useMemo(() => new StartCombatUseCase(
    gameEngine,
    repository,
    creatureGenerator
  ), [gameEngine, repository, creatureGenerator]);
  
  const executeCombatTurnUseCase = React.useMemo(() => new ExecuteCombatTurnUseCase(
    gameEngine,
    combatEngine,
    repository,
    luckSystem
  ), [gameEngine, combatEngine, repository, luckSystem]);

  const getCombatOptionsUseCase = React.useMemo(() => new GetCombatOptionsUseCase(
    gameEngine,
    repository,
    creatureGenerator
  ), [gameEngine, repository, creatureGenerator]);
  
  const purchaseUpgradeUseCase = React.useMemo(() => new PurchaseUpgradeUseCase(
    gameEngine,
    repository
  ), [gameEngine, repository]);

  const completeQuestUseCase = React.useMemo(() => new CompleteQuestUseCase(
    gameEngine,
    questProgressService,
    questGenerator,
    repository
  ), [gameEngine, questProgressService, questGenerator, repository]);

  const fleeCombatUseCase = React.useMemo(() => new FleeCombatUseCase(
    gameEngine,
    repository
  ), [gameEngine, repository]);

  const setDifficultyModifierUseCase = React.useMemo(() => new SetDifficultyModifierUseCase(
    gameEngine,
    repository
  ), [gameEngine, repository]);

  // Carregar estado inicial
  useEffect(() => {
    async function loadInitialState() {
      setLoading(true);
      setError(null);
      
      try {
        const userId = user?.uid || null;
        const saved = await repository.load(userId);
        
        if (saved) {
          // Processar progresso offline
          const processed = gameEngine.processOfflineProgress(saved);
          setGameState(processed);
          await repository.save(userId, processed);
        } else {
          // Criar novo jogo
          const newPlayer = Player.create('Aventureiro');
          
          // Gerar quests iniciais
          const initialQuests = questGenerator.generateMultiple(3);
          
          // Criar upgrades iniciais
          const initialUpgrades = upgradeFactory.createInitialUpgrades();
          
          // Criar estado inicial completo
          const newState = new GameState(
            newPlayer,
            [],
            initialQuests,
            [],
            initialUpgrades,
            CombatState.create(),
            1.0,
            Date.now()
          );
          
          setGameState(newState);
          await repository.save(userId, newState);
        }
      } catch (err: any) {
        setError(err.message || 'Erro ao carregar jogo');
        console.error('Erro ao carregar estado inicial:', err);
        // Em caso de erro, criar estado inicial básico
        try {
          const newPlayer = Player.create('Aventureiro');
          const initialQuests = questGenerator.generateMultiple(3);
          const initialUpgrades = upgradeFactory.createInitialUpgrades();
          const newState = new GameState(
            newPlayer,
            [],
            initialQuests,
            [],
            initialUpgrades,
            CombatState.create(),
            1.0,
            Date.now()
          );
          setGameState(newState);
        } catch (fallbackErr: any) {
          console.error('Erro ao criar estado de fallback:', fallbackErr);
        }
      } finally {
        setLoading(false);
      }
    }

    loadInitialState();
  }, [user?.uid, repository, gameEngine, questGenerator, upgradeFactory]);

  // Processar progresso offline periodicamente
  useEffect(() => {
    if (!gameState) return;

    const interval = setInterval(() => {
      setGameState(prev => {
        if (!prev) return prev;
        // Não processar durante combate
        if (prev.combat.isActive) return prev;
        
        const processed = gameEngine.processOfflineProgress(prev);
        // Salvar automaticamente
        repository.save(user?.uid || null, processed).catch(console.error);
        return processed;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [gameState, user?.uid]);

  // Funções de ação
  const startAction = useCallback(async (type: ActionType) => {
    if (!gameState) return;
    
    const result = await startActionUseCase.execute({
      userId: user?.uid || null,
      actionType: type
    });

    if (result.success && result.gameState) {
      setGameState(result.gameState);
    } else {
      setError(result.error || 'Erro ao iniciar ação');
    }
  }, [gameState, user?.uid]);

  const collectActionRewards = useCallback(async (actionId: string) => {
    if (!gameState) return;

    const result = await collectActionRewardsUseCase.execute({
      userId: user?.uid || null,
      actionId
    });

    if (result.success && result.gameState) {
      setGameState(result.gameState);
    } else {
      setError(result.error || 'Erro ao coletar recompensas');
    }
  }, [gameState, user?.uid]);

  const getCombatOptions = useCallback(async (): Promise<CombatOption[] | null> => {
    if (!gameState) return null;

    const result = await getCombatOptionsUseCase.execute({
      userId: user?.uid || null
    });

    if (result.success && result.options) {
      return result.options;
    } else {
      setError(result.error || 'Erro ao buscar opções de combate');
      return null;
    }
  }, [gameState, user?.uid, getCombatOptionsUseCase]);

  const startCombat = useCallback(async (creature: Creature) => {
    if (!gameState) return;

    const result = await startCombatUseCase.execute({
      userId: user?.uid || null,
      creature
    });

    if (result.success && result.gameState) {
      setGameState(result.gameState);
    } else {
      setError(result.error || 'Erro ao iniciar combate');
    }
  }, [gameState, user?.uid]);

  const executeCombatTurn = useCallback(async () => {
    if (!gameState) return;

    const result = await executeCombatTurnUseCase.execute({
      userId: user?.uid || null
    });

    if (result.success && result.gameState) {
      setGameState(result.gameState);
    } else {
      setError(result.error || 'Erro ao executar turno');
    }
  }, [gameState, user?.uid]);

  const purchaseUpgrade = useCallback(async (upgradeId: string) => {
    if (!gameState) return;

    const result = await purchaseUpgradeUseCase.execute({
      userId: user?.uid || null,
      upgradeId
    });

    if (result.success && result.gameState) {
      setGameState(result.gameState);
    } else {
      setError(result.error || 'Erro ao comprar upgrade');
    }
  }, [gameState, user?.uid]);

  const fleeCombat = useCallback(async () => {
    if (!gameState) {
      console.log('fleeCombat: gameState é null');
      return;
    }

    console.log('fleeCombat: executando use case', {
      isActive: gameState.combat.isActive,
      result: gameState.combat.result
    });

    const result = await fleeCombatUseCase.execute({
      userId: user?.uid || null
    });

    console.log('fleeCombat: resultado', result);

    if (result.success && result.gameState) {
      console.log('fleeCombat: atualizando estado');
      setGameState(result.gameState);
    } else {
      console.error('fleeCombat: erro', result.error);
      setError(result.error || 'Erro ao fechar combate');
    }
  }, [gameState, user?.uid, fleeCombatUseCase]);

  const setDifficultyModifier = useCallback(async (modifier: number) => {
    if (!gameState) return;

    const result = await setDifficultyModifierUseCase.execute({
      userId: user?.uid || null,
      modifier
    });

    if (result.success && result.gameState) {
      setGameState(result.gameState);
    } else {
      setError(result.error || 'Erro ao ajustar dificuldade');
    }
  }, [gameState, user?.uid]);

  const completeQuest = useCallback(async (questId: string) => {
    if (!gameState) return;

    const result = await completeQuestUseCase.execute({
      userId: user?.uid || null,
      questId
    });

    if (result.success && result.gameState) {
      setGameState(result.gameState);
    } else {
      setError(result.error || 'Erro ao completar missão');
    }
  }, [gameState, user?.uid]);

  const resetGame = useCallback(async () => {
    if (!confirm('Tem certeza que deseja resetar o jogo? Todo o progresso será perdido.')) {
      return;
    }

    try {
      const userId = user?.uid || null;
      await repository.delete(userId);
      const newPlayer = Player.create('Aventureiro');
      const initialQuests = questGenerator.generateMultiple(3);
      const initialUpgrades = upgradeFactory.createInitialUpgrades();
      
      const newState = new GameState(
        newPlayer,
        [],
        initialQuests,
        [],
        initialUpgrades,
        CombatState.create(),
        1.0,
        Date.now()
      );
      
      setGameState(newState);
      await repository.save(userId, newState);
    } catch (err: any) {
      setError(err.message || 'Erro ao resetar jogo');
    }
  }, [user?.uid]);

  // Funções de debug (temporárias - devem ser removidas ou movidas para use case)
  const completeAllActions = useCallback(async () => {
    if (!gameState) return;
    
    // Marcar todas as ações como completas
    const now = timeProvider.now();
    const updatedActions = gameState.activeActions.map(action => {
      if (action.status === 'in_progress') {
        return action.markCompleted();
      }
      return action;
    });

    let updatedState = gameState.updateActions(updatedActions);
    
    // Coletar recompensas de todas
    for (const action of updatedActions) {
      if (action.status === 'completed') {
        const result = await collectActionRewardsUseCase.execute({
          userId: user?.uid || null,
          actionId: action.id
        });
        if (result.success && result.gameState) {
          updatedState = result.gameState;
        }
      }
    }

    setGameState(updatedState);
  }, [gameState, user?.uid]);

  const completeAllQuests = useCallback(async () => {
    if (!gameState) return;

    // Completar todas as missões disponíveis
    for (const quest of gameState.availableQuests) {
      if (!quest.isCompleted()) {
        const result = await completeQuestUseCase.execute({
          userId: user?.uid || null,
          questId: quest.id
        });
        if (result.success && result.gameState) {
          setGameState(result.gameState);
        }
      }
    }
  }, [gameState, user?.uid]);

  const respawn = useCallback(async () => {
    if (!gameState) return;

    try {
      const userId = user?.uid || null;
      const respawnedPlayer = gameState.player.respawn();
      const updatedState = gameState.updatePlayer(respawnedPlayer);
      
      setGameState(updatedState);
      await repository.save(userId, updatedState);
    } catch (err: any) {
      setError(err.message || 'Erro ao ressuscitar');
    }
  }, [gameState, user?.uid, repository]);

  return {
    gameState,
    loading,
    error,
    startAction,
    collectActionRewards,
    getCombatOptions,
    startCombat,
    executeCombatTurn,
    fleeCombat,
    purchaseUpgrade,
    setDifficultyModifier,
    completeQuest,
    resetGame,
    respawn,
    // Funções de debug
    completeAllActions,
    completeAllQuests
  };
}

