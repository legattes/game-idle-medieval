# Arquitetura do Jogo - Idle Medieval RPG

## Visão Geral

O jogo está sendo refatorado para seguir uma arquitetura em camadas, permitindo:
- Lógica de jogo independente de UI (pode rodar em CLI, web, mobile)
- Preparação para backend futuro
- Testabilidade e manutenibilidade
- Separação clara de responsabilidades

## Estrutura de Camadas

```
src/
├── domain/              # Camada de Domínio (Lógica de Negócio Pura)
│   ├── entities/        # Entidades do jogo (Player, Action, Quest, etc)
│   ├── value-objects/   # Value Objects (Resources, Attributes, etc)
│   ├── services/        # Serviços de domínio (GameEngine, CombatEngine, etc)
│   └── repositories/    # Interfaces de repositórios (contratos)
│
├── application/          # Camada de Aplicação (Casos de Uso)
│   ├── use-cases/       # Casos de uso (StartAction, CompleteQuest, etc)
│   ├── services/        # Serviços de aplicação (GameService)
│   └── dtos/            # Data Transfer Objects
│
├── infrastructure/      # Camada de Infraestrutura (Implementações)
│   ├── persistence/     # Implementações de persistência
│   │   ├── firestore/   # Firestore implementation
│   │   └── localstorage/# LocalStorage implementation
│   ├── auth/            # Implementações de autenticação
│   └── time/            # Implementações de tempo (para testes)
│
└── presentation/        # Camada de Apresentação (UI)
    ├── components/      # Componentes React
    ├── hooks/           # Hooks React (adaptadores)
    └── adapters/        # Adaptadores para conectar UI com Application
```

## Princípios

### 1. Domain Layer (Domínio)
- **Não depende de nada** - código puro TypeScript
- Contém toda a lógica de negócio
- Entidades e Value Objects
- Serviços de domínio (GameEngine, CombatEngine, etc)
- Interfaces de repositórios (não implementações)

### 2. Application Layer (Aplicação)
- **Depende apenas do Domain**
- Orquestra casos de uso
- Coordena chamadas aos serviços de domínio
- Define contratos de entrada/saída (DTOs)

### 3. Infrastructure Layer (Infraestrutura)
- **Depende do Domain e Application**
- Implementa interfaces definidas no Domain
- Persistência, autenticação, APIs externas
- Pode ser trocada sem afetar outras camadas

### 4. Presentation Layer (Apresentação)
- **Depende do Application**
- UI específica (React, CLI, etc)
- Adaptadores que conectam UI aos casos de uso
- Não contém lógica de negócio

## Fluxo de Dados

```
UI (React) 
  → Application Use Cases 
    → Domain Services 
      → Domain Entities/Value Objects
        → Infrastructure (via Repository interfaces)
```

## Exemplo de Fluxo

### Iniciar uma Ação

1. **Presentation**: Componente React chama hook
2. **Application**: Hook chama `StartActionUseCase`
3. **Domain**: `GameEngine` valida e cria `Action` entity
4. **Infrastructure**: `GameRepository` salva estado
5. **Application**: Retorna resultado para UI

## Benefícios

- ✅ Lógica de jogo pode rodar em qualquer ambiente
- ✅ Fácil de testar (domain layer é puro)
- ✅ Preparado para backend (domain pode ser compartilhado)
- ✅ Troca de UI sem afetar lógica
- ✅ Troca de persistência sem afetar lógica

## Migração

A refatoração será feita gradualmente:
1. Criar estrutura de pastas
2. Mover tipos para domain
3. Criar entidades e value objects
4. Extrair serviços de domínio
5. Criar casos de uso
6. Implementar repositórios
7. Adaptar hooks React

