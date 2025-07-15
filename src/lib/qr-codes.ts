import { db } from '@/lib/firebase/config';
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  increment
} from 'firebase/firestore';
import { QRCode } from '@/types';

const QR_CODES_COLLECTION = 'qrCodes';
const ANALYTICS_COLLECTION = 'analytics';

export interface CreateQRCodeData {
  name: string;
  url: string;
  isDynamic?: boolean;
  userId: string;
}

export interface UpdateQRCodeData {
  name?: string;
  url?: string;
  isDynamic?: boolean;
}

// Create QR Code
export async function createQRCode(data: CreateQRCodeData): Promise<QRCode> {
  try {
    if (!db) {
      throw new Error('Firebase not initialized');
    }

    console.log('Creating QR code with data:', data);

    const qrCodeData = {
      ...data,
      qrCodeUrl: `/api/qr-codes/${Date.now()}`,
      analytics: {
        totalClicks: 0,
        uniqueClicks: 0,
        lastClicked: null,
      },
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const docRef = await addDoc(collection(db, QR_CODES_COLLECTION), qrCodeData);
    console.log('QR code created with ID:', docRef.id);
    
    // Update user's QR codes count
    const userRef = doc(db, 'users', data.userId);
    await updateDoc(userRef, {
      qrCodesCreated: increment(1),
      updatedAt: serverTimestamp(),
    });
    console.log('User QR codes count updated');

    return {
      id: docRef.id,
      ...qrCodeData,
      createdAt: new Date(),
      updatedAt: new Date(),
      analytics: {
        ...qrCodeData.analytics,
        lastClicked: undefined,
      },
    } as QRCode;
  } catch (error) {
    console.error('Error creating QR code:', error);
    if (error instanceof Error) {
      if (error.message.includes('permission')) {
        throw new Error('Permissão negada. Verifique se você está logado e tem acesso.');
      }
      if (error.message.includes('not-found')) {
        throw new Error('Usuário não encontrado. Faça login novamente.');
      }
    }
    throw new Error('Erro ao criar QR code. Tente novamente.');
  }
}

// Get QR Codes by User
export async function getQRCodesByUser(userId: string): Promise<QRCode[]> {
  try {
    if (!db) {
      throw new Error('Firebase not initialized');
    }

    console.log('Fetching QR codes for user:', userId);

    const q = query(
      collection(db, QR_CODES_COLLECTION),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    const qrCodes: QRCode[] = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      qrCodes.push({
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      } as QRCode);
    });
    
    console.log(`Found ${qrCodes.length} QR codes for user`);
    return qrCodes;
  } catch (error) {
    console.error('Error fetching QR codes:', error);
    if (error instanceof Error) {
      if (error.message.includes('permission')) {
        throw new Error('Permissão negada. Verifique se você está logado.');
      }
      if (error.message.includes('not-found')) {
        throw new Error('Usuário não encontrado. Faça login novamente.');
      }
    }
    throw new Error('Erro ao carregar QR codes. Tente novamente.');
  }
}

// Get QR Code by ID
export async function getQRCodeById(id: string): Promise<QRCode | null> {
  try {
    if (!db) {
      throw new Error('Firebase not initialized');
    }

    console.log('Fetching QR code by ID:', id);

    const docRef = doc(db, QR_CODES_COLLECTION, id);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const data = docSnap.data();
      const qrCode = {
        id: docSnap.id,
        ...data,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date(),
      } as QRCode;
      
      console.log('QR code found:', qrCode.name);
      return qrCode;
    }
    
    console.log('QR code not found');
    return null;
  } catch (error) {
    console.error('Error fetching QR code:', error);
    if (error instanceof Error) {
      if (error.message.includes('permission')) {
        throw new Error('Permissão negada. Verifique se você está logado.');
      }
    }
    throw new Error('Erro ao carregar QR code. Tente novamente.');
  }
}

// Update QR Code
export async function updateQRCode(id: string, data: UpdateQRCodeData): Promise<void> {
  try {
    if (!db) {
      throw new Error('Firebase not initialized');
    }

    console.log('Updating QR code:', id, 'with data:', data);

    const docRef = doc(db, QR_CODES_COLLECTION, id);
    await updateDoc(docRef, {
      ...data,
      updatedAt: serverTimestamp(),
    });
    
    console.log('QR code updated successfully');
  } catch (error) {
    console.error('Error updating QR code:', error);
    if (error instanceof Error) {
      if (error.message.includes('permission')) {
        throw new Error('Permissão negada. Verifique se você está logado.');
      }
      if (error.message.includes('not-found')) {
        throw new Error('QR code não encontrado.');
      }
    }
    throw new Error('Erro ao atualizar QR code. Tente novamente.');
  }
}

// Delete QR Code
export async function deleteQRCode(id: string, userId: string): Promise<void> {
  try {
    if (!db) {
      throw new Error('Firebase not initialized');
    }

    console.log('Deleting QR code:', id, 'for user:', userId);

    const docRef = doc(db, QR_CODES_COLLECTION, id);
    await deleteDoc(docRef);
    
    // Update user's QR codes count
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      qrCodesCreated: increment(-1),
      updatedAt: serverTimestamp(),
    });
    
    console.log('QR code deleted successfully');
  } catch (error) {
    console.error('Error deleting QR code:', error);
    if (error instanceof Error) {
      if (error.message.includes('permission')) {
        throw new Error('Permissão negada. Verifique se você está logado.');
      }
      if (error.message.includes('not-found')) {
        throw new Error('QR code não encontrado.');
      }
    }
    throw new Error('Erro ao excluir QR code. Tente novamente.');
  }
}

// Track QR Code Click
export async function trackQRCodeClick(qrCodeId: string): Promise<void> {
  try {
    if (!db) {
      throw new Error('Firebase not initialized');
    }

    console.log('Tracking click for QR code:', qrCodeId);

    const qrCodeRef = doc(db, QR_CODES_COLLECTION, qrCodeId);
    await updateDoc(qrCodeRef, {
      'analytics.totalClicks': increment(1),
      'analytics.lastClicked': serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    
    console.log('Click tracked successfully');
  } catch (error) {
    console.error('Error tracking QR code click:', error);
    // Don't throw error for analytics tracking
  }
}

// Get QR Code Analytics
export async function getQRCodeAnalytics(qrCodeId: string): Promise<Record<string, unknown>[]> {
  try {
    if (!db) {
      throw new Error('Firebase not initialized');
    }

    console.log('Fetching analytics for QR code:', qrCodeId);

    const q = query(
      collection(db, ANALYTICS_COLLECTION),
      where('qrCodeId', '==', qrCodeId)
    );
    
    const querySnapshot = await getDocs(q);
    const analytics: Record<string, unknown>[] = [];
    
    querySnapshot.forEach((doc) => {
      analytics.push({
        id: doc.id,
        ...doc.data(),
      });
    });
    
    console.log(`Found ${analytics.length} analytics records`);
    return analytics;
  } catch (error) {
    console.error('Error fetching analytics:', error);
    if (error instanceof Error) {
      if (error.message.includes('permission')) {
        throw new Error('Permissão negada. Verifique se você está logado.');
      }
    }
    throw new Error('Erro ao carregar analytics. Tente novamente.');
  }
} 