import React from 'react';
import { CombatState } from '../domain/entities/CombatState';
import { Player } from '../domain/entities/Player';
import { ExperienceIcon, ResourceIcon } from './Icons';
import { ENVIRONMENTS } from '../utils/environments';

interface CombatDisplayProps {
  combat: CombatState;
  player: Player;
  onAttack: () => void;
  onFlee: () => void;
}

export function CombatDisplay({ combat, player, onAttack, onFlee }: CombatDisplayProps) {
  // Renderizar se estiver ativo OU se tiver um resultado (victory/defeat)
  if ((!combat.isActive && combat.result !== 'victory' && combat.result !== 'defeat') || !combat.creature) {
    return null;
  }
  
  const creature = combat.creature;
  const playerHealthPercent = (combat.playerHealth / player.maxHealth) * 100;
  const creatureHealthPercent = (combat.creatureHealth / creature.maxHealth) * 100;
  
  return (
    <div
      style={{
        padding: '1.5rem',
        marginBottom: '1rem',
        border: '3px solid #dc143c',
        borderRadius: '12px',
        background: 'linear-gradient(135deg, #2a1a1a 0%, #1a0a0a 100%)',
        color: '#e0d0b0',
        fontFamily: 'serif',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.5), 0 0 20px rgba(220, 20, 60, 0.3)'
      }}
    >
      <h3 style={{ 
        marginTop: 0, 
        marginBottom: '1.5rem', 
        color: '#dc143c',
        fontSize: '1.5rem',
        textAlign: 'center',
        textShadow: '2px 2px 4px rgba(0, 0, 0, 0.8)'
      }}>
        ⚔️ COMBATE ⚔️
      </h3>
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: '1fr 1fr', 
        gap: '1.5rem',
        marginBottom: '1.5rem'
      }}>
        {/* Jogador */}
        <div style={{
          padding: '1rem',
          backgroundColor: 'rgba(0, 0, 0, 0.4)',
          borderRadius: '10px',
          border: '2px solid #8b7355'
        }}>
          <div style={{ 
            fontSize: '3rem', 
            textAlign: 'center', 
            marginBottom: '0.5rem' 
          }}>
            ⚔️
          </div>
          <div style={{ 
            fontWeight: 'bold', 
            fontSize: '1.2rem', 
            textAlign: 'center',
            marginBottom: '0.5rem',
            color: '#d4af37'
          }}>
            {player.name}
          </div>
          <div style={{ marginBottom: '0.5rem' }}>
            <div style={{ fontSize: '0.85rem', marginBottom: '0.25rem' }}>
              Vida: {combat.playerHealth} / {player.maxHealth}
            </div>
            <div
              style={{
                width: '100%',
                height: '24px',
                backgroundColor: '#1a1a1a',
                borderRadius: '12px',
                overflow: 'hidden',
                border: '2px solid #8b7355'
              }}
            >
              <div
                style={{
                  width: `${playerHealthPercent}%`,
                  height: '100%',
                  background: playerHealthPercent > 50 
                    ? 'linear-gradient(90deg, #ff6347 0%, #ff8c69 100%)'
                    : 'linear-gradient(90deg, #dc143c 0%, #ff6347 100%)',
                  transition: 'width 0.3s',
                  boxShadow: '0 0 10px rgba(255, 99, 71, 0.5)'
                }}
              />
            </div>
          </div>
        </div>
        
        {/* Criatura */}
        <div style={{
          padding: '1rem',
          backgroundColor: 'rgba(0, 0, 0, 0.4)',
          borderRadius: '10px',
          border: `2px solid ${creature.color}`
        }}>
          <div style={{ 
            fontSize: '4rem', 
            textAlign: 'center', 
            marginBottom: '0.5rem',
            filter: 'drop-shadow(0 0 10px rgba(220, 20, 60, 0.5))'
          }}>
            {creature.icon}
          </div>
          <div style={{ 
            fontWeight: 'bold', 
            fontSize: '1.2rem', 
            textAlign: 'center',
            marginBottom: '0.5rem',
            color: creature.color
          }}>
            {creature.name}
          </div>
          <div style={{ 
            fontSize: '0.75rem', 
            textAlign: 'center',
            opacity: 0.8,
            marginBottom: '0.5rem'
          }}>
            Nível {creature.level}
          </div>
          <div style={{ marginBottom: '0.5rem' }}>
            <div style={{ fontSize: '0.85rem', marginBottom: '0.25rem' }}>
              Vida: {combat.creatureHealth} / {creature.maxHealth}
            </div>
            <div
              style={{
                width: '100%',
                height: '24px',
                backgroundColor: '#1a1a1a',
                borderRadius: '12px',
                overflow: 'hidden',
                border: `2px solid ${creature.color}`
              }}
            >
              <div
                style={{
                  width: `${creatureHealthPercent}%`,
                  height: '100%',
                  background: `linear-gradient(90deg, ${creature.color} 0%, ${lightenColor(creature.color, 20)} 100%)`,
                  transition: 'width 0.3s',
                  boxShadow: `0 0 10px ${creature.color}80`
                }}
              />
            </div>
          </div>
        </div>
      </div>
      
      {/* Log de Combate Completo */}
      {combat.log.length > 0 && (
        <div style={{
          marginBottom: '1rem',
          padding: '0.75rem',
          backgroundColor: 'rgba(0, 0, 0, 0.6)',
          borderRadius: '8px',
          border: '1px solid rgba(139, 115, 85, 0.3)'
        }}>
          <div style={{ 
            fontSize: '0.85rem', 
            marginBottom: '0.75rem', 
            opacity: 0.9,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <strong>📜 Histórico de Combate ({combat.log.length} turnos):</strong>
          </div>
          <div style={{
            maxHeight: '300px',
            overflowY: 'auto',
            paddingRight: '0.5rem'
          }}>
            {combat.log.map((entry, index) => (
              <div 
                key={index}
                style={{
                  fontSize: '0.75rem',
                  padding: '0.5rem',
                  marginBottom: '0.5rem',
                  backgroundColor: entry.actor === 'player' 
                    ? 'rgba(144, 238, 144, 0.1)' 
                    : 'rgba(255, 99, 71, 0.1)',
                  borderRadius: '6px',
                  borderLeft: `4px solid ${entry.actor === 'player' ? '#90ee90' : '#ff6347'}`,
                  border: `1px solid ${entry.actor === 'player' ? 'rgba(144, 238, 144, 0.3)' : 'rgba(255, 99, 71, 0.3)'}`
                }}
              >
                <div style={{
                  color: entry.actor === 'player' ? '#90ee90' : '#ff6347',
                  fontWeight: 'bold',
                  marginBottom: '0.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  <span>Turno {entry.turn}</span>
                  {entry.isCritical && (
                    <span style={{ 
                      fontSize: '0.7rem',
                      backgroundColor: '#ffd700',
                      color: '#1a1a1a',
                      padding: '0.1rem 0.3rem',
                      borderRadius: '4px',
                      fontWeight: 'bold'
                    }}>
                      ⚡ CRÍTICO
                    </span>
                  )}
                  {entry.isBlocked && entry.blockedAmount && entry.blockedAmount > 0 && (
                    <span style={{ 
                      fontSize: '0.7rem',
                      backgroundColor: '#4169e1',
                      color: '#fff',
                      padding: '0.1rem 0.3rem',
                      borderRadius: '4px',
                      fontWeight: 'bold'
                    }}>
                      🛡️ BLOQUEADO
                    </span>
                  )}
                </div>
                <div style={{ 
                  color: '#e0d0b0',
                  marginBottom: '0.25rem'
                }}>
                  {entry.message}
                </div>
                {entry.attackValue !== undefined && entry.defenseValue !== undefined && (
                  <div style={{ 
                    fontSize: '0.65rem',
                    opacity: 0.7,
                    marginTop: '0.25rem',
                    display: 'flex',
                    gap: '1rem',
                    flexWrap: 'wrap'
                  }}>
                    <span>Ataque: <strong>{entry.attackValue}</strong></span>
                    <span>Defesa: <strong>{entry.defenseValue}</strong></span>
                    {entry.baseDamage !== undefined && (
                      <span>Dano Base: <strong>{entry.baseDamage}</strong></span>
                    )}
                    {entry.damage !== undefined && (
                      <span style={{ color: entry.actor === 'player' ? '#90ee90' : '#ff6347' }}>
                        Dano Final: <strong>{entry.damage}</strong>
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Informações do Ambiente */}
      {combat.environment && (
        <div style={{
          padding: '0.75rem',
          backgroundColor: 'rgba(0, 0, 0, 0.4)',
          borderRadius: '8px',
          marginBottom: '1rem',
          textAlign: 'center',
          border: '1px solid rgba(139, 115, 85, 0.3)'
        }}>
          <div style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>
            {ENVIRONMENTS[combat.environment].icon}
          </div>
          <div style={{ fontSize: '0.85rem', opacity: 0.9 }}>
            <strong>{ENVIRONMENTS[combat.environment].name}</strong>
          </div>
          <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>
            {ENVIRONMENTS[combat.environment].description}
          </div>
        </div>
      )}
      
      {/* Resultado */}
      {combat.result === 'victory' && (
        <>
          <div style={{
            padding: '1rem',
            backgroundColor: 'rgba(144, 238, 144, 0.2)',
            borderRadius: '8px',
            border: '2px solid #90ee90',
            textAlign: 'center',
            marginBottom: '1rem'
          }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🎉</div>
            <div style={{ color: '#90ee90', fontWeight: 'bold', fontSize: '1.2rem', marginBottom: '0.25rem' }}>
              Vitória! Você derrotou {creature.name}!
            </div>
            <div style={{ fontSize: '0.85rem', opacity: 0.9 }}>
              Nível {creature.level} • {(() => {
                // Cada round completo adiciona 2 entradas (jogador + criatura)
                // Mas se a criatura morre no primeiro turno, só há 1 entrada
                // Contamos rounds completos: se há 1 entrada = 1 round, 2 entradas = 1 round, 3 entradas = 2 rounds, etc.
                const logLength = combat.log.length;
                let rounds = 1;
                if (logLength > 0) {
                  // Se há entradas no log, contar rounds completos
                  // 1 entrada = 1 round (criatura morreu no primeiro turno)
                  // 2 entradas = 1 round completo
                  // 3 entradas = 2 rounds (1 completo + 1 parcial)
                  // 4 entradas = 2 rounds completos
                  rounds = Math.ceil(logLength / 2);
                }
                return `${rounds} round${rounds !== 1 ? 's' : ''}`;
              })()}
            </div>
          </div>
          
          {/* Resumo de Recompensas */}
          {combat.rewards && (
            <div style={{
              padding: '1.25rem',
              backgroundColor: 'rgba(212, 175, 55, 0.15)',
              borderRadius: '10px',
              border: '2px solid #d4af37',
              marginBottom: '1rem'
            }}>
              <div style={{
                fontSize: '1rem',
                fontWeight: 'bold',
                color: '#d4af37',
                marginBottom: '1rem',
                textAlign: 'center'
              }}>
                💰 Recompensas Obtidas
              </div>
              
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '0.75rem'
              }}>
                {/* Experiência */}
                <div style={{
                  padding: '0.75rem',
                  backgroundColor: 'rgba(0, 0, 0, 0.3)',
                  borderRadius: '8px',
                  border: '1px solid rgba(147, 112, 219, 0.5)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  <ExperienceIcon size={24} />
                  <div>
                    <div style={{ fontSize: '0.7rem', opacity: 0.8 }}>Experiência</div>
                    <div style={{ fontWeight: 'bold', color: '#9370db', fontSize: '1.1rem' }}>
                      +{combat.rewards.experience} XP
                    </div>
                  </div>
                </div>
                
                {/* Ouro */}
                {combat.rewards.resources?.gold && (
                  <div style={{
                    padding: '0.75rem',
                    backgroundColor: 'rgba(0, 0, 0, 0.3)',
                    borderRadius: '8px',
                    border: '1px solid rgba(212, 175, 55, 0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <ResourceIcon resource="gold" size={24} />
                    <div>
                      <div style={{ fontSize: '0.7rem', opacity: 0.8 }}>Ouro</div>
                      <div style={{ fontWeight: 'bold', color: '#d4af37', fontSize: '1.1rem' }}>
                        +{combat.rewards.resources.gold}
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Outros Recursos */}
                {combat.rewards.resources && Object.entries(combat.rewards.resources)
                  .filter(([key]) => key !== 'gold')
                  .map(([key, value]) => {
                    if (!value || value === 0) return null;
                    const resourceNames: Record<string, string> = {
                      wood: 'Madeira',
                      stone: 'Pedra',
                      food: 'Comida',
                      fish: 'Peixe',
                      pelts: 'Peles'
                    };
                    return (
                      <div
                        key={key}
                        style={{
                          padding: '0.75rem',
                          backgroundColor: 'rgba(0, 0, 0, 0.3)',
                          borderRadius: '8px',
                          border: '1px solid rgba(139, 115, 85, 0.5)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem'
                        }}
                      >
                        <ResourceIcon resource={key} size={24} />
                        <div>
                          <div style={{ fontSize: '0.7rem', opacity: 0.8 }}>
                            {resourceNames[key] || key}
                          </div>
                          <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                            +{value}
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </>
      )}
      
      {combat.result === 'defeat' && (
        <div style={{
          padding: '1rem',
          backgroundColor: 'rgba(220, 20, 60, 0.2)',
          borderRadius: '8px',
          border: '2px solid #dc143c',
          textAlign: 'center',
          marginBottom: '1rem'
        }}>
          <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>💀</div>
          <div style={{ color: '#dc143c', fontWeight: 'bold', fontSize: '1.2rem' }}>
            Derrota! Você foi derrotado por {creature.name}!
          </div>
        </div>
      )}
      
      {/* Botões de ação */}
      {combat.result === 'ongoing' && (
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <button
            onClick={onAttack}
            disabled={combat.turn !== 'player'}
            style={{
              padding: '0.75rem 2rem',
              backgroundColor: combat.turn === 'player' ? '#dc143c' : '#3a3a3a',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              cursor: combat.turn === 'player' ? 'pointer' : 'not-allowed',
              fontWeight: 'bold',
              fontSize: '1rem',
              boxShadow: combat.turn === 'player' ? '0 4px 6px rgba(0, 0, 0, 0.3)' : 'none',
              transition: 'all 0.2s',
              opacity: combat.turn === 'player' ? 1 : 0.5
            }}
            onMouseEnter={(e) => {
              if (combat.turn === 'player') {
                e.currentTarget.style.transform = 'scale(1.05)';
                e.currentTarget.style.boxShadow = '0 6px 12px rgba(220, 20, 60, 0.5)';
              }
            }}
            onMouseLeave={(e) => {
              if (combat.turn === 'player') {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.3)';
              }
            }}
          >
            ⚔️ Atacar
          </button>
          <button
            onClick={onFlee}
            style={{
              padding: '0.75rem 2rem',
              backgroundColor: '#8b7355',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '1rem',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.05)';
              e.currentTarget.style.backgroundColor = '#a0826d';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.backgroundColor = '#8b7355';
            }}
          >
            🏃 Fugir
          </button>
        </div>
      )}
      
      {(combat.result === 'victory' || combat.result === 'defeat') && (
        <div style={{ textAlign: 'center' }}>
          <button
            onClick={() => {
              console.log('Botão Fechar clicado');
              onFlee();
            }}
            style={{
              padding: '0.75rem 2rem',
              backgroundColor: '#8b7355',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '1rem',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#9b8365';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#8b7355';
            }}
          >
            Fechar
          </button>
        </div>
      )}
    </div>
  );
}

// Helper para clarear cor
function lightenColor(hex: string, percent: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, (num >> 16) + percent * 2.55);
  const g = Math.min(255, ((num >> 8) & 0x00FF) + percent * 2.55);
  const b = Math.min(255, (num & 0x0000FF) + percent * 2.55);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

