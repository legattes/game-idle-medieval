# Configuração do Firebase

Este projeto usa Firebase para autenticação e armazenamento de dados. Siga estes passos para configurar:

## 1. Criar Projeto no Firebase

1. Acesse [Firebase Console](https://console.firebase.google.com/)
2. Clique em "Adicionar projeto"
3. Preencha o nome do projeto (ex: "idle-medieval-rpg")
4. Siga as instruções para criar o projeto

## 2. Habilitar Autenticação

1. No Firebase Console, vá em "Authentication"
2. Clique em "Get Started"
3. Vá na aba "Sign-in method"
4. Habilite os seguintes métodos:
   - **Email/Password**: Clique em "Email/Password" e habilite
   - **Google**: Clique em "Google", habilite e configure (precisa de um email de suporte)

## 3. Criar Banco de Dados Firestore

1. No Firebase Console, vá em "Firestore Database"
2. Clique em "Create database"
3. Escolha "Start in test mode" (para desenvolvimento)
4. Escolha uma localização (ex: us-central1)
5. Clique em "Enable"

## 4. Obter Configurações do Firebase

1. No Firebase Console, vá em "Project Settings" (ícone de engrenagem)
2. Role até "Your apps"
3. Clique no ícone "</>" (Web)
4. Registre o app com um nome (ex: "Idle Medieval RPG")
5. Copie as configurações do Firebase

## 5. Configurar no Projeto

1. Abra o arquivo `src/config/firebase.ts`
2. Substitua as configurações com as suas:

```typescript
const firebaseConfig = {
  apiKey: "SUA_API_KEY",
  authDomain: "SEU_PROJETO.firebaseapp.com",
  projectId: "SEU_PROJECT_ID",
  storageBucket: "SEU_PROJETO.appspot.com",
  messagingSenderId: "SEU_MESSAGING_SENDER_ID",
  appId: "SEU_APP_ID"
};
```

## 6. Regras de Segurança do Firestore (Opcional)

Para produção, configure regras de segurança no Firestore:

1. Vá em "Firestore Database" > "Rules"
2. Use estas regras básicas:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /gameStates/{userId} {
      // Usuário só pode ler/escrever seus próprios dados
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## 7. Instalar Dependências

Execute no terminal:

```bash
npm install
```

## Funcionalidades

- ✅ Login com Email/Senha
- ✅ Login com Google OAuth
- ✅ Criação de conta
- ✅ Salvamento automático no Firestore
- ✅ Carregamento automático ao fazer login
- ✅ Fallback para localStorage quando não autenticado

## Estrutura de Dados

Os dados do jogo são salvos na coleção `gameStates` com o ID do usuário como documento:

```
gameStates/
  └── {userId}/
      ├── player
      ├── activeActions
      ├── availableQuests
      ├── upgrades
      ├── combat
      ├── difficultyModifier
      └── lastUpdateTime
```

## Notas

- O jogo funciona sem autenticação (usa localStorage)
- Com autenticação, os dados são sincronizados na nuvem
- Múltiplos dispositivos podem acessar o mesmo progresso quando autenticado

