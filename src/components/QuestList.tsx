import React from 'react';
import { Quest } from '../domain/entities/Quest';
import { ExperienceIcon, ResourceIcon } from './Icons';
import { getQuestProgressPercent, getObjectiveKey } from '../utils/quests';

interface QuestListProps {
  quests: readonly Quest[];
}

const QUEST_TYPE_ICONS: Record<string, string> = {
  hunt: '🎯',
  collect: '📦',
  explore: '🗺️',
  train: '⚔️',
  story: '📜'
};

const QUEST_TYPE_COLORS: Record<string, string> = {
  hunt: '#8b4513',
  collect: '#9370db',
  explore: '#228b22',
  train: '#dc143c',
  story: '#d4af37',
  survival: '#ff6347',
  resource: '#d4af37',
  fish: '#4169e1'
};

export function QuestList({ quests }: QuestListProps) {
  return (
    <div style={{ marginTop: '1rem' }}>
      <h3 style={{ 
        color: '#d4af37', 
        fontFamily: 'serif', 
        marginBottom: '1rem',
        fontSize: '1.5rem',
        textAlign: 'center',
        textShadow: '1px 1px 2px rgba(0, 0, 0, 0.5)'
      }}>
        📜 Missões Disponíveis
      </h3>
      {quests.length === 0 ? (
        <div style={{ 
          color: '#888', 
          fontStyle: 'italic',
          textAlign: 'center',
          padding: '2rem',
          backgroundColor: 'rgba(42, 42, 42, 0.5)',
          borderRadius: '8px'
        }}>
          Nenhuma missão disponível no momento.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {quests.map(quest => {
            const color = QUEST_TYPE_COLORS[quest.type] || '#8b7355';
            return (
              <div
                key={quest.id}
                style={{
                  padding: '1.25rem',
                  border: `2px solid ${color}`,
                  borderRadius: '12px',
                  background: `linear-gradient(135deg, rgba(${hexToRgb(color)}, 0.15) 0%, #2a2a2a 100%)`,
                  color: '#e0d0b0',
                  fontFamily: 'serif',
                  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                  transition: 'transform 0.2s',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateX(4px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateX(0)';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                  <span style={{ fontSize: '1.5rem' }}>{QUEST_TYPE_ICONS[quest.type] || '📋'}</span>
                  <div style={{ fontWeight: 'bold', fontSize: '1.1rem', color: color, flex: 1 }}>
                    {quest.title}
                  </div>
                </div>
                
                <div style={{ 
                  fontSize: '0.9rem', 
                  marginBottom: '0.75rem', 
                  opacity: 0.9,
                  lineHeight: '1.5',
                  fontStyle: 'italic'
                }}>
                  {quest.description}
                </div>
                
                {/* Barra de progresso geral da missão */}
                {quest.objectives && quest.objectives.length > 0 && (
                  <div style={{ marginBottom: '0.75rem' }}>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      marginBottom: '0.5rem',
                      fontSize: '0.85rem'
                    }}>
                      <span>Progresso Geral</span>
                      <span style={{ fontWeight: 'bold', color: color }}>
                        {Math.round(getQuestProgressPercent(quest))}%
                      </span>
                    </div>
                    <div
                      style={{
                        width: '100%',
                        height: '20px',
                        backgroundColor: '#1a1a1a',
                        borderRadius: '10px',
                        overflow: 'hidden',
                        border: `2px solid ${color}`,
                        boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.5)'
                      }}
                    >
                      <div
                        style={{
                          width: `${getQuestProgressPercent(quest)}%`,
                          height: '100%',
                          background: `linear-gradient(90deg, ${color} 0%, ${lightenColor(color, 20)} 100%)`,
                          transition: 'width 0.3s',
                          boxShadow: `0 0 10px ${color}80`
                        }}
                      />
                    </div>
                  </div>
                )}
                
                {/* Objetivos da missão */}
                {quest.objectives && quest.objectives.length > 0 && (
                  <div style={{ 
                    marginBottom: '0.75rem',
                    padding: '0.75rem',
                    backgroundColor: 'rgba(0, 0, 0, 0.3)',
                    borderRadius: '8px'
                  }}>
                    <div style={{ fontSize: '0.8rem', marginBottom: '0.5rem', opacity: 0.9 }}>
                      <strong>Objetivos:</strong>
                    </div>
                    {quest.objectives.map((objective, index) => {
                      const key = getObjectiveKey(objective, index);
                      const current = quest.progress[key] || 0;
                      const target = objective.target;
                      const progressPercent = Math.min((current / target) * 100, 100);
                      const isCompleted = current >= target;
                      
                      return (
                        <div key={index} style={{ marginBottom: '0.5rem' }}>
                          <div style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between',
                            fontSize: '0.75rem',
                            marginBottom: '0.25rem',
                            opacity: isCompleted ? 0.7 : 1
                          }}>
                            <span style={{ 
                              textDecoration: isCompleted ? 'line-through' : 'none',
                              color: isCompleted ? '#90ee90' : '#e0d0b0'
                            }}>
                              {isCompleted && '✓ '}
                              {objective.description}
                            </span>
                            <span style={{ fontWeight: 'bold', color: isCompleted ? '#90ee90' : color }}>
                              {current} / {target}
                            </span>
                          </div>
                          <div
                            style={{
                              width: '100%',
                              height: '12px',
                              backgroundColor: '#1a1a1a',
                              borderRadius: '6px',
                              overflow: 'hidden',
                              border: '1px solid rgba(139, 115, 85, 0.5)'
                            }}
                          >
                            <div
                              style={{
                                width: `${progressPercent}%`,
                                height: '100%',
                                backgroundColor: isCompleted ? '#90ee90' : color,
                                transition: 'width 0.3s',
                                opacity: isCompleted ? 0.7 : 1
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
                
                {/* Status da missão */}
                {quest.isCompleted() && (
                  <div style={{ 
                    marginBottom: '0.75rem',
                    padding: '0.5rem',
                    backgroundColor: 'rgba(144, 238, 144, 0.2)',
                    borderRadius: '6px',
                    border: '2px solid #90ee90',
                    textAlign: 'center',
                    color: '#90ee90',
                    fontWeight: 'bold'
                  }}>
                    ✓ Missão Completada!
                  </div>
                )}
                
                {quest.requirements && (
                  <div style={{ 
                    fontSize: '0.8rem', 
                    marginBottom: '0.75rem', 
                    padding: '0.5rem',
                    backgroundColor: 'rgba(0, 0, 0, 0.3)',
                    borderRadius: '6px',
                    opacity: 0.8
                  }}>
                    <strong>Requisitos:</strong> {quest.requirements.level ? `Nível ${quest.requirements.level}` : 'Nenhum'}
                  </div>
                )}
                
                <div style={{ 
                  padding: '0.75rem',
                  backgroundColor: 'rgba(0, 0, 0, 0.3)',
                  borderRadius: '8px',
                  border: `1px solid ${color}`
                }}>
                  <div style={{ fontSize: '0.8rem', marginBottom: '0.5rem', opacity: 0.9 }}>Recompensas:</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <ExperienceIcon size={18} />
                      <span style={{ fontWeight: 'bold', color: '#9370db' }}>+{quest.rewards.experience} XP</span>
                    </div>
                    {quest.rewards.resources && Object.entries(quest.rewards.resources).map(([key, value]) => {
                      if (!value) return null;
                      const resourceNames: Record<string, string> = {
                        gold: 'Ouro',
                        wood: 'Madeira',
                        stone: 'Pedra',
                        food: 'Comida',
                        fish: 'Peixe',
                        pelts: 'Peles'
                      };
                      return (
                        <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <ResourceIcon resource={key} size={18} />
                          <span style={{ fontWeight: 'bold' }}>+{value} {resourceNames[key] || key}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Helper para converter hex para RGB
function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return '139, 115, 85';
  return `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`;
}

// Helper para clarear cor
function lightenColor(hex: string, percent: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, (num >> 16) + percent * 2.55);
  const g = Math.min(255, ((num >> 8) & 0x00FF) + percent * 2.55);
  const b = Math.min(255, (num & 0x0000FF) + percent * 2.55);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

