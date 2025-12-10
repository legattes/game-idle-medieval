import React from 'react';
import { CombatOption } from '../application/use-cases/GetCombatOptionsUseCase';

interface CombatSelectionProps {
  options: CombatOption[];
  onSelect: (creature: CombatOption['creature']) => void;
  onClose: () => void;
  playerLevel: number;
  playerHealth: number;
  playerMaxHealth: number;
}

const DIFFICULTY_COLORS = {
  easy: '#228b22',
  medium: '#d4af37',
  hard: '#dc143c'
};

const DIFFICULTY_LABELS = {
  easy: 'Fácil',
  medium: 'Médio',
  hard: 'Difícil'
};

export function CombatSelection({
  options,
  onSelect,
  onClose,
  playerLevel,
  playerHealth,
  playerMaxHealth
}: CombatSelectionProps) {
  const healthPercent = (playerHealth / playerMaxHealth) * 100;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '1rem'
      }}
    >
      <div
        style={{
          backgroundColor: '#2a2a2a',
          border: '3px solid #8b7355',
          borderRadius: '12px',
          padding: '2rem',
          maxWidth: '900px',
          width: '100%',
          maxHeight: '90vh',
          overflowY: 'auto',
          color: '#e0d0b0',
          fontFamily: 'serif',
          boxShadow: '0 8px 16px rgba(0, 0, 0, 0.5)'
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '2rem',
            borderBottom: '2px solid #8b7355',
            paddingBottom: '1rem'
          }}
        >
          <h2
            style={{
              margin: 0,
              color: '#d4af37',
              fontSize: '1.8rem'
            }}
          >
            ⚔️ Selecionar Combate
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

        {/* Status do Jogador */}
        <div
          style={{
            marginBottom: '2rem',
            padding: '1rem',
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            borderRadius: '8px',
            border: '2px solid #8b7355'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontWeight: 'bold' }}>Seu Status:</span>
            <span>Nível {playerLevel}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>❤️ Vida:</span>
            <div
              style={{
                flex: 1,
                height: '20px',
                backgroundColor: '#1a1a1a',
                borderRadius: '10px',
                overflow: 'hidden',
                border: '2px solid #8b7355'
              }}
            >
              <div
                style={{
                  width: `${healthPercent}%`,
                  height: '100%',
                  background: healthPercent > 50
                    ? 'linear-gradient(90deg, #ff6347 0%, #ff8c69 100%)'
                    : 'linear-gradient(90deg, #dc143c 0%, #ff6347 100%)',
                  transition: 'width 0.3s'
                }}
              />
            </div>
            <span style={{ minWidth: '80px', textAlign: 'right' }}>
              {playerHealth} / {playerMaxHealth}
            </span>
          </div>
        </div>

        {/* Opções de Combate */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '1.5rem',
            marginBottom: '1rem'
          }}
        >
          {options.map((option, index) => {
            const color = DIFFICULTY_COLORS[option.difficulty];
            const creature = option.creature;
            const estimatedPlayerDamage = Math.floor(
              (creature.maxHealth / Math.max(1, creature.defense)) * 0.5
            );
            const estimatedCreatureDamage = Math.floor(
              (creature.attack / Math.max(1, 10)) * 0.5
            );

            return (
              <div
                key={index}
                style={{
                  padding: '1.5rem',
                  border: `3px solid ${color}`,
                  borderRadius: '12px',
                  background: `linear-gradient(135deg, rgba(${hexToRgb(color)}, 0.15) 0%, #2a2a2a 100%)`,
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  position: 'relative'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = `0 8px 16px rgba(0, 0, 0, 0.5), 0 0 20px ${color}60`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
                onClick={() => onSelect(creature)}
              >
                {/* Dificuldade */}
                <div style={{ marginBottom: '1rem', textAlign: 'center' }}>
                  <div
                    style={{
                      fontSize: '1.2rem',
                      fontWeight: 'bold',
                      color: color,
                      marginBottom: '0.5rem'
                    }}
                  >
                    {option.estimatedDifficulty}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '0.25rem' }}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span
                        key={i}
                        style={{
                          fontSize: '1.5rem',
                          color: i < option.difficultyStars ? color : '#444'
                        }}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                </div>

                {/* Criatura */}
                <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
                  <div style={{ fontSize: '4rem', marginBottom: '0.5rem' }}>{creature.icon}</div>
                  <div
                    style={{
                      fontWeight: 'bold',
                      fontSize: '1.2rem',
                      color: color,
                      marginBottom: '0.25rem'
                    }}
                  >
                    {creature.name}
                  </div>
                  <div style={{ fontSize: '0.85rem', opacity: 0.8 }}>Nível {creature.level}</div>
                </div>

                {/* Atributos Resumidos */}
                <div
                  style={{
                    padding: '0.75rem',
                    backgroundColor: 'rgba(0, 0, 0, 0.3)',
                    borderRadius: '8px',
                    marginBottom: '1rem'
                  }}
                >
                  <div style={{ fontSize: '0.85rem', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                    Atributos Estimados:
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>⚔️ Ataque:</span>
                      <span style={{ color: '#dc143c' }}>{creature.attack}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>🛡️ Defesa:</span>
                      <span style={{ color: '#4169e1' }}>{creature.defense}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>❤️ Vida:</span>
                      <span style={{ color: '#ff6347' }}>{creature.maxHealth}</span>
                    </div>
                  </div>
                </div>

                {/* Estimativa de Dano */}
                <div
                  style={{
                    padding: '0.75rem',
                    backgroundColor: 'rgba(0, 0, 0, 0.3)',
                    borderRadius: '8px',
                    marginBottom: '1rem',
                    fontSize: '0.75rem',
                    opacity: 0.8,
                    fontStyle: 'italic'
                  }}
                >
                  <div>💡 Estimativa: ~{estimatedPlayerDamage} dano por ataque</div>
                  <div>⚠️ Receberá: ~{estimatedCreatureDamage} dano por ataque</div>
                </div>

                {/* Botão de Seleção */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(creature);
                  }}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    backgroundColor: color,
                    color: '#1a1a1a',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    fontSize: '1rem',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'scale(1.05)';
                    e.currentTarget.style.boxShadow = `0 0 15px ${color}80`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  Selecionar Combate
                </button>
              </div>
            );
          })}
        </div>

        <div
          style={{
            padding: '1rem',
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            borderRadius: '8px',
            fontSize: '0.85rem',
            opacity: 0.8,
            textAlign: 'center'
          }}
        >
          💡 Dica: Conforme você ganha experiência em combate, conseguirá identificar melhor os atributos dos inimigos!
        </div>
      </div>
    </div>
  );
}

// Helper para converter hex para RGB
function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return '139, 115, 85';
  return `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`;
}

