import React from 'react';
import { Player } from '../domain/entities/Player';

interface AttributesDisplayProps {
  player: Player;
}

export function AttributesDisplay({ player }: AttributesDisplayProps) {
  const attributes = [
    { key: 'strength', label: 'Força', icon: '💪', color: '#dc143c' },
    { key: 'agility', label: 'Agilidade', icon: '🏃', color: '#4169e1' },
    { key: 'endurance', label: 'Resistência', icon: '🛡️', color: '#228b22' },
    { key: 'intelligence', label: 'Inteligência', icon: '🧠', color: '#9370db' }
  ];
  
  const healthPercent = (player.health / player.maxHealth) * 100;
  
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
      <h3 style={{ 
        marginTop: 0, 
        marginBottom: '1rem', 
        color: '#d4af37',
        fontSize: '1.3rem',
        textAlign: 'center'
      }}>
        ⚔️ Atributos e Vida
      </h3>
      
      {/* Barra de Vida */}
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '0.5rem',
          fontSize: '0.9rem'
        }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>❤️</span>
            <span>Vida</span>
          </span>
          <span style={{ fontWeight: 'bold', color: '#ff6347' }}>
            {Math.round(player.health)} / {player.maxHealth}
          </span>
        </div>
        <div
          style={{
            width: '100%',
            height: '28px',
            backgroundColor: '#1a1a1a',
            borderRadius: '14px',
            overflow: 'hidden',
            border: '2px solid #8b7355',
            boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.5)'
          }}
        >
          <div
            style={{
              width: `${healthPercent}%`,
              height: '100%',
              background: healthPercent > 50 
                ? 'linear-gradient(90deg, #ff6347 0%, #ff8c69 100%)'
                : healthPercent > 25
                ? 'linear-gradient(90deg, #ff8c00 0%, #ff6347 100%)'
                : 'linear-gradient(90deg, #dc143c 0%, #ff6347 100%)',
              transition: 'width 0.3s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              paddingRight: '0.5rem',
              boxShadow: '0 0 10px rgba(255, 99, 71, 0.5)'
            }}
          >
            {healthPercent > 15 && (
              <span style={{ fontSize: '0.75rem', color: '#fff', fontWeight: 'bold' }}>
                {Math.round(healthPercent)}%
              </span>
            )}
          </div>
        </div>
      </div>
      
      {/* Atributos */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: '0.75rem'
        }}
      >
        {attributes.map(attr => {
          const value = player.attributes[attr.key as keyof typeof player.attributes];
          return (
            <div
              key={attr.key}
              style={{
                padding: '0.75rem',
                backgroundColor: 'rgba(0, 0, 0, 0.3)',
                borderRadius: '8px',
                border: `1px solid ${attr.color}`,
                textAlign: 'center'
              }}
            >
              <div style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>
                {attr.icon}
              </div>
              <div style={{ fontSize: '0.7rem', opacity: 0.8, marginBottom: '0.25rem' }}>
                {attr.label}
              </div>
              <div style={{ 
                fontWeight: 'bold', 
                fontSize: '1.2rem', 
                color: attr.color 
              }}>
                {value}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

