import { Action } from '../domain/entities/Action';
import { getActionProgress, getTimeRemaining } from '../utils/actions';
import { ActionTypeIcon, ExperienceIcon, ResourceIcon } from './Icons';

interface ActionProgressProps {
  action: Action;
  onCollect: () => void;
}

const ACTION_COLORS: Record<string, string> = {
  hunt: '#8b4513',
  fish: '#4169e1',
  train: '#dc143c',
  explore: '#228b22',
  craft: '#9370db'
};

export function ActionProgress({ action, onCollect }: ActionProgressProps) {
  const progress = getActionProgress(action);
  const timeRemaining = getTimeRemaining(action);
  const color = ACTION_COLORS[action.type] || '#8b7355';
  
  const formatTime = (ms: number): string => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };
  
  return (
    <div
      style={{
        padding: '1.25rem',
        margin: '0.5rem',
        border: `2px solid ${color}`,
        borderRadius: '12px',
        background: `linear-gradient(135deg, rgba(${hexToRgb(color)}, 0.15) 0%, #2a2a2a 100%)`,
        color: '#e0d0b0',
        fontFamily: 'serif',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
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
          <ActionTypeIcon type={action.type} size={32} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 'bold', fontSize: '1.1rem', color: color, marginBottom: '0.25rem' }}>
            {action.name}
          </div>
          <div style={{ fontSize: '0.85rem', opacity: 0.8 }}>
            {action.description}
          </div>
        </div>
      </div>
      
      {action.status === 'in_progress' && (
        <>
          <div style={{ marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
              <span>Progresso</span>
              <span style={{ fontWeight: 'bold', color: color }}>{Math.round(progress)}%</span>
            </div>
            <div
              style={{
                width: '100%',
                height: '28px',
                backgroundColor: '#1a1a1a',
                borderRadius: '14px',
                overflow: 'hidden',
                border: `2px solid ${color}`,
                boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.5)'
              }}
            >
              <div
                style={{
                  width: `${progress}%`,
                  height: '100%',
                  background: `linear-gradient(90deg, ${color} 0%, ${lightenColor(color, 20)} 100%)`,
                  transition: 'width 0.3s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  paddingRight: '0.5rem',
                  boxShadow: `0 0 10px ${color}80`
                }}
              >
                {progress > 15 && (
                  <span style={{ fontSize: '0.75rem', color: '#fff', fontWeight: 'bold' }}>
                    {Math.round(progress)}%
                  </span>
                )}
              </div>
            </div>
          </div>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem',
            fontSize: '0.85rem', 
            opacity: 0.9,
            padding: '0.5rem',
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            borderRadius: '6px'
          }}>
            <span>⏱️</span>
            <span>Tempo restante: <strong>{formatTime(timeRemaining)}</strong></span>
          </div>
        </>
      )}
      
      {action.status === 'completed' && (
        <>
          <div style={{ 
            marginBottom: '1rem', 
            padding: '0.75rem',
            backgroundColor: 'rgba(144, 238, 144, 0.2)',
            borderRadius: '8px',
            border: '2px solid #90ee90',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <span style={{ fontSize: '1.5rem' }}>✓</span>
            <span style={{ color: '#90ee90', fontWeight: 'bold', fontSize: '1rem' }}>Concluído!</span>
          </div>
          
          <div style={{ 
            marginBottom: '1rem',
            padding: '0.75rem',
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            borderRadius: '8px'
          }}>
            <div style={{ fontSize: '0.85rem', marginBottom: '0.5rem', opacity: 0.9 }}>Recompensas:</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              {action.rewards.experience && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <ExperienceIcon size={18} />
                  <span style={{ fontWeight: 'bold', color: '#9370db' }}>+{action.rewards.experience} XP</span>
                </div>
              )}
              {action.rewards.resources && Object.entries(action.rewards.resources).map(([key, value]) => {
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
          
          <button
            onClick={onCollect}
            style={{
              width: '100%',
              padding: '0.75rem 1rem',
              background: `linear-gradient(135deg, ${color} 0%, ${lightenColor(color, 10)} 100%)`,
              color: '#1a1a1a',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '1rem',
              boxShadow: `0 4px 6px rgba(0, 0, 0, 0.3), 0 0 15px ${color}60`,
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = `0 6px 12px rgba(0, 0, 0, 0.4), 0 0 20px ${color}80`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = `0 4px 6px rgba(0, 0, 0, 0.3), 0 0 15px ${color}60`;
            }}
          >
            💰 Coletar Recompensas
          </button>
        </>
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

