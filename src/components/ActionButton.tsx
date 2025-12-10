import React from 'react';
import { ActionType } from '../domain/entities/Action';
import { ACTION_DEFINITIONS } from '../utils/actions';
import { ActionTypeIcon } from './Icons';

interface ActionButtonProps {
  type: ActionType;
  onClick: () => void;
  disabled?: boolean;
}

const ACTION_COLORS: Record<ActionType, string> = {
  hunt: '#8b4513',
  fish: '#4169e1',
  train: '#dc143c',
  explore: '#228b22',
  craft: '#9370db'
};

export function ActionButton({ type, onClick, disabled }: ActionButtonProps) {
  const action = ACTION_DEFINITIONS[type];
  const color = ACTION_COLORS[type];
  
  const formatDuration = (ms: number): string => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };
  
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="action-button"
      style={{
        padding: '1.25rem',
        margin: '0.5rem',
        border: `2px solid ${color}`,
        borderRadius: '12px',
        background: disabled 
          ? 'linear-gradient(135deg, #3a3a3a 0%, #2a2a2a 100%)'
          : `linear-gradient(135deg, rgba(${hexToRgb(color)}, 0.2) 0%, #2a2a2a 100%)`,
        color: '#e0d0b0',
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontSize: '1rem',
        fontFamily: 'serif',
        transition: 'all 0.3s',
        minWidth: '220px',
        textAlign: 'left',
        boxShadow: disabled 
          ? 'none'
          : `0 4px 6px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)`,
        opacity: disabled ? 0.5 : 1
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = `0 6px 12px rgba(0, 0, 0, 0.4), 0 0 20px ${color}40`;
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled) {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)';
        }
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem' }}>
        <div style={{
          width: '48px',
          height: '48px',
          borderRadius: '8px',
          backgroundColor: `rgba(${hexToRgb(color)}, 0.2)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: `2px solid ${color}`
        }}>
          <ActionTypeIcon type={type} size={32} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 'bold', fontSize: '1.1rem', color: color, marginBottom: '0.25rem' }}>
            {action.name}
          </div>
          <div style={{ fontSize: '0.75rem', opacity: 0.8, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <span>⏱️</span>
            <span>{formatDuration(action.baseDuration)}</span>
          </div>
        </div>
      </div>
      <div style={{ 
        fontSize: '0.85rem', 
        opacity: 0.9, 
        paddingTop: '0.5rem',
        borderTop: `1px solid rgba(${hexToRgb(color)}, 0.3)`
      }}>
        {action.description}
      </div>
    </button>
  );
}

// Helper para converter hex para RGB
function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return '139, 115, 85';
  return `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`;
}

