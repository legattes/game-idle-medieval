// Infrastructure: FirestoreGameRepository
// Implementação do repositório usando Firestore

import { IGameRepository } from '../../../domain/repositories/IGameRepository';
import { GameState } from '../../../domain/entities/GameState';
import { doc, setDoc, getDoc, deleteDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../../../config/firebase';
import { GameStateSerializer } from '../../serialization/GameStateSerializer';

const COLLECTION_NAME = 'gameStates';

export class FirestoreGameRepository implements IGameRepository {
  private serializer = new GameStateSerializer();

  async save(userId: string | null, gameState: GameState): Promise<void> {
    if (!isFirebaseConfigured || !db) {
      throw new Error('Firebase não está configurado');
    }

    if (!userId) {
      throw new Error('userId é obrigatório para salvar no Firestore');
    }

    try {
      const gameStateRef = doc(db, COLLECTION_NAME, userId);
      const data = this.serializer.serialize(gameState);
      
      await setDoc(gameStateRef, {
        ...data,
        lastSaveTime: Date.now(),
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (error) {
      console.error('Erro ao salvar no Firestore:', error);
      throw error;
    }
  }

  async load(userId: string | null): Promise<GameState | null> {
    if (!isFirebaseConfigured || !db) {
      return null; // Retorna null se Firebase não configurado
    }

    if (!userId) {
      return null; // Retorna null se não autenticado
    }

    try {
      const gameStateRef = doc(db, COLLECTION_NAME, userId);
      const docSnap = await getDoc(gameStateRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        // Remover campos do Firestore que não fazem parte do GameState
        const { updatedAt, lastSaveTime, ...gameStateData } = data;
        return this.serializer.deserialize(gameStateData);
      }
      
      return null;
    } catch (error) {
      console.error('Erro ao carregar do Firestore:', error);
      return null;
    }
  }

  async delete(userId: string | null): Promise<void> {
    if (!isFirebaseConfigured || !db) {
      throw new Error('Firebase não está configurado');
    }

    if (!userId) {
      throw new Error('userId é obrigatório para deletar do Firestore');
    }

    try {
      const gameStateRef = doc(db, COLLECTION_NAME, userId);
      await deleteDoc(gameStateRef);
    } catch (error) {
      console.error('Erro ao deletar do Firestore:', error);
      throw error;
    }
  }
}

