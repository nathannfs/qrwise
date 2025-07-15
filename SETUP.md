# QRWise - Setup Instructions

## Configuração do Ambiente

### 1. Variáveis de Ambiente

Crie um arquivo `.env.local` na raiz do projeto com as seguintes variáveis:

```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Stripe Configuration (to be added later)
STRIPE_SECRET_KEY=your_stripe_secret_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
```

### 2. Configuração do Firebase

1. Acesse [Firebase Console](https://console.firebase.google.com/)
2. Crie um novo projeto
3. Ative Authentication com Email/Password e Google
4. Crie um banco Firestore
5. Copie as credenciais para o `.env.local`

### 3. Instalação e Execução

```bash
# Instalar dependências
npm install

# Executar em desenvolvimento
npm run dev

# Build para produção
npm run build
```

### 4. Estrutura do Projeto

```
src/
├── app/                    # App Router (Next.js 15)
│   ├── (auth)/            # Páginas de autenticação
│   ├── (dashboard)/       # Páginas do dashboard
│   └── api/               # API Routes
├── components/            # Componentes React
├── contexts/              # Contextos (Auth, etc.)
├── lib/                   # Configurações (Firebase, Stripe, Plans)
├── types/                 # Tipos TypeScript
└── hooks/                 # Custom hooks
```

### 5. Planos de Assinatura

O QRWise oferece dois planos simples:

#### **Plano Gratuito**

- 5 QR codes por mês
- Analytics básicos
- Cores padrão
- Suporte por email

#### **Plano Pro (R$ 29/mês)**

- 100 QR codes por mês
- Analytics avançados
- Personalização total
- QR dinâmicos
- API completa
- Suporte prioritário

### 6. Próximos Passos

1. ✅ Estrutura base criada
2. ✅ Autenticação configurada
3. ✅ Sistema de planos implementado
4. 🔄 CRUD de QR Codes
5. 🔄 Integração Stripe
6. 🔄 Analytics avançados
7. 🔄 Deploy

## Funcionalidades Implementadas

- ✅ Landing page responsiva
- ✅ Autenticação com Firebase (Email + Google)
- ✅ Dashboard básico
- ✅ Layout responsivo
- ✅ Sistema de planos (Free/Pro)
- ✅ Proteção de rotas
- ✅ Validação de limites por plano

## Próximas Funcionalidades

- 🔄 Geração de QR Codes
- 🔄 Analytics básicos
- 🔄 Integração com Stripe
- 🔄 Analytics avançados
- 🔄 Deploy na Vercel

## Configuração do Firebase

### Passo a Passo

1. **Criar Projeto**
   - Acesse [Firebase Console](https://console.firebase.google.com/)
   - Clique em "Adicionar projeto"
   - Digite o nome: "QRWise"
   - Siga os passos de configuração

2. **Configurar Authentication**
   - No menu lateral, vá em "Authentication"
   - Clique em "Get started"
   - Em "Sign-in method", ative:
     - Email/Password
     - Google

3. **Configurar Firestore**
   - No menu lateral, vá em "Firestore Database"
   - Clique em "Create database"
   - Escolha "Start in test mode"
   - Selecione a região mais próxima

4. **Obter Credenciais**
   - Clique na engrenagem (⚙️) ao lado de "Project Overview"
   - Vá em "Project settings"
   - Role até "Your apps"
   - Clique em "Add app" → Web
   - Copie as credenciais para o `.env.local`

### Regras do Firestore (Segurança)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only access their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // QR codes belong to users
    match /qr-codes/{qrCodeId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == resource.data.userId;
    }
    
    // QR code clicks for analytics
    match /qr-clicks/{clickId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == resource.data.userId;
    }
  }
}
```
