// Infrastructure: LocalStorageGameRepository
// Implementação do repositório usando localStorage

import { IGameRepository } from '../../../domain/repositories/IGameRepository';
import { GameState } from '../../../domain/entities/GameState';
import { GameStateSerializer } from '../../serialization/GameStateSerializer';

const STORAGE_KEY = 'idle_medieval_game_state';

export class LocalStorageGameRepository implements IGameRepository {
  private serializer = new GameStateSerializer();

  async save(userId: string | null, gameState: GameState): Promise<void> {
    try {
      const data = this.serializer.serialize(gameState);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Erro ao salvar no localStorage:', error);
      throw error;
    }
  }

  async load(userId: string | null): Promise<GameState | null> {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        return null;
      }

      const data = JSON.parse(saved);
      return this.serializer.deserialize(data);
    } catch (error) {
      console.error('Erro ao carregar do localStorage:', error);
      return null;
    }
  }

  async delete(userId: string | null): Promise<void> {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Erro ao deletar do localStorage:', error);
      throw error;
    }
  }
}

