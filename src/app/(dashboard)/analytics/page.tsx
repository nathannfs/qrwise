'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { BarChart3, TrendingUp, Users, Calendar, QrCode, MousePointer } from 'lucide-react';
import { QRCode as QRCodeType } from '@/types';
import { getQRCodesByUser } from '@/lib/qr-codes';
import { LoadingSpinner } from '@/components/ui/loading';

export default function AnalyticsPage() {
  const { user } = useAuth();
  const [qrCodes, setQrCodes] = useState<QRCodeType[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');

  useEffect(() => {
    if (user?.uid) {
      loadQRCodes();
    }
  }, [user]);

  const loadQRCodes = async () => {
    if (!user?.uid) return;
    
    setLoading(true);
    try {
      const codes = await getQRCodesByUser(user.uid);
      setQrCodes(codes);
    } catch (error) {
      console.error('Error loading analytics:', error);
      toast.error('Erro ao carregar analytics. Verifique suas permissões.');
    } finally {
      setLoading(false);
    }
  };

  // Calculate analytics
  const totalClicks = qrCodes.reduce((sum, qr) => sum + qr.analytics.totalClicks, 0);
  const totalUniqueClicks = qrCodes.reduce((sum, qr) => sum + qr.analytics.uniqueClicks, 0);
  const averageClicksPerQR = qrCodes.length > 0 ? Math.round(totalClicks / qrCodes.length) : 0;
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

  // Encontrar o QR Code mais recentemente clicado
  const mostRecentlyClickedQR = qrCodes.length > 0
    ? qrCodes.reduce((a, b) => {
        if (!a.analytics.lastClicked) return b;
        if (!b.analytics.lastClicked) return a;
        return a.analytics.lastClicked > b.analytics.lastClicked ? a : b;
      })
    : null;

  // Get recent QR codes (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const recentQRCodes = qrCodes.filter(qr => qr.createdAt > thirtyDaysAgo);

  if (loading) {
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
        <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-600 mt-1">
          Acompanhe o desempenho dos seus QR codes
        </p>
      </div>

      {/* Time Range Selector */}
      <div className="flex space-x-2">
        {(['7d', '30d', '90d'] as const).map((range) => (
          <button
            key={range}
            onClick={() => setTimeRange(range)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              timeRange === range
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {range === '7d' ? '7 dias' : range === '30d' ? '30 dias' : '90 dias'}
          </button>
        ))}
      </div>

      {/* Overview Stats */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Cliques</CardTitle>
            <MousePointer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalClicks}</div>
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
            <CardTitle className="text-sm font-medium">Cliques Únicos</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUniqueClicks}</div>
            <p className="text-xs text-muted-foreground">
              {qrCodes.length === 0
                ? 'Nenhum clique único registrado'
                : `${totalClicks > 0 ? Math.round((totalUniqueClicks / totalClicks) * 100) : 0}% taxa de retorno`}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">QR Codes Ativos</CardTitle>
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
            <CardTitle className="text-sm font-medium">Média por QR Code</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageClicksPerQR}</div>
            <p className="text-xs text-muted-foreground">
              {qrCodes.length === 0
                ? 'Nenhum QR Code criado'
                : 'cliques por QR code'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Top Performing QR Codes */}
      <Card>
        <CardHeader>
          <CardTitle>QR Codes Mais Acessados</CardTitle>
          <CardDescription>
            Seus QR codes com melhor desempenho
          </CardDescription>
        </CardHeader>
        <CardContent>
          {qrCodes.length === 0 ? (
            <div className="text-center py-8">
              <QrCode className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Nenhum QR code criado ainda</p>
            </div>
          ) : (
            <div className="space-y-4">
              {qrCodes
                .sort((a, b) => b.analytics.totalClicks - a.analytics.totalClicks)
                .slice(0, 5)
                .map((qr, index) => (
                  <div key={qr.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-semibold text-blue-600">#{index + 1}</span>
                      </div>
                      <div>
                        <h3 className="font-semibold">{qr.name}</h3>
                        <p className="text-sm text-gray-600">{qr.url}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="font-semibold">{qr.analytics.totalClicks}</div>
                        <div className="text-sm text-gray-600">cliques</div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">{qr.analytics.uniqueClicks}</div>
                        <div className="text-sm text-gray-600">únicos</div>
                      </div>
                      <Badge variant="secondary">
                        {qr.isDynamic ? 'Dinâmico' : 'Estático'}
                      </Badge>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Atividade Recente</CardTitle>
          <CardDescription>
            Últimos QR codes criados e acessados
          </CardDescription>
        </CardHeader>
        <CardContent>
          {qrCodes.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Nenhuma atividade recente</p>
            </div>
          ) : (
            <div className="space-y-4">
              {qrCodes
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .slice(0, 5)
                .map((qr) => (
                  <div key={qr.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                        <QrCode className="h-5 w-5 text-gray-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{qr.name}</h3>
                        <p className="text-sm text-gray-600">
                          Criado em {qr.createdAt.toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="font-semibold">{qr.analytics.totalClicks}</div>
                        <div className="text-sm text-gray-600">cliques</div>
                      </div>
                      {qr.analytics.lastClicked && (
                        <div className="text-right">
                          <div className="text-sm text-gray-600">Último acesso</div>
                          <div className="text-sm font-medium">
                            {qr.analytics.lastClicked.toLocaleDateString('pt-BR')}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Performance Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Insights de Performance</CardTitle>
          <CardDescription>
            Análises e recomendações para melhorar seus QR codes
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {qrCodes.length === 0 ? (
            <div className="text-center py-8">
              <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Crie seu primeiro QR code para ver insights</p>
            </div>
          ) : (
            <>
              {mostClickedQR && mostClickedQR.analytics.totalClicks > 0 && (
                <div className="p-4 bg-green-50 rounded-lg">
                  <h4 className="font-semibold text-green-800 mb-2">🎉 QR Code de Sucesso</h4>
                  <p className="text-green-700 text-sm">
                    &ldquo;{mostClickedQR.name}&rdquo; é seu QR code mais acessado com {mostClickedQR.analytics.totalClicks} cliques.
                    Considere criar mais QR codes similares!
                  </p>
                </div>
              )}

              {qrCodes.filter(qr => qr.analytics.totalClicks === 0).length > 0 && (
                <div className="p-4 bg-yellow-50 rounded-lg">
                  <h4 className="font-semibold text-yellow-800 mb-2">⚠️ QR Codes Inativos</h4>
                  <p className="text-yellow-700 text-sm">
                    Você tem {qrCodes.filter(qr => qr.analytics.totalClicks === 0).length} QR codes sem cliques.
                    Considere compartilhá-los mais ativamente!
                  </p>
                </div>
              )}

              {recentQRCodes.length > 0 && (
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-semibold text-blue-800 mb-2">📈 Crescimento</h4>
                  <p className="text-blue-700 text-sm">
                    Você criou {recentQRCodes.length} QR codes nos últimos 30 dias.
                    Continue assim para expandir sua presença digital!
                  </p>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
} 