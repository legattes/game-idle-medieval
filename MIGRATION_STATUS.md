# Status da Migração para Arquitetura em Camadas

## ✅ Concluído

### Domain Layer
- ✅ Value Objects: `Resources`, `Attributes`
- ✅ Entities: `Player`, `Action`, `Quest`, `Upgrade`, `Creature`, `CombatState`, `GameState`
- ✅ Services: `GameEngine`, `CombatEngine`, `CreatureGenerator`, `QuestGenerator`, `ActionFactory`
- ✅ Repository Interface: `IGameRepository`

### Application Layer
- ✅ Use Cases:
  - `StartActionUseCase`
  - `CollectActionRewardsUseCase`
  - `StartCombatUseCase`
  - `ExecuteCombatTurnUseCase`
  - `PurchaseUpgradeUseCase`

### Infrastructure Layer
- ✅ Repositories:
  - `LocalStorageGameRepository`
  - `FirestoreGameRepository`
  - `CompositeGameRepository` (combina ambos com fallback)
- ✅ Providers:
  - `SystemTimeProvider`
  - `SystemRandomProvider`

### Presentation Layer
- ✅ Adapter: `useGameService` (hook React que usa casos de uso)

## ⏳ Pendente / Melhorias Futuras

### Domain Layer
- [ ] `UpgradeService` para aplicar efeitos de upgrades
- [ ] `QuestProgressService` para atualizar progresso de missões
- [ ] Melhorar `QuestGenerator` com templates mais completos

### Application Layer
- [ ] `CompleteQuestUseCase`
- [ ] `ProcessOfflineProgressUseCase` (já está no GameEngine, mas pode ser um use case)
- [ ] `FleeCombatUseCase`
- [ ] `SetDifficultyModifierUseCase`

### Infrastructure Layer
- [ ] `MockTimeProvider` para testes
- [ ] `MockRandomProvider` para testes determinísticos
- [ ] Serviço de serialização compartilhado (evitar duplicação)

### Presentation Layer
- [ ] Migrar componentes React para usar `useGameService`
- [ ] Manter `useGameState` como fallback durante transição
- [ ] Remover código antigo após migração completa

## Como Usar

### Opção 1: Usar novo hook (Recomendado)
```typescript
import { useGameService } from './presentation/adapters/useGameService';

function App() {
  const { gameState, startAction, collectActionRewards } = useGameService(user);
  // ...
}
```

### Opção 2: Usar casos de uso diretamente
```typescript
import { StartActionUseCase } from './application/use-cases/StartActionUseCase';
// ... inicializar dependências
const result = await startActionUseCase.execute({ userId, actionType: 'hunt' });
```

## Próximos Passos

1. **Testar nova arquitetura**: Criar testes unitários para Domain Layer
2. **Migrar gradualmente**: Substituir `useGameState` por `useGameService` nos componentes
3. **Completar casos de uso**: Adicionar casos de uso faltantes
4. **Otimizar**: Criar serviços compartilhados de serialização
5. **Documentar**: Adicionar exemplos de uso e testes

## Notas Importantes

- A nova arquitetura está **pronta para uso**, mas ainda há código antigo funcionando
- A migração pode ser feita **gradualmente** sem quebrar o jogo
- O código antigo em `src/utils` e `src/hooks/useGameState.ts` ainda funciona
- A nova arquitetura permite que o jogo seja jogado **sem UI** (CLI, backend, etc)

