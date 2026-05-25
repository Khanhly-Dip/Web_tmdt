import type { Metadata } from 'next'
import { Analytics } from '@vercel/analytics/next'
import { AuthProvider } from '@/lib/context'
import { WishlistProvider } from '@/lib/wishlist-context';
import Chatbot from '@/components/chatbot';
import './globals.css'

export const metadata: Metadata = {
  title: 'Fashion Store - Thương mại điện tử thời trang',
  description: 'Mua sắm quần áo, giày dép, phụ kiện thời trang chất lượng cao',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="vi" className="bg-background">
      <body className="antialiased">
        <AuthProvider>
          <WishlistProvider>
            {children}
            <Chatbot />
          </WishlistProvider>
        </AuthProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
