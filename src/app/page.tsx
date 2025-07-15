import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { QrCode, BarChart3, Palette, Zap, Shield, Globe } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <QrCode className="h-8 w-8 text-blue-600" />
            <span className="text-2xl font-bold text-gray-900">QRWise</span>
          </div>
          <div className="flex items-center space-x-4">
            <Link href="/login">
              <Button variant="ghost">Entrar</Button>
            </Link>
            <Link href="/register">
              <Button>Começar Grátis</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          QR Codes Inteligentes para
          <span className="text-blue-600"> Negócios Modernos</span>
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Crie QR codes personalizados com analytics avançados. Ideal para empresas, 
          eventos e marketing digital. Comece grátis hoje mesmo.
        </p>
        <div className="flex items-center justify-center space-x-4">
          <Link href="/register">
            <Button size="lg" className="text-lg px-8 py-3">
              Criar QR Code Grátis
            </Button>
          </Link>
          <Link href="#features">
            <Button variant="outline" size="lg" className="text-lg px-8 py-3">
              Ver Recursos
            </Button>
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="container mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
          Recursos Poderosos
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          <Card>
            <CardHeader>
              <BarChart3 className="h-12 w-12 text-blue-600 mb-4" />
              <CardTitle>Analytics Avançados</CardTitle>
              <CardDescription>
                Acompanhe cliques, localização, dispositivos e muito mais
              </CardDescription>
            </CardHeader>
          </Card>
          
          <Card>
            <CardHeader>
              <Palette className="h-12 w-12 text-green-600 mb-4" />
              <CardTitle>Personalização Total</CardTitle>
              <CardDescription>
                Cores customizadas, logos e estilos únicos para sua marca
              </CardDescription>
            </CardHeader>
          </Card>
          
          <Card>
            <CardHeader>
              <Zap className="h-12 w-12 text-purple-600 mb-4" />
              <CardTitle>QR Dinâmicos</CardTitle>
              <CardDescription>
                Edite o destino do link sem gerar um novo QR code
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
          Planos Simples e Transparentes
        </h2>
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Free Plan */}
          <Card className="relative">
            <CardHeader>
              <CardTitle className="text-xl">Gratuito</CardTitle>
              <div className="text-3xl font-bold">R$ 0</div>
              <CardDescription>Perfeito para começar</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                <li className="flex items-center">
                  <Shield className="h-4 w-4 text-green-600 mr-2" />
                  5 QR codes por mês
                </li>
                <li className="flex items-center">
                  <BarChart3 className="h-4 w-4 text-green-600 mr-2" />
                  Analytics básicos
                </li>
                <li className="flex items-center">
                  <Globe className="h-4 w-4 text-green-600 mr-2" />
                  Cores padrão
                </li>
              </ul>
              <Button className="w-full mt-6" variant="outline">
                Começar Grátis
              </Button>
            </CardContent>
          </Card>

          {/* Pro Plan */}
          <Card className="relative border-blue-500">
            <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-blue-500">
              Mais Popular
            </Badge>
            <CardHeader>
              <CardTitle className="text-xl">Pro</CardTitle>
              <div className="text-3xl font-bold">R$ 29</div>
              <CardDescription>Por mês</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                <li className="flex items-center">
                  <Shield className="h-4 w-4 text-green-600 mr-2" />
                  100 QR codes por mês
                </li>
                <li className="flex items-center">
                  <BarChart3 className="h-4 w-4 text-green-600 mr-2" />
                  Analytics avançados
                </li>
                <li className="flex items-center">
                  <Palette className="h-4 w-4 text-green-600 mr-2" />
                  Personalização total
                </li>
                <li className="flex items-center">
                  <Zap className="h-4 w-4 text-green-600 mr-2" />
                  QR dinâmicos
                </li>
                <li className="flex items-center">
                  <Globe className="h-4 w-4 text-green-600 mr-2" />
                  API completa
                </li>
              </ul>
              <Button className="w-full mt-6">
                Começar Pro
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-white">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <QrCode className="h-6 w-6 text-blue-600" />
              <span className="text-lg font-semibold text-gray-900">QRWise</span>
            </div>
            <div className="text-sm text-gray-600">
              © 2024 QRWise. Todos os direitos reservados.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
