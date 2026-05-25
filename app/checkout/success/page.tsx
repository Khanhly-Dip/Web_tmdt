'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/header';
import Footer from '@/components/footer';
import { Button } from '@/components/ui/button';
import { CheckCircle } from 'lucide-react';
import { useAuth } from '@/lib/context';

export default function CheckoutSuccessPage() {
  const searchParams = useSearchParams();
  const { user, isAdmin } = useAuth();
  const [orderId, setOrderId] = useState<string | null>(null);

  useEffect(() => {
    setOrderId(searchParams.get('order_id'));
  }, [searchParams]);

  return (
    <>
      <Header />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-md mx-auto text-center">
            <div className="mb-6">
              <CheckCircle className="w-20 h-20 text-green-500 mx-auto" />
            </div>
            
            <h1 className="text-3xl font-bold mb-4">Đặt hàng thành công!</h1>
            
            <p className="text-gray-600 mb-6">
              Cảm ơn bạn đã đặt hàng. Chúng tôi sẽ xử lý đơn hàng của bạn trong thời gian sớm nhất.
            </p>
            
            {orderId && (
              <div className="bg-gray-100 rounded-lg p-4 mb-6">
                <p className="text-sm text-gray-600">Mã đơn hàng:</p>
                <p className="text-xl font-bold text-blue-600">{orderId}</p>
              </div>
            )}
            
            <div className="space-y-3">
              {isAdmin ? (
                // Admin: go to orders page to approve
                <Link href="/admin/orders" className="block">
                  <Button variant="outline" className="w-full">
                    Xem và phê duyệt đơn hàng
                  </Button>
                </Link>
              ) : (
                // Regular user: go to order history
                <Link href="/profile?tab=orders" className="block">
                  <Button variant="outline" className="w-full">
                    Xem đơn hàng của tôi
                  </Button>
                </Link>
              )}
              
              <Link href="/products" className="block">
                <Button className="w-full">
                  Tiếp tục mua sắm
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
