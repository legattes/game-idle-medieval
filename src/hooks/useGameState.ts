// Hook para gerenciar o estado do jogo

import { useState, useEffect, useCallback } from 'react';
import { GameState, Player, Action, ActionType, Quest, Upgrade, CombatState } from '../types';
import { createNewPlayer, addExperience, calculateMaxConcurrentActions, applyRewards } from '../utils/player';
import { createAction, calculateOfflineProgress } from '../utils/actions';
import { generateQuests } from '../utils/procedural';
import { createInitialUpgrades, applyUpgradeEffects, getUpgradeCost, canAffordUpgrade, canUpgrade } from '../utils/upgrades';
import { updateQuestProgress, checkQuestCompletion, createQuestProgress, getObjectiveKey } from '../utils/quests';
import { generateQuestObjective } from '../utils/quests';
import { generateCreature } from '../utils/creatures';
import { createCombatState, executeCombatRound, getCombatRewards } from '../utils/combat';
import { getRandomEnvironment } from '../utils/environments';
import { saveGameState as saveToFirestore, loadGameState as loadFromFirestore } from '../utils/firestore';
import { User } from 'firebase/auth';

const STORAGE_KEY = 'idle_medieval_game_state';

function processOfflineProgress(state: GameState): GameState {
  const now = Date.now();
  const { completedActions, updatedActions } = calculateOfflineProgress(
    state.activeActions,
    state.lastUpdateTime
  );
  
  let updatedPlayer = { ...state.player };
  
  const previousLevel = updatedPlayer.level;
  const previousHealth = updatedPlayer.health;
  const previousGold = updatedPlayer.resources.gold;
  
  // Aplicar recompensas das ações completadas
  completedActions.forEach(action => {
    updatedPlayer = applyRewards(updatedPlayer, action.rewards);
    
    // Atualizar progresso das missões para ações completadas
    if (state.availableQuests) {
      state.availableQuests = state.availableQuests.map(quest => {
        if (quest.status !== 'completed') {
          return updateQuestProgress(quest, 'complete_action', 1, action.type);
        }
        return quest;
      });
    }
  });
  
  // Atualizar progresso das missões para recursos ganhos
  if (completedActions.length > 0 && state.availableQuests) {
    completedActions.forEach(action => {
      if (action.rewards.resources) {
        Object.entries(action.rewards.resources).forEach(([key, value]) => {
          if (value && value > 0) {
            state.availableQuests = state.availableQuests.map(quest => {
              if (quest.status !== 'completed') {
                return updateQuestProgress(
                  quest,
                  'gain_resource',
                  value,
                  undefined,
                  key as keyof import('../types').Resources
                );
              }
              return quest;
            });
          }
        });
      }
    });
  }
  
  // Atualizar progresso das missões para nível alcançado
  if (updatedPlayer.level > previousLevel && state.availableQuests) {
    const levelGained = updatedPlayer.level - previousLevel;
    state.availableQuests = state.availableQuests.map(quest => {
      if (quest.status !== 'completed') {
        return updateQuestProgress(quest, 'reach_level', levelGained);
      }
      return quest;
    });
  }
  
  // Atualizar maxConcurrentActions baseado no nível
  updatedPlayer.maxConcurrentActions = calculateMaxConcurrentActions(updatedPlayer.level);
  
  // Aplicar efeitos dos upgrades
  const { attributes, maxHealth } = applyUpgradeEffects(
    updatedPlayer.attributes,
    updatedPlayer.maxHealth,
    state.upgrades || []
  );
  updatedPlayer.attributes = attributes;
  updatedPlayer.maxHealth = maxHealth;
  
  // Garantir que a vida não exceda o máximo
  if (updatedPlayer.health > updatedPlayer.maxHealth) {
    updatedPlayer.health = updatedPlayer.maxHealth;
  }
  
  // Processar missões completadas e dar recompensas
  let availableQuests = [...state.availableQuests];
  const completedQuests: string[] = [...state.completedQuests];
  
  availableQuests = availableQuests.map(quest => {
    if (quest.status === 'completed' && !completedQuests.includes(quest.id)) {
      // Dar recompensas
      updatedPlayer = applyRewards(updatedPlayer, quest.rewards);
      completedQuests.push(quest.id);
    }
    return quest;
  });
  
  // Remover missões completadas e gerar novas se necessário
  const activeQuests = availableQuests.filter(q => q.status !== 'completed');
  if (activeQuests.length < 3) {
    const newQuests = generateQuests(3 - activeQuests.length);
    availableQuests = [...activeQuests, ...newQuests];
  } else {
    availableQuests = activeQuests;
  }
  
  return {
    ...state,
    player: updatedPlayer,
    activeActions: updatedActions,
    availableQuests,
    completedQuests,
    lastUpdateTime: now
  };
}

async function loadGameState(user: User | null = null): Promise<GameState | null> {
  try {
    // Tentar carregar do Firestore se usuário estiver autenticado
    if (user) {
      try {
        const firestoreState = await loadFromFirestore(user.uid);
        if (firestoreState) {
          return firestoreState;
        }
      } catch (firestoreError) {
        console.error('Erro ao carregar do Firestore, tentando localStorage:', firestoreError);
      }
    }
    
    // Fallback para localStorage
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved) as GameState;
    }
    
    return null;
  } catch (error) {
    console.error('Erro ao carregar estado do jogo:', error);
    return null;
  }
}

async function saveGameState(state: GameState, user: User | null = null): Promise<void> {
  try {
    const stateToSave = {
      ...state,
      lastSaveTime: Date.now()
    };
    
    // Salvar no Firestore se usuário estiver autenticado
    if (user) {
      try {
        await saveToFirestore(user.uid, stateToSave);
      } catch (firestoreError) {
        console.error('Erro ao salvar no Firestore, usando localStorage:', firestoreError);
        // Fallback para localStorage se Firestore falhar
        localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
      }
    } else {
      // Salvar apenas no localStorage se não autenticado
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
    }
  } catch (error) {
    console.error('Erro ao salvar estado do jogo:', error);
  }
}

export function useGameState(user: User | null = null) {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Carregar estado inicial
  useEffect(() => {
    async function loadInitialState() {
      setLoading(true);
      try {
        const saved = await loadGameState(user);
        if (saved) {
          setGameState(saved);
        } else {
          // Criar novo jogo
          const newPlayer = createNewPlayer('Aventureiro');
          const newState: GameState = {
            player: newPlayer,
            activeActions: [],
            availableQuests: generateQuests(3),
            completedQuests: [],
            upgrades: createInitialUpgrades(),
            combat: {
              isActive: false,
              creature: null,
              playerHealth: newPlayer.health,
              creatureHealth: 0,
              turn: 'player',
              log: [],
              result: null
            },
            difficultyModifier: 1.0,
            lastUpdateTime: Date.now()
          };
          setGameState(newState);
          // Salvar estado inicial
          await saveGameState(newState, user);
        }
      } catch (error) {
        console.error('Erro ao carregar estado inicial:', error);
        // Criar novo jogo mesmo em caso de erro
        const newPlayer = createNewPlayer('Aventureiro');
        const newState: GameState = {
          player: newPlayer,
          activeActions: [],
          availableQuests: generateQuests(3),
          completedQuests: [],
          upgrades: createInitialUpgrades(),
          combat: {
            isActive: false,
            creature: null,
            playerHealth: newPlayer.health,
            creatureHealth: 0,
            turn: 'player',
            log: [],
            result: null
          },
          difficultyModifier: 1.0,
          lastUpdateTime: Date.now()
        };
        setGameState(newState);
      } finally {
        setLoading(false);
      }
    }
    
    loadInitialState();
  }, [user?.uid]); // Recarregar quando usuário mudar
  
  // Salvar automaticamente quando o estado mudar
  useEffect(() => {
    if (gameState && !loading) {
      saveGameState(gameState, user);
    }
  }, [gameState, user, loading]);
  
  // Atualizar progresso a cada segundo (mas não durante combate)
  useEffect(() => {
    if (!gameState) return;
    
    const interval = setInterval(() => {
      setGameState(prev => {
        if (!prev) return prev;
        // Não processar progresso offline durante combate
        if (prev.combat.isActive) return prev;
        return processOfflineProgress(prev);
      });
    }, 1000);
    
    return () => clearInterval(interval);
  }, [gameState]);
  
  const startAction = useCallback((type: ActionType) => {
    if (!gameState) return;
    
    const { player, activeActions } = gameState;
    
    // Verificar se pode iniciar mais ações
    const inProgressActions = activeActions.filter(a => a.status === 'in_progress');
    if (inProgressActions.length >= player.maxConcurrentActions) {
      alert(`Você só pode ter ${player.maxConcurrentActions} ação(ões) simultânea(s)!`);
      return;
    }
    
    const newAction = createAction(type);
    
    setGameState({
      ...gameState,
      activeActions: [...activeActions, newAction]
    });
  }, [gameState]);
  
  const collectActionRewards = useCallback((actionId: string) => {
    if (!gameState) return;
    
    const action = gameState.activeActions.find(a => a.id === actionId);
    if (!action || action.status !== 'completed') return;
    
    const previousLevel = gameState.player.level;
    const updatedPlayer = applyRewards(gameState.player, action.rewards);
    const updatedActions = gameState.activeActions.filter(a => a.id !== actionId);
    
    // Atualizar progresso das missões
    let updatedQuests = [...gameState.availableQuests];
    
    // Progresso de ação completada
    updatedQuests = updatedQuests.map(quest => {
      if (quest.status !== 'completed') {
        return updateQuestProgress(quest, 'complete_action', 1, action.type);
      }
      return quest;
    });
    
    // Progresso de recursos ganhos
    if (action.rewards.resources) {
      Object.entries(action.rewards.resources).forEach(([key, value]) => {
        if (value && value > 0) {
          updatedQuests = updatedQuests.map(quest => {
            if (quest.status !== 'completed') {
              return updateQuestProgress(
                quest,
                'gain_resource',
                value,
                undefined,
                key as keyof import('../types').Resources
              );
            }
            return quest;
          });
        }
      });
    }
    
    // Progresso de nível alcançado
    if (updatedPlayer.level > previousLevel) {
      const levelGained = updatedPlayer.level - previousLevel;
      updatedQuests = updatedQuests.map(quest => {
        if (quest.status !== 'completed') {
          return updateQuestProgress(quest, 'reach_level', levelGained);
        }
        return quest;
      });
    }
    
    // Processar missões completadas
    const completedQuests: string[] = [...gameState.completedQuests];
    updatedQuests = updatedQuests.map(quest => {
      if (quest.status === 'completed' && !completedQuests.includes(quest.id)) {
        const playerWithRewards = applyRewards(updatedPlayer, quest.rewards);
        updatedPlayer.resources = playerWithRewards.resources;
        updatedPlayer.experience = playerWithRewards.experience;
        updatedPlayer.level = playerWithRewards.level;
        updatedPlayer.experienceToNextLevel = playerWithRewards.experienceToNextLevel;
        completedQuests.push(quest.id);
      }
      return quest;
    });
    
    // Remover missões completadas e gerar novas
    const activeQuests = updatedQuests.filter(q => q.status !== 'completed');
    if (activeQuests.length < 3) {
      const newQuests = generateQuests(3 - activeQuests.length);
      updatedQuests = [...activeQuests, ...newQuests];
    } else {
      updatedQuests = activeQuests;
    }
    
    setGameState({
      ...gameState,
      player: updatedPlayer,
      activeActions: updatedActions,
      availableQuests: updatedQuests,
      completedQuests
    });
  }, [gameState]);
  
  const resetGame = useCallback(() => {
    if (confirm('Tem certeza que deseja resetar o jogo? Todo o progresso será perdido.')) {
      localStorage.removeItem(STORAGE_KEY);
      const newPlayer = createNewPlayer('Aventureiro');
      setGameState({
        player: newPlayer,
        activeActions: [],
        availableQuests: generateQuests(3),
        completedQuests: [],
        upgrades: createInitialUpgrades(),
        combat: {
          isActive: false,
          creature: null,
          playerHealth: newPlayer.health,
          creatureHealth: 0,
          turn: 'player',
          log: [],
          result: null
        },
        difficultyModifier: 1.0,
        lastUpdateTime: Date.now()
      });
    }
  }, []);
  
  // Função de debug temporária: completa todas as ações em andamento instantaneamente
  const completeAllActions = useCallback(() => {
    if (!gameState) return;
    
    const now = Date.now();
    const updatedActions = gameState.activeActions.map(action => {
      if (action.status === 'in_progress') {
        return {
          ...action,
          status: 'completed' as const,
          endTime: now
        };
      }
      return action;
    });
    
    setGameState({
      ...gameState,
      activeActions: updatedActions
    });
  }, [gameState]);
  
  // Comprar upgrade
  const purchaseUpgrade = useCallback((upgradeId: string) => {
    if (!gameState) return;
    
    const upgrade = gameState.upgrades.find(u => u.id === upgradeId);
    if (!upgrade) return;
    
    if (!canUpgrade(upgrade)) {
      alert('Este upgrade já está no nível máximo!');
      return;
    }
    
    const cost = getUpgradeCost(upgrade);
    if (!canAffordUpgrade(upgrade, gameState.player.resources.gold)) {
      alert(`Você precisa de ${cost} de ouro para comprar este upgrade!`);
      return;
    }
    
    // Atualizar upgrade
    const updatedUpgrades = gameState.upgrades.map(u => 
      u.id === upgradeId ? { ...u, level: u.level + 1 } : u
    );
    
    // Deduzir ouro
    const updatedPlayer = {
      ...gameState.player,
      resources: {
        ...gameState.player.resources,
        gold: gameState.player.resources.gold - cost
      }
    };
    
    // Atualizar progresso das missões para ouro gasto
    let updatedQuests = [...gameState.availableQuests];
    updatedQuests = updatedQuests.map(quest => {
      if (quest.status !== 'completed') {
        return updateQuestProgress(quest, 'spend_gold', cost);
      }
      return quest;
    });
    
    // Aplicar efeitos dos upgrades
    const { attributes, maxHealth } = applyUpgradeEffects(
      updatedPlayer.attributes,
      updatedPlayer.maxHealth,
      updatedUpgrades
    );
    updatedPlayer.attributes = attributes;
    updatedPlayer.maxHealth = maxHealth;
    
    setGameState({
      ...gameState,
      player: updatedPlayer,
      upgrades: updatedUpgrades,
      availableQuests: updatedQuests
    });
  }, [gameState]);
  
  // Iniciar combate
  const startCombat = useCallback(() => {
    if (!gameState) return;
    
    if (gameState.combat.isActive) {
      alert('Você já está em combate!');
      return;
    }
    
    if (gameState.player.health <= 0) {
      alert('Você está sem vida! Recupere-se antes de lutar.');
      return;
    }
    
    // Gerar criatura baseada em ambiente e condições
    // Por enquanto, ambiente aleatório (futuro: baseado na localização do jogador)
    const environment = getRandomEnvironment();
    
    // Balanceamento: dificuldade pode variar ±20% para manter desafio equilibrado
    const difficultyVariation = (Math.random() - 0.5) * 0.4; // -0.2 a +0.2
    
    const creature = generateCreature({
      playerLevel: gameState.player.level,
      environment,
      difficultyModifier: difficultyVariation
      // Condições futuras podem ser adicionadas aqui:
      // timeOfDay: 'day' | 'night',
      // weather: 'clear' | 'rain' | 'fog',
      // specialEvent: 'boss' | 'elite'
    });
    
    const combatState = createCombatState(creature, gameState.player, environment);
    
    setGameState({
      ...gameState,
      combat: combatState
    });
  }, [gameState]);
  
  // Executar turno de combate
  const executeCombatTurn = useCallback(() => {
    if (!gameState || !gameState.combat.isActive) return;
    
    const updatedCombat = executeCombatRound(
      gameState.combat, 
      gameState.player,
      gameState.difficultyModifier
    );
    
    let updatedPlayer = { ...gameState.player };
    updatedPlayer.health = updatedCombat.playerHealth;
    
    // Se vitória, dar recompensas e atualizar estado de combate com recompensas
    if (updatedCombat.result === 'victory') {
      const rewards = getCombatRewards(updatedCombat.creature!);
      updatedPlayer = applyRewards(updatedPlayer, rewards);
      
      // Atualizar progresso de missões
      let updatedQuests = [...gameState.availableQuests];
      updatedQuests = updatedQuests.map(quest => {
        if (quest.status !== 'completed') {
          return updateQuestProgress(quest, 'complete_action', 1, 'hunt');
        }
        return quest;
      });
      
      setGameState({
        ...gameState,
        player: updatedPlayer,
        combat: {
          ...updatedCombat,
          isActive: false,
          rewards // Incluir recompensas no estado de combate
        },
        availableQuests: updatedQuests
      });
    } else if (updatedCombat.result === 'defeat') {
      // Derrota - apenas atualizar vida
      setGameState({
        ...gameState,
        player: updatedPlayer,
        combat: {
          ...updatedCombat,
          isActive: false
        }
      });
    } else {
      // Combate continua
      setGameState({
        ...gameState,
        player: updatedPlayer,
        combat: updatedCombat
      });
    }
  }, [gameState]);
  
  // Fugir do combate
  const fleeCombat = useCallback(() => {
    if (!gameState || !gameState.combat.isActive) return;
    
    setGameState({
      ...gameState,
      combat: {
        ...gameState.combat,
        isActive: false,
        result: null
      }
    });
  }, [gameState]);
  
  // Ajustar dificuldade
  const setDifficultyModifier = useCallback((modifier: number) => {
    if (!gameState) return;
    
    // Limitar entre 0.5 e 2.0
    const clampedModifier = Math.max(0.5, Math.min(2.0, modifier));
    
    setGameState({
      ...gameState,
      difficultyModifier: clampedModifier
    });
  }, [gameState]);
  
  // Completar todas as missões
  const completeAllQuests = useCallback(() => {
    if (!gameState) return;
    
    let updatedPlayer = { ...gameState.player };
    const completedQuests: string[] = [...gameState.completedQuests];
    
    const updatedQuests = gameState.availableQuests.map(quest => {
      if (quest.status !== 'completed' && !completedQuests.includes(quest.id)) {
        // Aplicar recompensas
        updatedPlayer = applyRewards(updatedPlayer, quest.rewards);
        completedQuests.push(quest.id);
        
        // Marcar como completa
        return {
          ...quest,
          status: 'completed' as const,
          progress: Object.fromEntries(
            quest.objectives.map((obj, idx) => {
              const key = getObjectiveKey(obj, idx);
              return [key, obj.target];
            })
          )
        };
      }
      return quest;
    });
    
    // Gerar novas missões
    const activeQuests = updatedQuests.filter(q => q.status !== 'completed');
    const newQuests = generateQuests(3 - activeQuests.length);
    
    setGameState({
      ...gameState,
      player: updatedPlayer,
      availableQuests: [...activeQuests, ...newQuests],
      completedQuests
    });
  }, [gameState]);
  
  return {
    gameState,
    loading,
    startAction,
    collectActionRewards,
    resetGame,
    completeAllActions, // Função de debug temporária
    purchaseUpgrade,
    startCombat,
    executeCombatTurn,
    fleeCombat,
    setDifficultyModifier,
    completeAllQuests
  };
}

