'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { QrCode, Plus, Copy, ExternalLink, Calendar, BarChart3, Trash2, Edit, Eye } from 'lucide-react';
import { QRCode as QRCodeType } from '@/types';
import { canCreateQRCode } from '@/lib/plans';
import { LoadingSpinner } from '@/components/ui/loading';
import { createQRCode, getQRCodes, deleteQRCode, updateQRCode } from '@/lib/qr-codes';
import { Tooltip } from '@/components/ui/tooltip';

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [qrCodes, setQrCodes] = useState<QRCodeType[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingQR, setEditingQR] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    url: '',
  });

  useEffect(() => {
    if (user?.uid) {
      loadQRCodes();
    }
  }, [user]);

  const loadQRCodes = async () => {
    if (!user?.uid) return;
    
    setLoading(true);
    try {
      const codes = await getQRCodes();
      setQrCodes(codes);
    } catch (error) {
      toast.error('Erro ao carregar QR codes');
      console.error('Error loading QR codes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateQR = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.uid) return;

    setLoading(true);

    try {
      // Check if user can create more QR codes
      if (!canCreateQRCode(qrCodes.length, user.plan)) {
        toast.error('Limite de QR codes atingido. Faça upgrade para o plano Pro!');
        return;
      }

      const newQR = await createQRCode({
        name: formData.name,
        url: formData.url,
      });

      setQrCodes([newQR, ...qrCodes]);
      setFormData({ name: '', url: '' });
      setShowCreateForm(false);
      toast.success('QR Code criado com sucesso!');
    } catch (error) {
      toast.error('Erro ao criar QR Code');
      console.error('Error creating QR code:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateQR = async (qrId: string, data: { name: string; url: string }) => {
    setLoading(true);
    try {
      await updateQRCode(qrId, data);
      setQrCodes(qrCodes.map(qr => 
        qr.id === qrId 
          ? { ...qr, name: data.name, url: data.url, updatedAt: new Date() }
          : qr
      ));
      setEditingQR(null);
      toast.success('QR Code atualizado com sucesso!');
    } catch (error) {
      toast.error('Erro ao atualizar QR Code');
      console.error('Error updating QR code:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteQR = async (qrId: string) => {
    if (!user?.uid) return;
    
    if (!confirm('Tem certeza que deseja excluir este QR Code?')) {
      return;
    }

    setLoading(true);
    try {
      await deleteQRCode(qrId);
      setQrCodes(qrCodes.filter(qr => qr.id !== qrId));
      toast.success('QR Code excluído com sucesso!');
    } catch (error) {
      toast.error('Erro ao excluir QR Code');
      console.error('Error deleting QR code:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Link copiado!');
  };
  const canCreate = user ? canCreateQRCode(qrCodes.length, user.plan) : false;

  // Função utilitária para calcular diferença de dias
  function getDaysAgo(date: Date) {
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    if (diff === 0) return 'Hoje';
    if (diff === 1) return 'Ontem';
    return `Há ${diff} dias`;
  }

  // Encontrar o QR Code mais recente
  const mostRecentQR = qrCodes.length > 0
    ? qrCodes.reduce((a, b) => (a.createdAt > b.createdAt ? a : b))
    : null;

  // Encontrar o QR Code mais clicado
  const mostClickedQR = qrCodes.length > 0
    ? qrCodes.reduce((a, b) => (a.analytics.totalClicks > b.analytics.totalClicks ? a : b))
    : null;


  if (loading && qrCodes.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Meus QR Codes</h1>
          <p className="text-gray-600 mt-1">
            Gerencie seus QR codes e acompanhe o desempenho
          </p>
        </div>
        <Button 
          onClick={() => setShowCreateForm(true)} 
          disabled={!canCreate}
          className={!canCreate ? 'opacity-50 cursor-not-allowed' : ''}
        >
          <Plus className="h-4 w-4" />
          Criar QR Code
        </Button>
      </div>

      {/* Plan Warning */}
      {!canCreate && user && (
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-orange-800">Limite de QR Codes Atingido</h3>
                <p className="text-orange-700 text-sm">
                  Você criou {qrCodes.length} QR codes no plano {user.plan}. 
                  Faça upgrade para o plano Pro para criar mais!
                </p>
              </div>
              <Button variant="outline" size="sm">
                Upgrade para Pro
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">QR Codes Criados</CardTitle>
            <QrCode className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{qrCodes.length}</div>
            <p className="text-xs text-muted-foreground">
              {qrCodes.length === 0
                ? 'Nenhum QR Code criado'
                : mostRecentQR && mostRecentQR.createdAt
                  ? `Último criado: ${getDaysAgo(mostRecentQR.createdAt)}`
                  : ''}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Cliques</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {qrCodes.reduce((sum, qr) => sum + qr.analytics.totalClicks, 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              {qrCodes.length === 0
                ? 'Nenhum clique registrado'
                : mostClickedQR && mostClickedQR.analytics.totalClicks > 0 && mostClickedQR.analytics.lastClicked
                  ? `Mais clicado: "${mostClickedQR.name}" (${mostClickedQR.analytics.totalClicks} cliques)`
                  : 'Nenhum clique registrado'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">QR Codes Ativos</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{qrCodes.length}</div>
            <p className="text-xs text-muted-foreground">
              {qrCodes.length === 0
                ? 'Nenhum QR Code criado'
                : mostRecentQR && mostRecentQR.createdAt
                  ? `Último criado: ${getDaysAgo(mostRecentQR.createdAt)}`
                  : ''}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Create Form */}
      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle>Criar Novo QR Code</CardTitle>
            <CardDescription>
              Preencha as informações para criar seu QR code
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateQR} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome do QR Code</Label>
                <Input
                  id="name"
                  placeholder="Ex: Cardápio Digital"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  disabled={loading}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="url">URL de Destino</Label>
                <Input
                  id="url"
                  type="url"
                  placeholder="https://exemplo.com"
                  value={formData.url}
                  onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                  required
                  disabled={loading}
                />
              </div>

              <div className="flex space-x-2">
                <Button type="submit" disabled={loading}>
                  {loading ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Criando...
                    </>
                  ) : (
                    'Criar QR Code'
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCreateForm(false)}
                  disabled={loading}
                >
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* QR Codes List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Seus QR Codes</h2>
        
        {qrCodes.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <QrCode className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Nenhum QR Code criado
              </h3>
              <p className="text-gray-600 mb-4">
                Comece criando seu primeiro QR code para ver os analytics
              </p>
              <Button onClick={() => setShowCreateForm(true)} disabled={!canCreate}>
                <Plus className="mr-2 h-4 w-4" />
                Criar Primeiro QR Code
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {qrCodes.map((qr) => (
              <Card key={qr.id}>
                <CardContent className="p-6">
                  {editingQR === qr.id ? (
                    <EditQRForm
                      qr={qr}
                      onSave={(data) => handleUpdateQR(qr.id, data)}
                      onCancel={() => setEditingQR(null)}
                      loading={loading}
                    />
                  ) : (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        {/* O código de verdade, e não um ícone: num produto de
                            QR code a miniatura é o que a pessoa reconhece na
                            lista. A rota da imagem não conta leitura. */}
                        {/* biome-ignore lint: SVG de rota dinâmica não ganha
                            nada com next/image, que nem otimiza SVG por padrão */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={`/api/qr-codes/${qr.id}`}
                          alt={`QR code de ${qr.name}`}
                          className="w-16 h-16 rounded-lg border bg-white p-1"
                          loading="lazy"
                        />
                        <div>
                          <h3 className="font-semibold text-lg cursor-pointer hover:text-blue-600"
                              onClick={() => router.push(`/qr-codes/${qr.id}`)}>
                            {qr.name}
                          </h3>
                          <div className="flex items-center space-x-2 text-xs text-gray-500 mt-1">
                            <span>Criado em {qr.createdAt?.toLocaleDateString('pt-BR')}</span>
                            <span>•</span>
                            <span>
                              Último clique: {qr.analytics.lastClicked ? qr.analytics.lastClicked.toLocaleDateString('pt-BR') : 'Nunca'}
                            </span>
                          </div>
                          <Tooltip content={qr.url}>
                            <p className="text-gray-600 text-sm truncate max-w-xs cursor-pointer hover:underline" title={qr.url}>
                              {qr.url}
                            </p>
                          </Tooltip>
                          <div className="flex items-center space-x-2 mt-2">
                            <Badge variant="secondary">
                              <BarChart3 className="inline-block mr-1 h-4 w-4" /> {qr.analytics.totalClicks} cliques
                            </Badge>
                            <Badge variant="outline">
                              <Eye className="inline-block mr-1 h-4 w-4" /> {qr.analytics.uniqueClicks} únicos
                            </Badge>
                            <Badge variant={qr.isDynamic ? 'default' : 'secondary'}>
                              {qr.isDynamic ? 'Dinâmico' : 'Estático'}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyToClipboard(qr.url)}
                          title="Copiar URL"
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => window.open(qr.url, '_blank')}
                          title="Abrir URL"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => router.push(`/qr-codes/${qr.id}`)}
                          title="Detalhes"
                        >
                          <QrCode className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEditingQR(qr.id)}
                          title="Editar"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteQR(qr.id)}
                          className="text-red-600 hover:text-red-700"
                          title="Excluir"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Edit QR Code Form Component
function EditQRForm({ 
  qr, 
  onSave, 
  onCancel, 
  loading 
}: { 
  qr: QRCodeType; 
  onSave: (data: { name: string; url: string }) => void; 
  onCancel: () => void; 
  loading: boolean;
}) {
  const [formData, setFormData] = useState({
    name: qr.name,
    url: qr.url,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor={`edit-name-${qr.id}`}>Nome do QR Code</Label>
        <Input
          id={`edit-name-${qr.id}`}
          placeholder="Ex: Cardápio Digital"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
          disabled={loading}
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor={`edit-url-${qr.id}`}>URL de Destino</Label>
        <Input
          id={`edit-url-${qr.id}`}
          type="url"
          placeholder="https://exemplo.com"
          value={formData.url}
          onChange={(e) => setFormData({ ...formData, url: e.target.value })}
          required
          disabled={loading}
        />
      </div>

      <div className="flex space-x-2">
        <Button type="submit" disabled={loading}>
          {loading ? (
            <>
              <LoadingSpinner size="sm" className="mr-2" />
              Salvando...
            </>
          ) : (
            'Salvar'
          )}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={loading}
        >
          Cancelar
        </Button>
      </div>
    </form>
  );
} 