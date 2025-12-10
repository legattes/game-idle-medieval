// Infrastructure: CompositeGameRepository
// Combina Firestore e LocalStorage com fallback automático

import { IGameRepository } from '../../domain/repositories/IGameRepository';
import { GameState } from '../../domain/entities/GameState';
import { FirestoreGameRepository } from './firestore/FirestoreGameRepository';
import { LocalStorageGameRepository } from './localstorage/LocalStorageGameRepository';

export class CompositeGameRepository implements IGameRepository {
  private firestoreRepo: FirestoreGameRepository;
  private localStorageRepo: LocalStorageGameRepository;

  constructor() {
    this.firestoreRepo = new FirestoreGameRepository();
    this.localStorageRepo = new LocalStorageGameRepository();
  }

  async save(userId: string | null, gameState: GameState): Promise<void> {
    // Sempre salvar no localStorage (backup local)
    await this.localStorageRepo.save(userId, gameState);

    // Tentar salvar no Firestore se autenticado
    if (userId) {
      try {
        await this.firestoreRepo.save(userId, gameState);
      } catch (error) {
        console.warn('Erro ao salvar no Firestore, usando apenas localStorage:', error);
        // Continua sem erro, já salvou no localStorage
      }
    }
  }

  async load(userId: string | null): Promise<GameState | null> {
    // Tentar carregar do Firestore primeiro se autenticado
    if (userId) {
      try {
        const firestoreState = await this.firestoreRepo.load(userId);
        if (firestoreState) {
          return firestoreState;
        }
      } catch (error) {
        console.warn('Erro ao carregar do Firestore, tentando localStorage:', error);
      }
    }

    // Fallback para localStorage
    return this.localStorageRepo.load(userId);
  }

  async delete(userId: string | null): Promise<void> {
    // Deletar de ambos
    await Promise.all([
      this.localStorageRepo.delete(userId).catch(() => {}),
      userId ? this.firestoreRepo.delete(userId).catch(() => {}) : Promise.resolve()
    ]);
  }
}

