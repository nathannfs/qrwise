import { NextRequest, NextResponse } from 'next/server';
import QRCode from 'qrcode';
import { getQRCodeById, trackQRCodeClick } from '@/lib/qr-codes';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // Get QR code data
    const qrCode = await getQRCodeById(id);
    
    if (!qrCode) {
      return new NextResponse('QR Code not found', { status: 404 });
    }

    // Track the click
    await trackQRCodeClick(id);

    // Generate QR code as SVG
    const qrCodeSVG = await QRCode.toString(qrCode.url, {
      type: 'svg',
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    });

    // Return SVG with proper headers
    return new NextResponse(qrCodeSVG, {
      headers: {
        'Content-Type': 'image/svg+xml',
        'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
      },
    });
  } catch (error) {
    console.error('Error generating QR code:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
} 