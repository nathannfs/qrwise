'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { getPlanUsage } from '@/lib/qr-codes';
import { toast } from 'sonner';
import { User, Shield, CreditCard, Bell, Globe } from 'lucide-react';
import { LoadingSpinner } from '@/components/ui/loading';

export default function SettingsPage() {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [usage, setUsage] = useState<{ used: number; limit: number } | null>(null);

  useEffect(() => {
    getPlanUsage().then(setUsage).catch(() => setUsage(null));
  }, []);
  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
  });

  // Update form data when user changes
  useEffect(() => {
    if (user) {
      setFormData({
        displayName: user.displayName || '',
        email: user.email || '',
      });
    }
  }, [user]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);

    try {
      await updateUser({ displayName: formData.displayName });
      
      toast.success('Perfil atualizado com sucesso!');
    } catch (error) {
      toast.error('Erro ao atualizar perfil');
      console.error('Error updating profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpgradePlan = () => {
    // TODO: Implement Stripe checkout
    toast.info('Funcionalidade de upgrade em desenvolvimento');
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Configurações</h1>
        <p className="text-gray-600 mt-1">
          Gerencie sua conta e preferências
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Profile Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <User className="mr-2 h-5 w-5" />
              Perfil
            </CardTitle>
            <CardDescription>
              Atualize suas informações pessoais
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="displayName">Nome</Label>
                <Input
                  id="displayName"
                  value={formData.displayName}
                  onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                  disabled={loading}
                  placeholder="Seu nome completo"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  readOnly
                  disabled
                />
                <p className="mt-1 text-xs text-gray-500">
                  Para trocar o email a gente precisa confirmar o novo endereço
                  antes. Fale com o suporte.
                </p>
              </div>

              <Button type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <LoadingSpinner size="sm" className="mr-2" />
                    Salvando...
                  </>
                ) : (
                  'Salvar Alterações'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Subscription */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <CreditCard className="mr-2 h-5 w-5" />
              Assinatura
            </CardTitle>
            <CardDescription>
              Gerencie seu plano atual
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
              <div>
                <h3 className="font-semibold text-blue-900">Plano Atual</h3>
                <p className="text-blue-700 text-sm">
                  {user.plan === 'pro' ? 'Pro' : 'Free'}
                </p>
              </div>
              <Badge variant={user.plan === 'pro' ? 'default' : 'secondary'}>
                {user.plan === 'pro' ? 'Pro' : 'Free'}
              </Badge>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium">Limites do Plano</h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">QR Codes:</span>
                  <span>{usage ? `${usage.used} / ${Number.isFinite(usage.limit) ? usage.limit : 'Ilimitado'}` : '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Analytics:</span>
                  <span>{user.plan === 'pro' ? 'Completo' : 'Básico'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Suporte:</span>
                  <span>{user.plan === 'pro' ? 'Prioritário' : 'Email'}</span>
                </div>
              </div>
            </div>

            {user.plan !== 'pro' && (
              <Button onClick={handleUpgradePlan} className="w-full">
                Upgrade para Pro
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Security */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="mr-2 h-5 w-5" />
              Segurança
            </CardTitle>
            <CardDescription>
              Configurações de segurança da conta
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Alterar Senha</Label>
              <Button variant="outline" className="w-full">
                Alterar Senha
              </Button>
            </div>
            
            <div className="space-y-2">
              <Label>Autenticação de Dois Fatores</Label>
              <Button variant="outline" className="w-full">
                Configurar 2FA
              </Button>
            </div>

            <div className="space-y-2">
              <Label>Sessões Ativas</Label>
              <Button variant="outline" className="w-full">
                Gerenciar Sessões
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Bell className="mr-2 h-5 w-5" />
              Notificações
            </CardTitle>
            <CardDescription>
              Configure suas preferências de notificação
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Notificações por Email</Label>
              <div className="space-y-2">
                <label className="flex items-center space-x-2">
                  <input type="checkbox" defaultChecked className="rounded" />
                  <span className="text-sm">Novos QR codes criados</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" defaultChecked className="rounded" />
                  <span className="text-sm">Relatórios semanais</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" className="rounded" />
                  <span className="text-sm">Promoções e novidades</span>
                </label>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* API & Integrations */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Globe className="mr-2 h-5 w-5" />
              API & Integrações
            </CardTitle>
            <CardDescription>
              Configure integrações e API keys
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>API Key</Label>
              <div className="flex space-x-2">
                <Input
                  value="qrwise_sk_..."
                  readOnly
                  className="font-mono text-sm"
                />
                <Button variant="outline" size="sm">
                  Copiar
                </Button>
              </div>
            </div>
            
            <Button variant="outline" className="w-full">
              Gerar Nova API Key
            </Button>
          </CardContent>
        </Card>

        {/* Account Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Conta</CardTitle>
            <CardDescription>
              Ações da conta
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button variant="outline" className="w-full text-red-600 hover:text-red-700">
              Excluir Conta
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 