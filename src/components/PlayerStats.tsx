import React from 'react';
import { Player } from '../domain/entities/Player';
import { ExperienceIcon, ResourceIcon } from './Icons';

interface PlayerStatsProps {
  player: Player;
}

export function PlayerStats({ player }: PlayerStatsProps) {
  const expProgress = (player.experience / player.experienceToNextLevel) * 100;
  
  const resources = [
    { key: 'gold', label: 'Ouro', value: player.resources.gold, color: '#d4af37' },
    { key: 'wood', label: 'Madeira', value: player.resources.wood, color: '#8b4513' },
    { key: 'stone', label: 'Pedra', value: player.resources.stone, color: '#808080' },
    { key: 'food', label: 'Comida', value: player.resources.food, color: '#ff6347' },
    { key: 'fish', label: 'Peixe', value: player.resources.fish, color: '#4169e1' },
    { key: 'pelts', label: 'Peles', value: player.resources.pelts, color: '#8b7355' }
  ];
  
  return (
    <div
      style={{
        padding: '1.5rem',
        marginBottom: '1rem',
        border: '2px solid #8b7355',
        borderRadius: '12px',
        background: 'linear-gradient(135deg, #2a2a2a 0%, #1a1a1a 100%)',
        color: '#e0d0b0',
        fontFamily: 'serif',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
        <div style={{ 
          width: '60px', 
          height: '60px', 
          borderRadius: '50%', 
          background: 'linear-gradient(135deg, #d4af37 0%, #8b7355 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '2rem',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.3)'
        }}>
          ⚔️
        </div>
        <div>
          <h2 style={{ margin: 0, marginBottom: '0.25rem', color: '#d4af37', fontSize: '1.5rem' }}>
            {player.name}
          </h2>
          <div style={{ fontSize: '0.85rem', opacity: 0.8 }}>
            Nível {player.level} • {player.maxConcurrentActions} ação(ões) simultânea(s)
          </div>
        </div>
      </div>
      
      <div style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
          <ExperienceIcon size={20} />
          <span>{player.experience}/{player.experienceToNextLevel} XP</span>
        </div>
        <div
          style={{
            width: '100%',
            height: '24px',
            backgroundColor: '#1a1a1a',
            borderRadius: '12px',
            overflow: 'hidden',
            border: '2px solid #8b7355',
            boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.5)'
          }}
        >
          <div
            style={{
              width: `${expProgress}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #d4af37 0%, #ffd700 100%)',
              transition: 'width 0.3s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              paddingRight: '0.5rem',
              boxShadow: '0 0 10px rgba(212, 175, 55, 0.5)'
            }}
          >
            {expProgress > 15 && (
              <span style={{ fontSize: '0.7rem', color: '#1a1a1a', fontWeight: 'bold' }}>
                {Math.round(expProgress)}%
              </span>
            )}
          </div>
        </div>
      </div>
      
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: '0.75rem',
          marginTop: '1rem',
          paddingTop: '1rem',
          borderTop: '2px solid #8b7355'
        }}
      >
        {resources.map(resource => (
          <div
            key={resource.key}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.5rem',
              backgroundColor: 'rgba(0, 0, 0, 0.3)',
              borderRadius: '8px',
              border: '1px solid rgba(139, 115, 85, 0.3)'
            }}
          >
            <ResourceIcon resource={resource.key} size={24} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.7rem', opacity: 0.8 }}>{resource.label}</div>
              <div style={{ fontWeight: 'bold', color: resource.color, fontSize: '1.1rem' }}>
                {resource.value}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

