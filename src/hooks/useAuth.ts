// Hook para gerenciar autenticação

import { useState, useEffect } from 'react';
import { 
  User,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '../config/firebase';

export interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
}

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    loading: true,
    error: null
  });

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      // Firebase não configurado, definir como não autenticado
      setAuthState({
        user: null,
        loading: false,
        error: null
      });
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthState({
        user,
        loading: false,
        error: null
      });
    });

    return () => unsubscribe();
  }, []);

  const signInWithEmail = async (email: string, password: string) => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Firebase não está configurado. Configure o Firebase para usar autenticação.');
    }
    try {
      setAuthState(prev => ({ ...prev, loading: true, error: null }));
      await signInWithEmailAndPassword(auth, email, password);
      setAuthState(prev => ({ ...prev, loading: false, error: null }));
    } catch (error: any) {
      const errorMessage = error.message || 'Erro ao fazer login';
      setAuthState(prev => ({ ...prev, loading: false, error: errorMessage }));
      throw error;
    }
  };

  const signUpWithEmail = async (email: string, password: string) => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Firebase não está configurado. Configure o Firebase para usar autenticação.');
    }
    try {
      setAuthState(prev => ({ ...prev, loading: true, error: null }));
      await createUserWithEmailAndPassword(auth, email, password);
      setAuthState(prev => ({ ...prev, loading: false, error: null }));
    } catch (error: any) {
      const errorMessage = error.message || 'Erro ao criar conta';
      setAuthState(prev => ({ ...prev, loading: false, error: errorMessage }));
      throw error;
    }
  };

  const signInWithGoogle = async () => {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      throw new Error('Firebase não está configurado. Configure o Firebase para usar autenticação.');
    }
    try {
      setAuthState(prev => ({ ...prev, loading: true, error: null }));
      await signInWithPopup(auth, googleProvider);
      setAuthState(prev => ({ ...prev, loading: false, error: null }));
    } catch (error: any) {
      const errorMessage = error.message || 'Erro ao fazer login com Google';
      setAuthState(prev => ({ ...prev, loading: false, error: errorMessage }));
      throw error;
    }
  };

  const logout = async () => {
    if (!isFirebaseConfigured || !auth) {
      setAuthState({ user: null, loading: false, error: null });
      return;
    }
    try {
      await signOut(auth);
      setAuthState({ user: null, loading: false, error: null });
    } catch (error: any) {
      const errorMessage = error.message || 'Erro ao fazer logout';
      setAuthState(prev => ({ ...prev, error: errorMessage }));
      throw error;
    }
  };

  return {
    ...authState,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    logout
  };
}

