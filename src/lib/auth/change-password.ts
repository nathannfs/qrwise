import { auth } from '@/lib/firebase/config';
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';

export async function changeUserPassword(currentPassword: string, newPassword: string) {
  if (!auth || !auth.currentUser || !auth.currentUser.email) throw new Error('Usuário não autenticado');
  // Reautentica o usuário
  const credential = EmailAuthProvider.credential(auth.currentUser.email, currentPassword);
  await reauthenticateWithCredential(auth.currentUser, credential);
  // Atualiza a senha
  await updatePassword(auth.currentUser, newPassword);
} 