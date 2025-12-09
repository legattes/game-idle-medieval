# 🚀 Guia Rápido de Início

## Instalação

```bash
# Instalar dependências
npm install

# Executar em modo desenvolvimento
npm run dev
```

O jogo estará disponível em `http://localhost:5173`

## 📱 Como Jogar

1. **Inicie uma Ação**: Clique em uma das ações disponíveis (Caçar, Pescar, Treinar, Explorar)
2. **Aguarde**: O progresso continua mesmo com o jogo fechado!
3. **Colete Recompensas**: Quando uma ação completar, clique em "Coletar Recompensas"
4. **Suba de Nível**: Ganhe experiência para aumentar seu nível
5. **Mais Ações**: A cada 3 níveis, você pode ter mais ações simultâneas

## 🎯 Funcionalidades Atuais

✅ Sistema de ações (Caçar, Pescar, Treinar, Explorar)  
✅ Progresso offline/idle  
✅ Sistema de experiência e níveis  
✅ Recursos (Ouro, Madeira, Pedra, Comida, Peixe, Peles)  
✅ Geração procedural de missões  
✅ Limite de ações simultâneas (aumenta com nível)  
✅ Salvamento automático no navegador  

## 🎮 Próximas Funcionalidades

Veja `IDEIAS_E_DICAS.md` para sugestões de expansão!

## 🛠️ Estrutura do Projeto

```
src/
├── components/       # Componentes React
│   ├── ActionButton.tsx
│   ├── ActionProgress.tsx
│   ├── PlayerStats.tsx
│   └── QuestList.tsx
├── hooks/           # Custom hooks
│   └── useGameState.ts
├── types/           # Definições TypeScript
│   └── index.ts
├── utils/           # Funções utilitárias
│   ├── actions.ts
│   ├── player.ts
│   └── procedural.ts
├── App.tsx          # Componente principal
├── App.css          # Estilos principais
├── main.tsx         # Entry point
└── index.css        # Estilos globais
```

## 💾 Salvamento

O jogo salva automaticamente no `localStorage` do navegador. O progresso é mantido mesmo após fechar o navegador.

## 🔄 Resetar Jogo

Use o botão "Resetar Jogo" no canto superior direito para começar do zero.

## 📝 Notas

- O jogo funciona melhor como PWA instalado no celular
- Para instalar: No mobile, use "Adicionar à tela inicial"
- O progresso offline é calculado quando você reabre o jogo

