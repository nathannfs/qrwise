import { Plan } from '@/types';

export const PLANS: Plan[] = [
  {
    id: 'free',
    name: 'Gratuito',
    price: 0,
    qrCodesLimit: 5,
    features: [
      '5 QR codes por mês',
      'Analytics básicos',
      'Cores padrão',
      'Suporte por email'
    ],
    stripePriceId: '' // Não tem preço no Stripe
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 29,
    qrCodesLimit: 100,
    features: [
      '100 QR codes por mês',
      'Analytics avançados',
      'Personalização total',
      'QR dinâmicos',
      'API completa',
      'Suporte prioritário'
    ],
    stripePriceId: 'price_pro_monthly' // Será configurado no Stripe
  }
];

export function getPlanById(id: 'free' | 'pro'): Plan | undefined {
  return PLANS.find(plan => plan.id === id);
}

export function getPlanFeatures(planId: 'free' | 'pro'): string[] {
  const plan = getPlanById(planId);
  return plan?.features || [];
}

export function canCreateQRCode(userQRCodesCreated: number, userPlan: 'free' | 'pro'): boolean {
  const plan = getPlanById(userPlan);
  if (!plan) return false;
  
  return userQRCodesCreated < plan.qrCodesLimit;
}

export function getRemainingQRCodes(userQRCodesCreated: number, userPlan: 'free' | 'pro'): number {
  const plan = getPlanById(userPlan);
  if (!plan) return 0;
  
  return Math.max(0, plan.qrCodesLimit - userQRCodesCreated);
} 