'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { ArrowLeft, Download, Copy, ExternalLink, BarChart3, Calendar, Eye } from 'lucide-react';
import { QRCode as QRCodeType } from '@/types';
import { getQRCodeById } from '@/lib/qr-codes';
import { LoadingSpinner } from '@/components/ui/loading';

export default function QRCodeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [qrCode, setQrCode] = useState<QRCodeType | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  const qrCodeId = params.id as string;

  useEffect(() => {
    if (qrCodeId) {
      loadQRCode();
    }
  }, [qrCodeId]);

  const loadQRCode = async () => {
    try {
      const code = await getQRCodeById(qrCodeId);
      if (!code) {
        toast.error('QR Code não encontrado');
        router.push('/dashboard');
        return;
      }

      // Check if user owns this QR code
      if (code.userId !== user?.uid) {
        toast.error('Acesso negado');
        router.push('/dashboard');
        return;
      }

      setQrCode(code);
    } catch (error) {
      toast.error('Erro ao carregar QR Code');
      console.error('Error loading QR code:', error);
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const downloadQRCode = async () => {
    if (!qrCode) return;

    setDownloading(true);
    try {
      const response = await fetch(`/api/qr-codes/${qrCode.id}`);
      const svgBlob = await response.blob();
      
      const url = window.URL.createObjectURL(svgBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${qrCode.name}-qr-code.svg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success('QR Code baixado com sucesso!');
    } catch (error) {
      toast.error('Erro ao baixar QR Code');
      console.error('Error downloading QR code:', error);
    } finally {
      setDownloading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copiado para a área de transferência!');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!qrCode) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            QR Code não encontrado
          </h2>
          <Button onClick={() => router.push('/dashboard')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar ao Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            onClick={() => router.push('/dashboard')}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{qrCode.name}</h1>
            <p className="text-gray-600 mt-1">
              Criado em {qrCode.createdAt.toLocaleDateString('pt-BR')}
            </p>
          </div>
        </div>
        
        <div className="flex space-x-2">
          <Button onClick={downloadQRCode} disabled={downloading}>
            {downloading ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                Baixando...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Baixar QR Code
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* QR Code Display */}
        <Card>
          <CardHeader>
            <CardTitle>QR Code</CardTitle>
            <CardDescription>
              Escaneie este QR code para acessar o link
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <div className="bg-white p-4 rounded-lg border inline-block">
              <img
                src={`/api/qr-codes/${qrCode.id}`}
                alt={`QR Code para ${qrCode.name}`}
                className="w-64 h-64"
              />
            </div>
            <div className="mt-4 space-y-2">
              <p className="text-sm text-gray-600 break-all">{qrCode.url}</p>
              <div className="flex justify-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(qrCode.url)}
                >
                  <Copy className="mr-2 h-4 w-4" />
                  Copiar URL
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(qrCode.url, '_blank')}
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Abrir Link
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Analytics */}
        <Card>
          <CardHeader>
            <CardTitle>Analytics</CardTitle>
            <CardDescription>
              Estatísticas de uso do QR code
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <BarChart3 className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-blue-900">
                  {qrCode.analytics.totalClicks}
                </div>
                <p className="text-sm text-blue-700">Total de Cliques</p>
              </div>
              
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <Eye className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-green-900">
                  {qrCode.analytics.uniqueClicks}
                </div>
                <p className="text-sm text-green-700">Cliques Únicos</p>
              </div>
            </div>

            {qrCode.analytics.lastClicked && (
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <Calendar className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                <div className="text-sm text-orange-700">
                  Último clique em {qrCode.analytics.lastClicked.toLocaleDateString('pt-BR')}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <h4 className="font-semibold">Informações do QR Code</h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Tipo:</span>
                  <Badge variant={qrCode.isDynamic ? 'default' : 'secondary'}>
                    {qrCode.isDynamic ? 'Dinâmico' : 'Estático'}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Criado em:</span>
                  <span>{qrCode.createdAt.toLocaleDateString('pt-BR')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Atualizado em:</span>
                  <span>{qrCode.updatedAt.toLocaleDateString('pt-BR')}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 