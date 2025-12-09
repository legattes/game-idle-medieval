// Componentes de ícones SVG para o jogo

import React from 'react';

interface IconProps {
  size?: number;
  color?: string;
}

export function GoldIcon({ size = 24, color = '#d4af37' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" fill={color} opacity="0.3"/>
      <circle cx="12" cy="12" r="8" fill={color} opacity="0.5"/>
      <circle cx="12" cy="12" r="6" fill={color}/>
      <text x="12" y="16" textAnchor="middle" fontSize="10" fill="#1a1a1a" fontWeight="bold">$</text>
    </svg>
  );
}

export function WoodIcon({ size = 24, color = '#8b4513' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <rect x="8" y="4" width="8" height="16" fill={color}/>
      <rect x="9" y="5" width="6" height="14" fill="#654321"/>
      <circle cx="12" cy="8" r="2" fill="#a0522d"/>
      <circle cx="12" cy="16" r="2" fill="#a0522d"/>
    </svg>
  );
}

export function StoneIcon({ size = 24, color = '#808080' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M6 8 L10 4 L18 8 L14 20 L6 20 Z" fill={color}/>
      <path d="M6 8 L10 4 L18 8 L14 20 L6 20 Z" fill="#606060" opacity="0.5"/>
      <line x1="10" y1="4" x2="14" y2="20" stroke="#404040" strokeWidth="1"/>
      <line x1="6" y1="8" x2="18" y2="8" stroke="#404040" strokeWidth="1"/>
    </svg>
  );
}

export function FoodIcon({ size = 24, color = '#ff6347' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="8" fill={color}/>
      <circle cx="9" cy="10" r="2" fill="#fff" opacity="0.8"/>
      <circle cx="15" cy="10" r="2" fill="#fff" opacity="0.8"/>
      <path d="M9 16 Q12 18 15 16" stroke="#fff" strokeWidth="2" fill="none"/>
    </svg>
  );
}

export function FishIcon({ size = 24, color = '#4169e1' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <ellipse cx="12" cy="12" rx="8" ry="5" fill={color}/>
      <circle cx="10" cy="11" r="1.5" fill="#fff"/>
      <path d="M4 12 L8 10 L8 14 Z" fill={color} opacity="0.7"/>
      <path d="M20 12 L16 10 L16 14 Z" fill={color} opacity="0.7"/>
    </svg>
  );
}

export function PeltIcon({ size = 24, color = '#8b7355' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <ellipse cx="12" cy="12" rx="10" ry="7" fill={color}/>
      <ellipse cx="12" cy="12" rx="8" ry="5" fill="#a0826d"/>
      <circle cx="10" cy="10" r="1" fill="#654321"/>
      <circle cx="14" cy="10" r="1" fill="#654321"/>
      <circle cx="12" cy="14" r="1" fill="#654321"/>
    </svg>
  );
}

export function ExperienceIcon({ size = 24, color = '#9370db' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <polygon points="12,2 15,9 22,10 17,15 18,22 12,18 6,22 7,15 2,10 9,9" fill={color}/>
      <polygon points="12,5 14,9 18,9.5 15,12.5 15.5,17 12,15 8.5,17 9,12.5 6,9.5 10,9" fill="#fff" opacity="0.8"/>
    </svg>
  );
}

// Ícones de ações
export function HuntIcon({ size = 32, color = '#8b4513' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <path d="M16 4 L20 12 L28 14 L22 20 L24 28 L16 24 L8 28 L10 20 L4 14 L12 12 Z" fill={color} opacity="0.3"/>
      <path d="M16 6 L19 12 L26 13.5 L21 18.5 L22.5 25 L16 21.5 L9.5 25 L11 18.5 L6 13.5 L13 12 Z" fill={color}/>
      <circle cx="16" cy="16" r="4" fill="#654321"/>
      <line x1="12" y1="12" x2="20" y2="20" stroke="#fff" strokeWidth="2"/>
      <line x1="20" y1="12" x2="12" y2="20" stroke="#fff" strokeWidth="2"/>
    </svg>
  );
}

export function FishIconAction({ size = 32, color = '#4169e1' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <ellipse cx="16" cy="16" rx="12" ry="7" fill={color} opacity="0.3"/>
      <ellipse cx="16" cy="16" rx="10" ry="6" fill={color}/>
      <circle cx="14" cy="14" r="2" fill="#fff"/>
      <path d="M6 16 L10 14 L10 18 Z" fill={color} opacity="0.7"/>
      <path d="M26 16 L22 14 L22 18 Z" fill={color} opacity="0.7"/>
      <line x1="8" y1="12" x2="8" y2="20" stroke="#fff" strokeWidth="1.5"/>
      <circle cx="8" cy="12" r="1.5" fill="#fff"/>
    </svg>
  );
}

export function TrainIcon({ size = 32, color = '#dc143c' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <rect x="12" y="6" width="8" height="20" rx="2" fill={color} opacity="0.3"/>
      <rect x="13" y="7" width="6" height="18" rx="1" fill={color}/>
      <line x1="16" y1="8" x2="16" y2="25" stroke="#fff" strokeWidth="2"/>
      <line x1="13" y1="12" x2="19" y2="12" stroke="#fff" strokeWidth="1.5"/>
      <line x1="13" y1="16" x2="19" y2="16" stroke="#fff" strokeWidth="1.5"/>
      <line x1="13" y1="20" x2="19" y2="20" stroke="#fff" strokeWidth="1.5"/>
      <circle cx="16" cy="4" r="2" fill={color}/>
    </svg>
  );
}

export function ExploreIcon({ size = 32, color = '#228b22' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <circle cx="16" cy="16" r="10" fill={color} opacity="0.2"/>
      <circle cx="16" cy="16" r="8" fill={color} opacity="0.4"/>
      <circle cx="16" cy="16" r="6" fill={color}/>
      <path d="M16 10 L18 16 L16 22 L14 16 Z" fill="#fff" opacity="0.8"/>
      <circle cx="16" cy="16" r="2" fill="#fff"/>
    </svg>
  );
}

// Componente helper para renderizar ícone de recurso
export function ResourceIcon({ resource, size = 20 }: { resource: string; size?: number }) {
  const icons: Record<string, React.ReactElement> = {
    gold: <GoldIcon size={size} />,
    wood: <WoodIcon size={size} />,
    stone: <StoneIcon size={size} />,
    food: <FoodIcon size={size} />,
    fish: <FishIcon size={size} />,
    pelts: <PeltIcon size={size} />
  };
  
  return icons[resource] || <div style={{ width: size, height: size }} />;
}

// Componente helper para renderizar ícone de ação
export function ActionTypeIcon({ type, size = 32 }: { type: string; size?: number }) {
  const icons: Record<string, React.ReactElement> = {
    hunt: <HuntIcon size={size} />,
    fish: <FishIconAction size={size} />,
    train: <TrainIcon size={size} />,
    explore: <ExploreIcon size={size} />
  };
  
  return icons[type] || <div style={{ width: size, height: size }} />;
}

