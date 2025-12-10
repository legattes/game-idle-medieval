import React, { useState, useEffect } from 'react';
import { useGameService } from './presentation/adapters/useGameService';
import { useAuth } from './hooks/useAuth';
import { PlayerStats } from './components/PlayerStats';
import { ActionButton } from './components/ActionButton';
import { ActionProgress } from './components/ActionProgress';
import { QuestList } from './components/QuestList';
import { AttributesDisplay } from './components/AttributesDisplay';
import { UpgradeShop } from './components/UpgradeShop';
import { CombatDisplay } from './components/CombatDisplay';
import { CombatSelection } from './components/CombatSelection';
import { CombatOption } from './application/use-cases/GetCombatOptionsUseCase';
import { GameOverScreen } from './components/GameOverScreen';
import { DebugPanel } from './components/DebugPanel';
import { AuthModal } from './components/AuthModal';
import './App.css';

function App() {
  const { user, loading: authLoading, logout } = useAuth();
  const { gameState, startAction, collectActionRewards, resetGame, completeAllActions, purchaseUpgrade, getCombatOptions, startCombat, executeCombatTurn, fleeCombat, setDifficultyModifier, completeAllQuests, respawn, loading: gameLoading } = useGameService(user);
  const [showUpgrades, setShowUpgrades] = useState(false);
  const [showDebug, setShowDebug] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showCombatSelection, setShowCombatSelection] = useState(false);
  const [combatOptions, setCombatOptions] = useState<CombatOption[] | null>(null);
  const [showGameOver, setShowGameOver] = useState(false);
  const [gameOverCause, setGameOverCause] = useState<'defeat' | 'death'>('defeat');
  const [defeatedCreatureName, setDefeatedCreatureName] = useState<string | undefined>();

  // Verificar se jogador morreu (deve estar antes de qualquer early return)
  useEffect(() => {
    try {
      if (gameState && gameState.player && gameState.player.isDead()) {
        if (gameState.combat.isActive && gameState.combat.creature) {
          setGameOverCause('defeat');
          setDefeatedCreatureName(gameState.combat.creature.name);
        } else {
          setGameOverCause('death');
        }
        setShowGameOver(true);
      }
    } catch (err) {
      console.error('Erro ao verificar morte do jogador:', err);
    }
  }, [gameState]);

  // Buscar opções de combate quando abrir seleção (deve estar antes de qualquer early return)
  useEffect(() => {
    if (showCombatSelection && !combatOptions && gameState) {
      getCombatOptions().then(options => {
        if (options) {
          setCombatOptions(options);
        }
      }).catch(err => {
        console.error('Erro ao buscar opções de combate:', err);
      });
    }
  }, [showCombatSelection, combatOptions, getCombatOptions, gameState]);
  
  if (authLoading || gameLoading || !gameState) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        color: '#e0d0b0',
        fontSize: '1.2rem'
      }}>
        Carregando...
      </div>
    );
  }
  
  const { player, activeActions, availableQuests } = gameState;
  const inProgressActions = activeActions.filter(a => a.status === 'in_progress');
  const completedActions = activeActions.filter(a => a.status === 'completed');
  const canStartMoreActions = inProgressActions.length < player.maxConcurrentActions;

  const handleStartCombat = async (creature: CombatOption['creature']) => {
    await startCombat(creature);
    setShowCombatSelection(false);
    setCombatOptions(null);
  };

  const handleRespawn = async () => {
    await respawn();
    setShowGameOver(false);
  };
  
  return (
    <div className="app">
      <header className="app-header">
        <h1>⚔️ Idle Medieval RPG</h1>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {user ? (
            <>
              <div style={{
                padding: '0.5rem 1rem',
                backgroundColor: 'rgba(0, 0, 0, 0.3)',
                borderRadius: '6px',
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <span>👤 {user.email}</span>
                <button
                  onClick={logout}
                  style={{
                    padding: '0.25rem 0.5rem',
                    backgroundColor: '#8b7355',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '0.75rem'
                  }}
                >
                  Sair
                </button>
              </div>
            </>
          ) : (
            <button
              onClick={() => setShowAuth(true)}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#d4af37',
                color: '#1a1a1a',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '0.85rem',
                fontWeight: 'bold'
              }}
            >
              🔐 Login/Criar Conta
            </button>
          )}
          <button
            onClick={() => setShowDebug(true)}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#9370db',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '0.85rem',
              fontWeight: 'bold',
              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.3)'
            }}
            title="Abrir painel de debug"
          >
            🛠️ Debug
          </button>
          <button
            onClick={resetGame}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#8b7355',
              color: '#1a1a1a',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '0.85rem',
              fontWeight: 'bold'
            }}
          >
            Resetar Jogo
          </button>
        </div>
      </header>
      
      {showAuth && (
        <AuthModal onClose={() => setShowAuth(false)} />
      )}

      {showCombatSelection && combatOptions && (
        <CombatSelection
          options={combatOptions}
          onSelect={handleStartCombat}
          onClose={() => {
            setShowCombatSelection(false);
            setCombatOptions(null);
          }}
          playerLevel={player.level}
          playerHealth={player.health}
          playerMaxHealth={player.maxHealth}
        />
      )}

      {showGameOver && (
        <GameOverScreen
          cause={gameOverCause}
          creatureName={defeatedCreatureName}
          onRestart={resetGame}
          onRespawn={handleRespawn}
        />
      )}
      
      {showDebug && (
        <DebugPanel
          gameState={gameState}
          onCompleteAllQuests={completeAllQuests}
          onCompleteAllActions={completeAllActions}
          onSetDifficulty={setDifficultyModifier}
          onClose={() => setShowDebug(false)}
        />
      )}
      
      <main className="app-main">
        <PlayerStats player={player} />
        
        <AttributesDisplay player={player} />
        
        {/* Sistema de Combate */}
        {(gameState.combat.isActive || gameState.combat.result === 'victory' || gameState.combat.result === 'defeat') && (
          <CombatDisplay
            combat={gameState.combat}
            player={player}
            onAttack={executeCombatTurn}
            onFlee={fleeCombat}
          />
        )}
        
        {!gameState.combat.isActive && gameState.combat.result !== 'victory' && gameState.combat.result !== 'defeat' && (
          <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
            <button
              onClick={() => setShowCombatSelection(true)}
              disabled={player.health <= 0}
              style={{
                padding: '0.75rem 2rem',
                backgroundColor: player.health > 0 ? '#dc143c' : '#3a3a3a',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                cursor: player.health > 0 ? 'pointer' : 'not-allowed',
                fontWeight: 'bold',
                fontSize: '1rem',
                boxShadow: player.health > 0 ? '0 4px 6px rgba(0, 0, 0, 0.3)' : 'none',
                transition: 'all 0.2s',
                opacity: player.health > 0 ? 1 : 0.5
              }}
              onMouseEnter={(e) => {
                if (player.health > 0) {
                  e.currentTarget.style.transform = 'scale(1.05)';
                  e.currentTarget.style.boxShadow = '0 6px 12px rgba(220, 20, 60, 0.5)';
                }
              }}
              onMouseLeave={(e) => {
                if (player.health > 0) {
                  e.currentTarget.style.transform = 'scale(1)';
                  e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.3)';
                }
              }}
            >
              ⚔️ Iniciar Combate
            </button>
            {player.health <= 0 && (
              <div style={{ 
                marginTop: '0.5rem', 
                fontSize: '0.85rem', 
                color: '#ff6347' 
              }}>
                Você precisa de vida para lutar!
              </div>
            )}
          </div>
        )}
        
        {/* Botão para alternar loja de upgrades */}
        <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
          <button
            onClick={() => setShowUpgrades(!showUpgrades)}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: showUpgrades ? '#8b7355' : '#d4af37',
              color: '#1a1a1a',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: 'bold',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 12px rgba(0, 0, 0, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.3)';
            }}
          >
            {showUpgrades ? '🛒 Ocultar Loja' : '🛒 Abrir Loja de Upgrades'}
          </button>
        </div>
        
        {showUpgrades && gameState.upgrades && (
          <UpgradeShop
            upgrades={gameState.upgrades}
            currentGold={player.resources.gold}
            onPurchase={purchaseUpgrade}
          />
        )}
        
        <section className="actions-section">
          <h2 style={{ color: '#d4af37', fontFamily: 'serif' }}>Ações Disponíveis</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center' }}>
            <ActionButton
              type="hunt"
              onClick={() => startAction('hunt')}
              disabled={!canStartMoreActions}
            />
            <ActionButton
              type="fish"
              onClick={() => startAction('fish')}
              disabled={!canStartMoreActions}
            />
            <ActionButton
              type="train"
              onClick={() => startAction('train')}
              disabled={!canStartMoreActions}
            />
            <ActionButton
              type="explore"
              onClick={() => startAction('explore')}
              disabled={!canStartMoreActions}
            />
          </div>
          
          {!canStartMoreActions && (
            <div style={{ 
              marginTop: '1rem', 
              padding: '0.5rem', 
              backgroundColor: '#3a2a1a', 
              borderRadius: '4px',
              color: '#e0d0b0',
              fontSize: '0.85rem'
            }}>
              Você atingiu o limite de ações simultâneas ({player.maxConcurrentActions}). 
              Complete ou aguarde as ações em andamento para iniciar novas.
            </div>
          )}
        </section>
        
        {activeActions.length > 0 && (
          <section className="active-actions-section">
            <h2 style={{ color: '#d4af37', fontFamily: 'serif' }}>Ações em Andamento</h2>
            {inProgressActions.map(action => (
              <ActionProgress
                key={action.id}
                action={action}
                onCollect={() => collectActionRewards(action.id)}
              />
            ))}
            {completedActions.map(action => (
              <ActionProgress
                key={action.id}
                action={action}
                onCollect={() => collectActionRewards(action.id)}
              />
            ))}
          </section>
        )}
        
        <QuestList quests={availableQuests} />
      </main>
      
      <footer className="app-footer">
        <p style={{ fontSize: '0.75rem', opacity: 0.7 }}>
          O progresso continua mesmo quando o jogo está fechado!
        </p>
      </footer>
    </div>
  );
}

export default App;

