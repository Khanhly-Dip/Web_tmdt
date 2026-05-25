'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/context';
import { apiClient } from '@/lib/api';
import { Button } from '@/components/ui/button';
import Header from '@/components/header';
import Footer from '@/components/footer';
import { Trash2, ShoppingCart, ArrowLeft } from 'lucide-react';

interface CartItem {
  cartId: number;
  product_id: string;
  cartsQuality: number;
  cartPrice: string;
  productName: string;
  productPrice: string;
  productImage?: string;
  productDiscount: number;
}

interface Cart {
  items: CartItem[];
  total_items: number;
  original_price: number;
  total_discount: number;
  total_price: number;
}

export default function CartPage() {
  const router = useRouter();
  const { isAuthenticated, token, user } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState<number | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      router.push('/auth/login');
      return;
    }

    loadCart();
  }, [isAuthenticated, token]);

  const loadCart = async () => {
    try {
      const response = await apiClient.get<Cart>('/api/cart');
      if (response.data) {
        setCart(response.data);
      }
    } catch (error) {
      console.error('Failed to load cart:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateQuantity = async (productId: string, newQuantity: number) => {
    if (newQuantity < 1) return;

    setIsUpdating(parseInt(productId));
    try {
      await apiClient.put(`/api/cart/${productId}`, { quantity: newQuantity });
      loadCart();
    } catch (error) {
      alert('Lỗi khi cập nhật giỏ hàng');
      console.error(error);
    } finally {
      setIsUpdating(null);
    }
  };

  const handleRemoveItem = async (productId: string) => {
    try {
      await apiClient.delete(`/api/cart/${productId}`);
      loadCart();
    } catch (error) {
      alert('Lỗi khi xóa sản phẩm');
      console.error(error);
    }
  };

  if (isLoading) {
    return (
      <>
        <Header />
        <div className="min-h-screen flex items-center justify-center">
          Đang tải...
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 mt-16 mt-10">
          <div className="flex items-center gap-2 mb-8">
            <ShoppingCart className="w-6 h-6" />
            <h1 className="text-3xl font-bold">Giỏ hàng</h1>
          </div>

          {!cart || cart.items.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 mb-4">Giỏ hàng của bạn trống</p>
              <Link href="/products">
                <Button>Tiếp tục mua sắm</Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Cart Items */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-lg shadow-md overflow-hidden">
                  {cart.items.map((item) => (
                    <div
                      key={item.cartId}
                      className="p-4 border-b border-gray-200 flex gap-4 last:border-b-0"
                    >
                      {/* Image */}
                      <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                        {item.productImage ? (
                          <img
                            src={item.productImage}
                            alt={item.productName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                            Không có ảnh
                          </div>
                        )}
                      </div>

                      {/* Details */}
                      <div className="flex-1">
                        <Link href={`/products/${item.product_id}`}>
                          <h3 className="font-semibold text-gray-900 hover:text-blue-600">
                            {item.productName}
                          </h3>
                        </Link>
                        <div className="flex items-center gap-2 mt-1">
                          {item.productDiscount > 0 && (
                            <span className="text-gray-400 line-through text-sm">
                              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(item.productPrice))}
                            </span>
                          )}
                          <span className={`text-gray-600 text-sm ${item.productDiscount > 0 ? 'text-red-600 font-semibold' : ''}`}>
                            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(item.productPrice) * (100 - item.productDiscount) / 100)}
                          </span>
                          {item.productDiscount > 0 && (
                            <span className="text-xs bg-red-100 text-red-600 px-1 rounded">
                              -{item.productDiscount}%
                            </span>
                          )}
                        </div>
                        <p className="text-gray-500 text-sm">x {item.cartsQuality}</p>

                        {/* Quantity Controls */}
                        <div className="mt-3 flex items-center gap-2">
                          <button
                            onClick={() =>
                              handleUpdateQuantity(item.product_id, item.cartsQuality - 1)
                            }
                            disabled={isUpdating === item.cartId}
                            className="px-2 py-1 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50"
                          >
                            -
                          </button>
                          <span className="px-3 py-1 bg-gray-100 rounded">
                            {item.cartsQuality}
                          </span>
                          <button
                            onClick={() =>
                              handleUpdateQuantity(item.product_id, item.cartsQuality + 1)
                            }
                            disabled={isUpdating === item.cartId}
                            className="px-2 py-1 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Price & Remove */}
                      <div className="text-right flex flex-col items-end justify-between">
                        <p className="font-semibold text-gray-900">
                          {new Intl.NumberFormat('vi-VN', {
                            style: 'currency',
                            currency: 'VND',
                          }).format(Number(item.cartPrice))}
                        </p>
                        <button
                          onClick={() => handleRemoveItem(item.product_id)}
                          className="text-red-600 hover:text-red-700 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-semibold mb-4">Tóm tắt đơn hàng</h3>

                  <div className="space-y-3 mb-6 pb-6 border-b border-gray-200">
                    <div className="flex justify-between text-gray-600">
                      <span>Số lượng sản phẩm:</span>
                      <span>{cart.total_items}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Tổng tiền chưa giảm:</span>
                      <span>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(cart.original_price)}</span>
                    </div>
                    {cart.total_discount > 0 && (
                      <div className="flex justify-between text-green-600">
                        <span>Giảm giá:</span>
                        <span>-{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(cart.total_discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-lg font-semibold">
                      <span>Tổng tiền:</span>
                      <span className="text-blue-800">
                        {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(cart.total_price)}
                      </span>
                    </div>
                  </div>

                  <Link href="/checkout" className="block w-full">
                    <Button size="lg" className="w-full">
                      Tiến hành thanh toán
                    </Button>
                  </Link>

                  <Link href="/products" className="block w-full mt-3">
                    <Button variant="outline" className="w-full">
                      Tiếp tục mua sắm
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
