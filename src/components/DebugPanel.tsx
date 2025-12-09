import React, { useState } from 'react';
import { GameState } from '../types';

interface DebugPanelProps {
  gameState: GameState;
  onCompleteAllQuests: () => void;
  onCompleteAllActions: () => void;
  onSetDifficulty: (modifier: number) => void;
  onClose: () => void;
}

export function DebugPanel({ 
  gameState, 
  onCompleteAllQuests, 
  onCompleteAllActions,
  onSetDifficulty,
  onClose 
}: DebugPanelProps) {
  const [difficultyValue, setDifficultyValue] = useState(gameState.difficultyModifier);
  
  const handleDifficultyChange = (value: number) => {
    const clamped = Math.max(0.5, Math.min(2.0, value));
    setDifficultyValue(clamped);
    onSetDifficulty(clamped);
  };
  
  const difficultyLabels: Record<number, string> = {
    0.5: 'Muito Fácil',
    0.75: 'Fácil',
    1.0: 'Normal',
    1.25: 'Difícil',
    1.5: 'Muito Difícil',
    2.0: 'Extremo'
  };
  
  const getDifficultyLabel = (value: number): string => {
    const closest = Object.keys(difficultyLabels)
      .map(Number)
      .reduce((prev, curr) => 
        Math.abs(curr - value) < Math.abs(prev - value) ? curr : prev
      );
    return difficultyLabels[closest] || 'Personalizado';
  };
  
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '1rem'
    }}>
      <div style={{
        backgroundColor: '#2a2a2a',
        border: '3px solid #8b7355',
        borderRadius: '12px',
        padding: '2rem',
        maxWidth: '600px',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto',
        color: '#e0d0b0',
        fontFamily: 'serif',
        boxShadow: '0 8px 16px rgba(0, 0, 0, 0.5)'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem',
          borderBottom: '2px solid #8b7355',
          paddingBottom: '1rem'
        }}>
          <h2 style={{ 
            margin: 0, 
            color: '#d4af37',
            fontSize: '1.5rem'
          }}>
            🛠️ Painel de Debug
          </h2>
          <button
            onClick={onClose}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#8b7355',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: 'bold'
            }}
          >
            ✕ Fechar
          </button>
        </div>
        
        {/* Controle de Dificuldade */}
        <div style={{
          marginBottom: '2rem',
          padding: '1.5rem',
          backgroundColor: 'rgba(0, 0, 0, 0.3)',
          borderRadius: '10px',
          border: '2px solid #8b7355'
        }}>
          <h3 style={{ 
            marginTop: 0, 
            marginBottom: '1rem', 
            color: '#d4af37',
            fontSize: '1.2rem'
          }}>
            ⚖️ Controle de Dificuldade
          </h3>
          
          <div style={{ marginBottom: '1rem' }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '0.5rem',
              fontSize: '0.9rem'
            }}>
              <span>Dificuldade Atual:</span>
              <span style={{ fontWeight: 'bold', color: '#d4af37' }}>
                {getDifficultyLabel(difficultyValue)} ({difficultyValue.toFixed(2)}x)
              </span>
            </div>
            
            <input
              type="range"
              min="0.5"
              max="2.0"
              step="0.05"
              value={difficultyValue}
              onChange={(e) => handleDifficultyChange(parseFloat(e.target.value))}
              style={{
                width: '100%',
                height: '8px',
                borderRadius: '4px',
                background: 'linear-gradient(to right, #90ee90 0%, #d4af37 50%, #dc143c 100%)',
                outline: 'none',
                cursor: 'pointer'
              }}
            />
            
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.75rem',
              opacity: 0.7,
              marginTop: '0.25rem'
            }}>
              <span>0.5x (Fácil)</span>
              <span>1.0x (Normal)</span>
              <span>2.0x (Extremo)</span>
            </div>
          </div>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '0.5rem'
          }}>
            {[0.5, 0.75, 1.0, 1.25, 1.5, 2.0].map(value => (
              <button
                key={value}
                onClick={() => handleDifficultyChange(value)}
                style={{
                  padding: '0.5rem',
                  backgroundColor: Math.abs(difficultyValue - value) < 0.01 
                    ? '#d4af37' 
                    : 'rgba(0, 0, 0, 0.3)',
                  color: Math.abs(difficultyValue - value) < 0.01 ? '#1a1a1a' : '#e0d0b0',
                  border: `2px solid ${Math.abs(difficultyValue - value) < 0.01 ? '#d4af37' : '#8b7355'}`,
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: 'bold'
                }}
              >
                {difficultyLabels[value]}
              </button>
            ))}
          </div>
          
          <div style={{
            marginTop: '1rem',
            padding: '0.75rem',
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            borderRadius: '6px',
            fontSize: '0.85rem',
            opacity: 0.9
          }}>
            <strong>Efeito:</strong> Este modificador afeta o dano causado por criaturas e jogador.
            Valores maiores = mais difícil, valores menores = mais fácil.
          </div>
        </div>
        
        {/* Funções de Debug */}
        <div style={{
          marginBottom: '2rem',
          padding: '1.5rem',
          backgroundColor: 'rgba(0, 0, 0, 0.3)',
          borderRadius: '10px',
          border: '2px solid #8b7355'
        }}>
          <h3 style={{ 
            marginTop: 0, 
            marginBottom: '1rem', 
            color: '#d4af37',
            fontSize: '1.2rem'
          }}>
            ⚡ Funções de Debug
          </h3>
          
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem'
          }}>
            <button
              onClick={onCompleteAllActions}
              disabled={gameState.activeActions.filter(a => a.status === 'in_progress').length === 0}
              style={{
                padding: '0.75rem 1rem',
                backgroundColor: gameState.activeActions.filter(a => a.status === 'in_progress').length > 0
                  ? '#d4af37'
                  : '#3a3a3a',
                color: gameState.activeActions.filter(a => a.status === 'in_progress').length > 0
                  ? '#1a1a1a'
                  : '#888',
                border: 'none',
                borderRadius: '8px',
                cursor: gameState.activeActions.filter(a => a.status === 'in_progress').length > 0
                  ? 'pointer'
                  : 'not-allowed',
                fontWeight: 'bold',
                fontSize: '0.9rem',
                textAlign: 'left'
              }}
            >
              ⚡ Completar Todas as Ações ({gameState.activeActions.filter(a => a.status === 'in_progress').length})
            </button>
            
            <button
              onClick={onCompleteAllQuests}
              disabled={gameState.availableQuests.filter(q => q.status !== 'completed').length === 0}
              style={{
                padding: '0.75rem 1rem',
                backgroundColor: gameState.availableQuests.filter(q => q.status !== 'completed').length > 0
                  ? '#9370db'
                  : '#3a3a3a',
                color: gameState.availableQuests.filter(q => q.status !== 'completed').length > 0
                  ? '#fff'
                  : '#888',
                border: 'none',
                borderRadius: '8px',
                cursor: gameState.availableQuests.filter(q => q.status !== 'completed').length > 0
                  ? 'pointer'
                  : 'not-allowed',
                fontWeight: 'bold',
                fontSize: '0.9rem',
                textAlign: 'left'
              }}
            >
              📜 Completar Todas as Missões ({gameState.availableQuests.filter(q => q.status !== 'completed').length})
            </button>
          </div>
        </div>
        
        {/* Informações do Estado */}
        <div style={{
          padding: '1rem',
          backgroundColor: 'rgba(0, 0, 0, 0.3)',
          borderRadius: '8px',
          fontSize: '0.85rem',
          opacity: 0.8
        }}>
          <strong>Estado Atual:</strong>
          <div style={{ marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <div>Nível: {gameState.player.level}</div>
            <div>Vida: {gameState.player.health} / {gameState.player.maxHealth}</div>
            <div>Ouro: {gameState.player.resources.gold}</div>
            <div>Ações Ativas: {gameState.activeActions.length}</div>
            <div>Missões Ativas: {gameState.availableQuests.filter(q => q.status !== 'completed').length}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

