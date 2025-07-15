# 🔥 Configuração do Firebase - QRWise

## Passo a Passo Completo

### 1. Criar Projeto no Firebase

1. Acesse [Firebase Console](https://console.firebase.google.com/)
2. Clique em **"Adicionar projeto"**
3. Digite o nome: **"QRWise"**
4. Desative o Google Analytics (opcional)
5. Clique em **"Criar projeto"**

### 2. Configurar Authentication

1. No menu lateral, clique em **"Authentication"**
2. Clique em **"Get started"**
3. Vá na aba **"Sign-in method"**
4. Ative os seguintes provedores:

#### **Email/Password**

- Clique em **"Email/Password"**
- Ative **"Enable"**
- Clique em **"Save"**

#### **Google**

- Clique em **"Google"**
- Ative **"Enable"**
- Digite um **"Project support email"** (seu email)
- Clique em **"Save"**

### 3. Configurar Firestore Database

1. No menu lateral, clique em **"Firestore Database"**
2. Clique em **"Create database"**
3. Escolha **"Start in test mode"** (depois configuramos as regras)
4. Selecione a **região mais próxima** (ex: us-central1)
5. Clique em **"Done"**

### 4. Obter Credenciais da Web App

1. Clique na **engrenagem (⚙️)** ao lado de "Project Overview"
2. Vá em **"Project settings"**
3. Role até a seção **"Your apps"**
4. Clique em **"Add app"** → **"Web"**
5. Digite um nome: **"QRWise Web"**
6. **NÃO** ative o Firebase Hosting por enquanto
7. Clique em **"Register app"**
8. Copie as credenciais que aparecem

### 5. Configurar Variáveis de Ambiente

Crie um arquivo `.env.local` na raiz do projeto:

```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyC... # Sua API Key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=qrwise-xxxxx.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=qrwise-xxxxx
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=qrwise-xxxxx.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef123456
```

### 6. Configurar Regras de Segurança do Firestore

1. No Firestore, vá na aba **"Rules"**
2. Substitua as regras por:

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

3. Clique em **"Publish"**

### 7. Testar a Configuração

1. Pare o servidor de desenvolvimento (Ctrl+C)
2. Execute: `npm run dev`
3. Acesse: `http://localhost:3000`
4. Teste o registro/login
5. Verifique se os dados aparecem no Firestore

### 8. Estrutura do Banco de Dados

O Firestore terá as seguintes coleções:

```
users/
  {userId}/
    uid: string
    email: string
    displayName: string
    photoURL: string
    plan: "free" | "pro"
    qrCodesCreated: number
    qrCodesLimit: number
    stripeCustomerId?: string
    stripeSubscriptionId?: string
    createdAt: timestamp
    updatedAt: timestamp

qr-codes/
  {qrCodeId}/
    id: string
    userId: string
    name: string
    url: string
    qrCodeUrl: string
    isDynamic: boolean
    customColors?: object
    logo?: string
    analytics: object
    createdAt: timestamp
    updatedAt: timestamp

qr-clicks/
  {clickId}/
    id: string
    qrCodeId: string
    userId: string
    ipAddress?: string
    userAgent?: string
    country?: string
    city?: string
    device?: string
    browser?: string
    timestamp: timestamp
```

### 9. Próximos Passos

Após configurar o Firebase:

1. ✅ Testar autenticação
2. 🔄 Implementar CRUD de QR codes
3. 🔄 Conectar com Firestore
4. 🔄 Implementar analytics
5. 🔄 Configurar Stripe

### 10. Troubleshooting

#### **Erro: "Firebase not configured"**

- Verifique se o `.env.local` está na raiz do projeto
- Reinicie o servidor após adicionar as variáveis

#### **Erro: "Permission denied"**

- Verifique as regras do Firestore
- Certifique-se de que o usuário está autenticado

#### **Erro: "Invalid API key"**

- Verifique se a API key está correta
- Certifique-se de que o domínio está autorizado

### 11. Configuração de Domínios Autorizados

Para produção, adicione seus domínios:

1. Authentication → Settings → Authorized domains
2. Adicione: `localhost`, `seu-dominio.com`

---

**🎉 Firebase configurado com sucesso!**

Agora você pode implementar o CRUD de QR codes e conectar com o banco de dados real.
