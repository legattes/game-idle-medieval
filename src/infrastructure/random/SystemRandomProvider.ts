// Infrastructure: SystemRandomProvider
// Implementação de IRandomProvider usando Math.random()

import { IRandomProvider } from '../../domain/services/CombatEngine';

export class SystemRandomProvider implements IRandomProvider {
  random(): number {
    return Math.random();
  }

  randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  randomChoice<T>(array: T[]): T {
    return array[this.randomInt(0, array.length - 1)];
  }
}

