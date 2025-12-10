// Interface do Repositório de Jogo
// Define o contrato para persistência do estado do jogo
// Implementações estarão na camada Infrastructure

import { GameState } from '../entities/GameState';

export interface IGameRepository {
  /**
   * Salva o estado do jogo
   * @param userId ID do usuário (pode ser null para modo offline)
   * @param gameState Estado do jogo a ser salvo
   */
  save(userId: string | null, gameState: GameState): Promise<void>;

  /**
   * Carrega o estado do jogo
   * @param userId ID do usuário (pode ser null para modo offline)
   * @returns Estado do jogo ou null se não existir
   */
  load(userId: string | null): Promise<GameState | null>;

  /**
   * Remove o estado salvo
   * @param userId ID do usuário
   */
  delete(userId: string | null): Promise<void>;
}

