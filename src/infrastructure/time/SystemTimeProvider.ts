// Infrastructure: SystemTimeProvider
// Implementação de ITimeProvider usando Date.now()

import { ITimeProvider } from '../../domain/services/GameEngine';

export class SystemTimeProvider implements ITimeProvider {
  now(): number {
    return Date.now();
  }
}

