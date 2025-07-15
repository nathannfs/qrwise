# Configuração do Firestore

## Regras de Segurança

Para resolver o erro "Missing or insufficient permissions", você precisa configurar as regras de segurança do Firestore.

### 1. Acesse o Console do Firebase

1. Vá para [Firebase Console](https://console.firebase.google.com/)
2. Selecione seu projeto
3. No menu lateral, clique em "Firestore Database"
4. Clique na aba "Rules"

### 2. Substitua as Regras

Substitua as regras existentes pelas seguintes:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection - users can read and write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // QR Codes collection - users can read and write their own QR codes
    match /qrCodes/{qrCodeId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
    
    // Analytics collection - users can read and write analytics for their QR codes
    match /analytics/{analyticsId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
  }
}
```

### 3. Publique as Regras

1. Clique em "Publish" para salvar as regras
2. Aguarde alguns segundos para as regras serem aplicadas

## Estrutura das Coleções

### Users Collection

```
users/{userId}
{
  uid: string,
  email: string,
  displayName: string,
  photoURL: string,
  plan: 'free' | 'pro',
  qrCodesCreated: number,
  qrCodesLimit: number,
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### QR Codes Collection

```
qrCodes/{qrCodeId}
{
  id: string,
  userId: string,
  name: string,
  url: string,
  qrCodeUrl: string,
  isDynamic: boolean,
  analytics: {
    totalClicks: number,
    uniqueClicks: number,
    lastClicked: timestamp | null
  },
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### Analytics Collection (Opcional)

```
analytics/{analyticsId}
{
  qrCodeId: string,
  userId: string,
  timestamp: timestamp,
  data: object
}
```

## Testando as Regras

Após configurar as regras, teste a aplicação:

1. Faça login na aplicação
2. Tente criar um QR code
3. Acesse a página de analytics
4. Vá para configurações e tente atualizar o perfil

Se ainda houver problemas, verifique:

1. Se o usuário está autenticado corretamente
2. Se as regras foram publicadas com sucesso
3. Se há erros no console do navegador
4. Se as variáveis de ambiente do Firebase estão configuradas corretamente

## Solução de Problemas

### Erro: "Missing or insufficient permissions"

- Verifique se as regras foram publicadas
- Confirme que o usuário está autenticado
- Verifique se o `userId` nos documentos corresponde ao `uid` do usuário autenticado

### Erro: "Firebase not configured"

- Verifique se as variáveis de ambiente estão configuradas no `.env.local`
- Confirme se o arquivo `firebase/config.ts` está correto

### Erro: "Collection not found"

- Verifique se as coleções foram criadas automaticamente
- Se não, crie-as manualmente no console do Firebase
