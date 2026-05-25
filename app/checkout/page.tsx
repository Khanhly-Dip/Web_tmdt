'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context';
import { apiClient } from '@/lib/api';
import { Button } from '@/components/ui/button';
import Header from '@/components/header';
import Footer from '@/components/footer';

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

interface Address {
  addressId: number;
  email: string;
  fullName: string;
  phoneNumber: string;
  city: string;
  tower: string;
  villages: string;
  is_default: boolean;
}

type PaymentMethod = 'vnpay' | 'momo' | 'cod';

const SHIPPING_FEE = 40000; // 40,000 VND

export default function CheckoutPage() {
  const router = useRouter();
  const { isAuthenticated, token, user } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [defaultAddressId, setDefaultAddressId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [error, setError] = useState('');
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    fullName: user?.full_name || '',
    phoneNumber: user?.phone || '',
    city: '',
    tower: '',
    villages: ''
  });

  useEffect(() => {
    if (!isAuthenticated || !token) {
      router.push('/auth/login');
      return;
    }

    loadData();
  }, [isAuthenticated, token]);

  const loadData = async () => {
    try {
      const [cartRes, addressRes] = await Promise.all([
        apiClient.get<Cart>('/api/cart'),
        apiClient.get<{ addresses: Address[]; default_id: number | null }>('/api/addresses')
      ]);
      
      if (cartRes.data) {
        setCart(cartRes.data);
      }
      
      if (addressRes.data) {
        setAddresses(addressRes.data.addresses);
        setDefaultAddressId(addressRes.data.default_id);
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateAddress = async () => {
    try {
      await apiClient.post('/api/addresses', newAddress);
      await loadData();
      setShowNewAddress(false);
      setNewAddress({ fullName: '', phoneNumber: '', city: '', tower: '', villages: '' });
    } catch (error) {
      setError('Lỗi khi tạo địa chỉ');
    }
  };

  const calculateTotal = () => {
    if (!cart) return 0;
    return cart.total_price + SHIPPING_FEE;
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!defaultAddressId && !showNewAddress) {
      setError('Vui lòng chọn hoặc thêm địa chỉ giao hàng');
      return;
    }

    if (!cart || cart.items.length === 0) {
      setError('Giỏ hàng trống');
      return;
    }

    // Create address if needed
    let addressId = defaultAddressId;
    if (showNewAddress) {
      try {
        const res = await apiClient.post<Address>('/api/addresses', newAddress);
        if (res.data) {
          addressId = res.data.addressId;
        }
      } catch (err) {
        setError('Lỗi khi tạo địa chỉ giao hàng');
        return;
      }
    }

    setIsProcessing(true);

    try {
      const orderRes = await apiClient.post<{ id: string }>('/api/orders', {
        address_id: addressId,
      });

      if (!orderRes.data) {
        throw new Error(orderRes.error || 'Lỗi tạo đơn hàng');
      }

      const order = orderRes.data;

      // If COD, go to success page
      if (paymentMethod === 'cod') {
        router.push(`/checkout/success?order_id=${order.id}`);
        return;
      }

      // Get payment URL for VNPay/Momo
      const paymentRes = await apiClient.post<{ payment_url?: string }>(
        `/api/payments/orders/${order.id}/payment-url`,
        {
          payment_method: paymentMethod,
          amount: calculateTotal(),
        }
      );

      if (!paymentRes.data) {
        throw new Error(paymentRes.error || 'Lỗi khởi tạo thanh toán');
      }

      const paymentData = paymentRes.data;

      if (paymentData.payment_url) {
        window.location.href = paymentData.payment_url;
      } else {
        throw new Error('Không nhận được URL thanh toán');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi xử lý đơn hàng');
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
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

  if (!cart || cart.items.length === 0) {
    return (
      <>
        <Header />
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-500 mb-4">Giỏ hàng trống</p>
            <Button onClick={() => router.push('/products')}>
              Quay lại mua sắm
            </Button>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  const subtotal = cart?.original_price || 0;
  const discount = cart?.total_discount || 0;

  return (
    <>
      <Header />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 mt-16">
          <h1 className="text-3xl font-bold mb-8">Thanh toán</h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Checkout Form */}
            <div className="lg:col-span-2">
              <form onSubmit={handleCheckout} className="space-y-6">
                {error && (
                  <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded">
                    {error}
                  </div>
                )}

                {/* Shipping Address */}
                <div className="bg-white rounded-lg p-6 shadow-md">
                  <h3 className="text-lg font-semibold mb-4">Địa chỉ giao hàng</h3>
                  
                  {/* Existing Addresses */}
                  {addresses.length > 0 && (
                    <div className="space-y-3 mb-4">
                      {addresses.map((addr) => (
                        <label
                          key={addr.addressId}
                          className={`flex items-start gap-3 p-3 border rounded-lg cursor-pointer transition ${
                            defaultAddressId === addr.addressId ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <input
                            type="radio"
                            name="address"
                            checked={defaultAddressId === addr.addressId}
                            onChange={() => {
                              setDefaultAddressId(addr.addressId);
                              setShowNewAddress(false);
                            }}
                            className="mt-1"
                          />
                          <div className="flex-1">
                            <p className="font-semibold">{addr.fullName} - {addr.phoneNumber}</p>
                            <p className="text-gray-600 text-sm">
                              {addr.villages}, {addr.tower}, {addr.city}
                            </p>
                          </div>
                          {addr.is_default && (
                            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">Mặc định</span>
                          )}
                        </label>
                      ))}
                    </div>
                  )}

                  {/* Add New Address */}
                  <label className="flex items-center gap-2 cursor-pointer mb-4">
                    <input
                      type="radio"
                      name="address"
                      checked={showNewAddress}
                      onChange={() => {
                        setShowNewAddress(true);
                        setDefaultAddressId(null);
                      }}
                    />
                    <span>Thêm địa chỉ mới</span>
                  </label>

                  {showNewAddress && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">Họ tên *</label>
                        <input
                          type="text"
                          value={newAddress.fullName}
                          onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                          className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Số điện thoại *</label>
                        <input
                          type="tel"
                          value={newAddress.phoneNumber}
                          onChange={(e) => setNewAddress({ ...newAddress, phoneNumber: e.target.value })}
                          className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Tỉnh/Thành phố *</label>
                        <input
                          type="text"
                          value={newAddress.city}
                          onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                          className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Quận/Huyện *</label>
                        <input
                          type="text"
                          value={newAddress.tower}
                          onChange={(e) => setNewAddress({ ...newAddress, tower: e.target.value })}
                          className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium mb-1">Địa chỉ chi tiết (số nhà, đường...) *</label>
                        <input
                          type="text"
                          value={newAddress.villages}
                          onChange={(e) => setNewAddress({ ...newAddress, villages: e.target.value })}
                          className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Ví dụ: 123 Nguyễn Trãi, Phường 5"
                          required
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Payment Method */}
                <div className="bg-white rounded-lg p-6 shadow-md">
                  <h3 className="text-lg font-semibold mb-4">Phương thức thanh toán</h3>
                  <div className="space-y-3">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        value="cod"
                        checked={paymentMethod === 'cod'}
                        onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                        className="w-4 h-4"
                      />
                      <div>
                        <span>Thanh toán khi nhận hàng (COD)</span>
                        <p className="text-sm text-gray-500">Trả tiền mặt cho nhân viên giao hàng</p>
                      </div>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        value="vnpay"
                        checked={paymentMethod === 'vnpay'}
                        onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                        className="w-4 h-4"
                      />
                      <div>
                        <span>VNPay</span>
                        <p className="text-sm text-gray-500">Thanh toán qua cổng VNPay</p>
                      </div>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        value="momo"
                        checked={paymentMethod === 'momo'}
                        onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                        className="w-4 h-4"
                      />
                      <div>
                        <span>Momo</span>
                        <p className="text-sm text-gray-500">Thanh toán qua ví Momo</p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Order Items */}
                <div className="bg-white rounded-lg p-6 shadow-md">
                  <h3 className="text-lg font-semibold mb-4">Sản phẩm</h3>
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {cart.items.map((item) => {
                      const originalItemPrice = Number(item.productPrice);
                      const finalItemPrice = originalItemPrice * (100 - (item.productDiscount || 0)) / 100;
                      return (
                        <div key={item.cartId} className="flex justify-between text-gray-600 pb-3 border-b border-gray-200 last:border-b-0">
                          <div>
                            <span>{item.productName}</span>
                            <span className="text-gray-500 text-sm ml-2">x {item.cartsQuality}</span>
                          </div>
                          <div className="text-right">
                            {item.productDiscount > 0 && (
                              <span className="text-gray-400 line-through text-sm mr-2">
                                {formatCurrency(originalItemPrice * item.cartsQuality)}
                              </span>
                            )}
                            <span className="font-semibold">
                              {formatCurrency(finalItemPrice * item.cartsQuality)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={isProcessing}
                  size="lg"
                  className="w-full"
                >
                  {isProcessing ? 'Đang xử lý...' : paymentMethod === 'cod' ? 'Đặt hàng ngay' : 'Tiếp tục thanh toán'}
                </Button>
              </form>
            </div>

            {/* Order Summary - Updated with detailed breakdown */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-md p-6 sticky top-20">
                <h3 className="text-lg font-semibold mb-4">Tóm tắt đơn hàng</h3>

                <div className="space-y-3 mb-6 pb-6 border-b border-gray-200">
                  {/* Subtotal (before discount) */}
                  <div className="flex justify-between text-gray-600">
                    <span>Tổng tiền chưa giảm:</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                  
                  {/* Discount */}
                  {discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Giảm giá:</span>
                      <span>-{formatCurrency(discount)}</span>
                    </div>
                  )}
                  
                  {/* After discount */}
                  <div className="flex justify-between text-gray-600">
                    <span>Tạm tính:</span>
                    <span>{formatCurrency(cart.total_price)}</span>
                  </div>
                  
                  {/* Shipping fee */}
                  <div className="flex justify-between text-gray-600">
                    <span>Phí vận chuyển:</span>
                    <span className="font-semibold">{formatCurrency(SHIPPING_FEE)}</span>
                  </div>
                  
                  {/* Total */}
                  <div className="flex justify-between text-xl font-bold pt-2 border-t border-gray-200">
                    <span>Tổng cộng:</span>
                    <span className="text-blue-600">
                      {formatCurrency(calculateTotal())}
                    </span>
                  </div>
                </div>

                <p className="text-sm text-gray-500">
                  Bằng cách nhấn &quot;Đặt hàng&quot;, bạn đồng ý với các điều khoản dịch vụ và chính sách bảo mật của chúng tôi.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
