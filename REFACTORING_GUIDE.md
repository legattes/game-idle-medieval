# Guia de Refatoração - Arquitetura em Camadas

## Status Atual

Criamos a estrutura básica da arquitetura em camadas:

### ✅ Domain Layer (Criado)
- **Value Objects**: `Resources`, `Attributes` (imutáveis, validados)
- **Entities**: `Player`, `Action`, `Quest`, `Upgrade`, `Creature`, `CombatState`, `GameState`
- **Services**: `GameEngine` (lógica de jogo pura)
- **Repositories**: Interface `IGameRepository` (contrato)

### ✅ Application Layer (Iniciado)
- **Use Cases**: `StartActionUseCase` (exemplo)

### ⏳ Infrastructure Layer (Pendente)
- Implementações de `IGameRepository` (Firestore, LocalStorage)
- Implementação de `ITimeProvider`

### ⏳ Presentation Layer (Pendente)
- Adaptadores React que usam os casos de uso

## Próximos Passos

### 1. Completar Domain Layer
- [ ] Criar `ActionFactory` para criar ações baseadas no tipo
- [ ] Criar `QuestGenerator` (mover lógica de `procedural.ts`)
- [ ] Criar `CombatEngine` (mover lógica de `combat.ts`)
- [ ] Criar `CreatureGenerator` (mover lógica de `creatures.ts`)

### 2. Completar Application Layer
- [ ] `CollectActionRewardsUseCase`
- [ ] `StartCombatUseCase`
- [ ] `ExecuteCombatTurnUseCase`
- [ ] `PurchaseUpgradeUseCase`
- [ ] `CompleteQuestUseCase`
- [ ] `ProcessOfflineProgressUseCase`

### 3. Implementar Infrastructure Layer
- [ ] `LocalStorageGameRepository` (implementa `IGameRepository`)
- [ ] `FirestoreGameRepository` (implementa `IGameRepository`)
- [ ] `SystemTimeProvider` (implementa `ITimeProvider`)
- [ ] `MockTimeProvider` (para testes)

### 4. Adaptar Presentation Layer
- [ ] Criar hook `useGameService` que usa casos de uso
- [ ] Refatorar `useGameState` para usar novos casos de uso
- [ ] Manter componentes React como estão (só mudam os hooks)

## Exemplo de Uso

### Antes (Lógica misturada com UI)
```typescript
// Em useGameState.ts
const startAction = useCallback((type: ActionType) => {
  const newAction = createAction(type);
  setGameState({ ...gameState, activeActions: [...activeActions, newAction] });
}, [gameState]);
```

### Depois (Lógica separada)
```typescript
// Em useGameService.ts (novo hook)
const startAction = useCallback(async (type: ActionType) => {
  const result = await startActionUseCase.execute({
    userId: user?.uid || null,
    actionType: type
  });
  if (result.success) {
    setGameState(result.gameState!);
  }
}, [user]);
```

## Benefícios Imediatos

1. **Testabilidade**: Domain layer pode ser testado sem React, Firebase, etc.
2. **Reutilização**: Mesma lógica pode ser usada em CLI, backend, mobile
3. **Manutenibilidade**: Mudanças em UI não afetam lógica de jogo
4. **Preparação para Backend**: Domain layer pode ser compartilhado

## Migração Gradual

A refatoração será feita gradualmente para não quebrar o jogo:

1. ✅ Criar estrutura de pastas
2. ✅ Criar entidades e value objects
3. ⏳ Migrar lógica gradualmente
4. ⏳ Manter código antigo funcionando durante transição
5. ⏳ Remover código antigo após migração completa

## Estrutura Final Esperada

```
src/
├── domain/                    # Lógica pura, sem dependências
│   ├── entities/             # Player, Action, Quest, etc
│   ├── value-objects/         # Resources, Attributes
│   ├── services/             # GameEngine, CombatEngine
│   └── repositories/         # Interfaces apenas
│
├── application/              # Orquestração
│   └── use-cases/            # StartAction, CompleteQuest, etc
│
├── infrastructure/           # Implementações
│   └── persistence/          # Firestore, LocalStorage
│
└── presentation/             # UI
    └── adapters/            # Hooks React
```

## Notas Importantes

- **Domain Layer não deve importar nada de outras camadas**
- **Application Layer só importa de Domain**
- **Infrastructure implementa interfaces do Domain**
- **Presentation usa casos de uso da Application**

