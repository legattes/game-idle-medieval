import React from 'react';

interface GameOverScreenProps {
  cause: 'defeat' | 'death';
  creatureName?: string;
  onRestart: () => void;
  onRespawn?: () => void;
}

export function GameOverScreen({ cause, creatureName, onRestart, onRespawn }: GameOverScreenProps) {
  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.95)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2000,
        padding: '1rem'
      }}
    >
      <div
        style={{
          backgroundColor: '#1a1a1a',
          border: '4px solid #dc143c',
          borderRadius: '16px',
          padding: '3rem',
          maxWidth: '600px',
          width: '100%',
          textAlign: 'center',
          color: '#e0d0b0',
          fontFamily: 'serif',
          boxShadow: '0 8px 32px rgba(220, 20, 60, 0.5)'
        }}
      >
        <div style={{ fontSize: '6rem', marginBottom: '1rem' }}>💀</div>
        
        <h1
          style={{
            margin: 0,
            marginBottom: '1rem',
            color: '#dc143c',
            fontSize: '2.5rem',
            textShadow: '2px 2px 4px rgba(0, 0, 0, 0.8)'
          }}
        >
          GAME OVER
        </h1>

        {cause === 'defeat' && creatureName && (
          <div
            style={{
              fontSize: '1.2rem',
              marginBottom: '2rem',
              padding: '1rem',
              backgroundColor: 'rgba(220, 20, 60, 0.2)',
              borderRadius: '8px',
              border: '2px solid #dc143c'
            }}
          >
            Você foi derrotado por <strong style={{ color: '#dc143c' }}>{creatureName}</strong>!
          </div>
        )}

        {cause === 'death' && (
          <div
            style={{
              fontSize: '1.2rem',
              marginBottom: '2rem',
              padding: '1rem',
              backgroundColor: 'rgba(220, 20, 60, 0.2)',
              borderRadius: '8px',
              border: '2px solid #dc143c'
            }}
          >
            Sua vida chegou a zero!
          </div>
        )}

        <div
          style={{
            fontSize: '1rem',
            marginBottom: '2rem',
            opacity: 0.8,
            lineHeight: '1.6'
          }}
        >
          {cause === 'defeat'
            ? 'Você perdeu o combate, mas sua jornada não precisa acabar aqui. Descanse e recupere-se para tentar novamente!'
            : 'Sua aventura chegou ao fim. Mas toda jornada tem um recomeço...'}
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem'
          }}
        >
          {onRespawn && (
            <button
              onClick={onRespawn}
              style={{
                padding: '1rem 2rem',
                backgroundColor: '#228b22',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '1.1rem',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.05)';
                e.currentTarget.style.boxShadow = '0 0 20px rgba(34, 139, 34, 0.5)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              ✨ Ressuscitar (Manter Progresso)
            </button>
          )}

          <button
            onClick={onRestart}
            style={{
              padding: '1rem 2rem',
              backgroundColor: '#8b7355',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '1.1rem',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.05)';
              e.currentTarget.style.boxShadow = '0 0 20px rgba(139, 115, 85, 0.5)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            🔄 Reiniciar Jogo
          </button>
        </div>
      </div>
    </div>
  );
}

