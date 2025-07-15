import Link from 'next/link';
import { QrCode } from 'lucide-react';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center space-x-2">
            <QrCode className="h-8 w-8 text-blue-600" />
            <span className="text-2xl font-bold text-gray-900">QRWise</span>
          </Link>
        </div>
        
        {/* Auth Form */}
        {children}
        
        {/* Footer */}
        <div className="text-center mt-8 text-sm text-gray-600">
          <Link href="/" className="hover:text-blue-600">
            ← Voltar para o início
          </Link>
        </div>
      </div>
    </div>
  );
} 