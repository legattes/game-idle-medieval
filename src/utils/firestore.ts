// Utilitários para salvar e carregar dados do Firestore

import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../config/firebase';
import { GameState } from '../types';

const COLLECTION_NAME = 'gameStates';

export async function saveGameState(userId: string, gameState: GameState): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    // Firebase não configurado, não fazer nada (será salvo no localStorage)
    return;
  }
  try {
    const gameStateRef = doc(db, COLLECTION_NAME, userId);
    await setDoc(gameStateRef, {
      ...gameState,
      lastSaveTime: Date.now(),
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    console.error('Erro ao salvar estado do jogo:', error);
    throw error;
  }
}

export async function loadGameState(userId: string): Promise<GameState | null> {
  if (!isFirebaseConfigured || !db) {
    // Firebase não configurado, retornar null (será carregado do localStorage)
    return null;
  }
  try {
    const gameStateRef = doc(db, COLLECTION_NAME, userId);
    const docSnap = await getDoc(gameStateRef);
    
    if (docSnap.exists()) {
      const data = docSnap.data();
      // Remover campos do Firestore que não fazem parte do GameState
      const { updatedAt, ...gameState } = data;
      return gameState as GameState;
    }
    
    return null;
  } catch (error) {
    console.error('Erro ao carregar estado do jogo:', error);
    return null;
  }
}

export async function updateGameState(userId: string, updates: Partial<GameState>): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    // Firebase não configurado, não fazer nada
    return;
  }
  try {
    const gameStateRef = doc(db, COLLECTION_NAME, userId);
    await updateDoc(gameStateRef, {
      ...updates,
      lastSaveTime: Date.now(),
      updatedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Erro ao atualizar estado do jogo:', error);
    throw error;
  }
}

