// Domain Service: LuckSystem
// Sistema de sorte que será expandido no futuro

export interface LuckFactors {
  baseLuck?: number;
  levelBonus?: number;
  equipmentBonus?: number;
  temporaryBonus?: number;
  // Futuro: mais fatores serão adicionados
}

export class LuckSystem {
  /**
   * Calcula sorte total baseada em fatores
   */
  calculateTotalLuck(factors: LuckFactors): number {
    let total = factors.baseLuck || 0;
    total += factors.levelBonus || 0;
    total += factors.equipmentBonus || 0;
    total += factors.temporaryBonus || 0;
    
    // Garantir que sorte está entre 0 e 100
    return Math.max(0, Math.min(100, total));
  }

  /**
   * Verifica se um evento de sorte ocorre
   * @param luckValue Valor de sorte (0-100)
   * @param threshold Limiar para sucesso (0-100)
   * @returns true se sorte foi suficiente
   */
  checkLuck(luckValue: number, threshold: number): boolean {
    return luckValue >= threshold;
  }

  /**
   * Calcula multiplicador de loot baseado na sorte
   * @param luckValue Valor de sorte (0-100)
   * @returns Multiplicador entre 0.5 e 2.0
   */
  getLootMultiplier(luckValue: number): number {
    // Sorte 0 = 0.5x, Sorte 50 = 1.0x, Sorte 100 = 2.0x
    return 0.5 + (luckValue / 100) * 1.5;
  }

  /**
   * Calcula chance de loot raro baseado na sorte
   * @param luckValue Valor de sorte (0-100)
   * @param baseChance Chance base (0-100)
   * @returns Chance final (0-100)
   */
  calculateRareLootChance(luckValue: number, baseChance: number): number {
    const bonus = (luckValue / 100) * baseChance;
    return Math.min(100, baseChance + bonus);
  }
}

