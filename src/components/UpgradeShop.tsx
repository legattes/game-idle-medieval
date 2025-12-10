import React, { useState } from 'react';
import { Upgrade, UpgradeCategory } from '../domain/entities/Upgrade';
import { getUpgradeCost, canAffordUpgrade, canUpgrade, getUpgradeCategoryName, getUpgradeCategoryColor } from '../utils/upgrades';
import { GoldIcon } from './Icons';

interface UpgradeShopProps {
  upgrades: readonly Upgrade[];
  currentGold: number;
  onPurchase: (upgradeId: string) => void;
}

export function UpgradeShop({ upgrades, currentGold, onPurchase }: UpgradeShopProps) {
  const [selectedCategory, setSelectedCategory] = useState<UpgradeCategory | 'all'>('all');
  
  const categories: (UpgradeCategory | 'all')[] = ['all', 'combat', 'survival', 'efficiency', 'resources'];
  
  const filteredUpgrades = selectedCategory === 'all'
    ? upgrades
    : upgrades.filter(u => u.category === selectedCategory);
  
  const getEffectDescription = (upgrade: Upgrade): string => {
    const effect = upgrade.effect;
    const level = upgrade.level;
    const parts: string[] = [];
    
    if (effect.attribute && effect.attributeBonus) {
      const attrNames: Record<string, string> = {
        strength: 'Força',
        agility: 'Agilidade',
        endurance: 'Resistência',
        intelligence: 'Inteligência'
      };
      parts.push(`+${effect.attributeBonus * level} ${attrNames[effect.attribute]}`);
    }
    
    if (effect.maxHealthBonus) {
      parts.push(`+${effect.maxHealthBonus * level} Vida Máxima`);
    }
    
    if (effect.actionDurationReduction) {
      parts.push(`-${effect.actionDurationReduction * level}% Tempo de Ações`);
    }
    
    if (effect.resourceBonus) {
      const resourceNames: Record<string, string> = {
        gold: 'Ouro',
        wood: 'Madeira',
        stone: 'Pedra',
        food: 'Comida',
        fish: 'Peixe',
        pelts: 'Peles'
      };
      Object.entries(effect.resourceBonus).forEach(([key, value]) => {
        if (value) {
          parts.push(`+${value * level}% ${resourceNames[key] || key}`);
        }
      });
    }
    
    return parts.length > 0 ? parts.join(', ') : 'Sem efeito';
  };
  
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
        🛒 Loja de Upgrades
      </h3>
      
      {/* Filtros de Categoria */}
      <div style={{ 
        display: 'flex', 
        flexWrap: 'wrap', 
        gap: '0.5rem', 
        marginBottom: '1.5rem',
        justifyContent: 'center'
      }}>
        {categories.map(category => {
          const isSelected = selectedCategory === category;
          const color = category === 'all' ? '#8b7355' : getUpgradeCategoryColor(category);
          const label = category === 'all' ? 'Todos' : getUpgradeCategoryName(category);
          
          return (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: isSelected ? color : 'rgba(0, 0, 0, 0.3)',
                color: isSelected ? '#fff' : '#e0d0b0',
                border: `2px solid ${color}`,
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '0.85rem',
                fontWeight: isSelected ? 'bold' : 'normal',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                if (!isSelected) {
                  e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isSelected) {
                  e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.3)';
                }
              }}
            >
              {label}
            </button>
          );
        })}
      </div>
      
      {/* Lista de Upgrades */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {filteredUpgrades.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', opacity: 0.7 }}>
            Nenhum upgrade disponível nesta categoria.
          </div>
        ) : (
          filteredUpgrades.map(upgrade => {
            const cost = upgrade.getNextLevelCost();
            const affordable = currentGold >= cost;
            const upgradable = upgrade.level < upgrade.maxLevel;
            const categoryColor = getUpgradeCategoryColor(upgrade.category);
            
            return (
              <div
                key={upgrade.id}
                style={{
                  padding: '1rem',
                  border: `2px solid ${categoryColor}`,
                  borderRadius: '10px',
                  background: `linear-gradient(135deg, rgba(${hexToRgb(categoryColor)}, 0.15) 0%, #2a2a2a 100%)`,
                  opacity: upgradable ? 1 : 0.6
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                  <div style={{ 
                    fontSize: '2rem',
                    width: '50px',
                    height: '50px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: `rgba(${hexToRgb(categoryColor)}, 0.2)`,
                    borderRadius: '8px',
                    border: `2px solid ${categoryColor}`
                  }}>
                    {upgrade.icon}
                  </div>
                  
                  <div style={{ flex: 1 }}>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      marginBottom: '0.5rem'
                    }}>
                      <div>
                        <div style={{ 
                          fontWeight: 'bold', 
                          fontSize: '1.1rem', 
                          color: categoryColor,
                          marginBottom: '0.25rem'
                        }}>
                          {upgrade.name}
                        </div>
                        <div style={{ fontSize: '0.85rem', opacity: 0.9 }}>
                          {upgrade.description}
                        </div>
                      </div>
                    </div>
                    
                    <div style={{ 
                      fontSize: '0.8rem', 
                      marginBottom: '0.75rem',
                      padding: '0.5rem',
                      backgroundColor: 'rgba(0, 0, 0, 0.3)',
                      borderRadius: '6px'
                    }}>
                      <strong>Efeito atual:</strong> {getEffectDescription(upgrade)}
                    </div>
                    
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      gap: '1rem'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <GoldIcon size={20} />
                        <span style={{ fontWeight: 'bold', color: affordable ? '#d4af37' : '#888' }}>
                          {cost}
                        </span>
                        <span style={{ fontSize: '0.8rem', opacity: 0.7 }}>
                          (Nível {upgrade.level}/{upgrade.maxLevel})
                        </span>
                      </div>
                      
                      <button
                        onClick={() => onPurchase(upgrade.id)}
                        disabled={!affordable || !upgradable}
                        style={{
                          padding: '0.5rem 1rem',
                          backgroundColor: affordable && upgradable ? categoryColor : '#3a3a3a',
                          color: affordable && upgradable ? '#1a1a1a' : '#888',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: affordable && upgradable ? 'pointer' : 'not-allowed',
                          fontWeight: 'bold',
                          fontSize: '0.9rem',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                          if (affordable && upgradable) {
                            e.currentTarget.style.transform = 'scale(1.05)';
                            e.currentTarget.style.boxShadow = `0 0 15px ${categoryColor}80`;
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (affordable && upgradable) {
                            e.currentTarget.style.transform = 'scale(1)';
                            e.currentTarget.style.boxShadow = 'none';
                          }
                        }}
                      >
                        {upgradable ? 'Comprar' : 'Máximo'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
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

