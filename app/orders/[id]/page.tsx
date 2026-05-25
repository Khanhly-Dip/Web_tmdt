'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/lib/context';
import { ordersAPI } from '@/lib/api';
import { Button } from '@/components/ui/button';
import Header from '@/components/header';
import Footer from '@/components/footer';
import { ArrowLeft, MapPin, CreditCard, Package } from 'lucide-react';

interface OrderItem {
  id: number;
  productId: string;
  productPrice: number;
  productQuantity: number;
  productDiscount: number;
  productName: string;
  productImage: string;
}

interface PaymentInfo {
  id: number;
  amount: number;
  payment_method: string;
  transaction_code: string;
  status: string;
  created_at: string;
}

interface ShippingAddress {
  fullName: string;
  phoneNumber: string;
  city: string;
  tower: string;
  villages: string;
}

interface Order {
  id: string;
  email: string;
  addressId: number;
  totalQuality: number;
  total_Money_Dis: number;
  total_Pay: number;
  orderStatus: string;
  payment: string;
  created_at: string;
  items: OrderItem[];
  payment_info: PaymentInfo;
  shipping_address: ShippingAddress;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bgColor: string }> = {
  pending: { label: 'Đang xử lý', color: 'text-yellow-800', bgColor: 'bg-yellow-100' },
  confirmed: { label: 'Đã xác nhận', color: 'text-blue-800', bgColor: 'bg-blue-100' },
  paid: { label: 'Đã thanh toán', color: 'text-green-800', bgColor: 'bg-green-100' },
  shipping: { label: 'Đang giao hàng', color: 'text-purple-800', bgColor: 'bg-purple-100' },
  delivered: { label: 'Đã giao hàng', color: 'text-green-800', bgColor: 'bg-green-100' },
  cancelled: { label: 'Đã hủy', color: 'text-red-800', bgColor: 'bg-red-100' },
};

export default function OrderDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { isAuthenticated, token, user } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      router.push('/auth/login');
      return;
    }

    loadOrder();
  }, [isAuthenticated, token, params.id]);

  const loadOrder = async () => {
    try {
      const response = await ordersAPI.getOrder(token!, params.id as string);
      if (response.data) {
        setOrder(response.data as Order);
      }
    } catch (error) {
      console.error('Failed to load order:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusConfig = (status: string) => {
    return STATUS_CONFIG[status] || { label: status, color: 'text-gray-800', bgColor: 'bg-gray-100' };
  };

  if (isLoading) {
    return (
      <>
        <Header />
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p>Đang tải...</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  if (!order) {
    return (
      <>
        <Header />
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-500 mb-4">Không tìm thấy đơn hàng</p>
            <Button onClick={() => router.push('/profile')}>
              Quay lại trang hồ sơ
            </Button>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  const statusConfig = getStatusConfig(order.orderStatus);
  const totalDiscount = order.total_Money_Dis - order.total_Pay;

  return (
    <>
      <Header />
      <main className="flex-1 bg-gray-50">
        <div className="container mx-auto px-4 py-8 mt-16">
          {/* Back Button */}
          <Button
            onClick={() => router.push('/profile')}
            variant="ghost"
            className="mb-6 gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại
          </Button>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Order Header */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h1 className="text-2xl font-bold">Đơn hàng #{order.id}</h1>
                    <p className="text-gray-500 text-sm mt-1">
                      Đặt ngày: {formatDate(order.created_at)}
                    </p>
                  </div>
                  <span className={`px-4 py-2 rounded-full text-sm font-semibold ${statusConfig.bgColor} ${statusConfig.color}`}>
                    {statusConfig.label}
                  </span>
                </div>
              </div>

              {/* Order Items */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Package className="w-5 h-5 text-gray-600" />
                  <h2 className="text-lg font-semibold">Sản phẩm đã đặt</h2>
                </div>
                
                <div className="space-y-4">
                  {order.items?.map((item) => {
                    const originalPrice = item.productPrice;
                    const finalPrice = originalPrice * (100 - item.productDiscount) / 100;
                    const itemTotal = finalPrice * item.productQuantity;
                    
                    return (
                      <div key={item.id} className="flex gap-4 p-4 border border-gray-200 rounded-lg">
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
                        
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{item.productName}</h3>
                          <p className="text-sm text-gray-500 mt-1">Mã sản phẩm: {item.productId}</p>
                          <div className="flex items-center gap-4 mt-2 text-sm">
                            <span className="text-gray-600">
                              {item.productQuantity} x{' '}
                              {item.productDiscount > 0 ? (
                                <>
                                  <span className="line-through text-gray-400">
                                    {formatCurrency(originalPrice)}
                                  </span>
                                  <span className="text-red-600 ml-1">
                                    {formatCurrency(finalPrice)}
                                  </span>
                                </>
                              ) : (
                                formatCurrency(originalPrice)
                              )}
                            </span>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <p className="font-semibold text-gray-900">
                            {formatCurrency(itemTotal)}
                          </p>
                          {item.productDiscount > 0 && (
                            <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded mt-1 inline-block">
                              -{item.productDiscount}%
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Shipping Address */}
              {order.shipping_address && (
                <div className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <MapPin className="w-5 h-5 text-gray-600" />
                    <h2 className="text-lg font-semibold">Địa chỉ giao hàng</h2>
                  </div>
                  
                  <div className="text-gray-700">
                    <p className="font-semibold">{order.shipping_address.fullName}</p>
                    <p className="text-gray-600">{order.shipping_address.phoneNumber}</p>
                    <p className="text-gray-600 mt-1">
                      {order.shipping_address.villages}, {order.shipping_address.tower}, {order.shipping_address.city}
                    </p>
                  </div>
                </div>
              )}

              {/* Payment Info */}
              {order.payment_info && (
                <div className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <CreditCard className="w-5 h-5 text-gray-600" />
                    <h2 className="text-lg font-semibold">Thông tin thanh toán</h2>
                  </div>
                  
                  <div className="space-y-2 text-gray-700">
                    <div className="flex justify-between">
                      <span>Phương thức:</span>
                      <span className="font-medium">
                        {order.payment_info.payment_method.toUpperCase()}
                      </span>
                    </div>
                    {order.payment_info.transaction_code && (
                      <div className="flex justify-between">
                        <span>Mã giao dịch:</span>
                        <span className="font-medium">{order.payment_info.transaction_code}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Trạng thái thanh toán:</span>
                      <span className={`font-medium ${
                        order.payment_info.status === 'completed' ? 'text-green-600' :
                        order.payment_info.status === 'pending' ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>
                        {order.payment_info.status === 'completed' ? 'Đã thanh toán' :
                         order.payment_info.status === 'pending' ? 'Chờ thanh toán' :
                         'Thanh toán thất bại'}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Order Summary Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-md p-6 sticky top-20">
                <h2 className="text-lg font-semibold mb-4">Tóm tắt đơn hàng</h2>
                
                <div className="space-y-3 mb-6 pb-6 border-b border-gray-200">
                  <div className="flex justify-between text-gray-600">
                    <span>Tổng tiền chưa giảm:</span>
                    <span>{formatCurrency(order.total_Money_Dis)}</span>
                  </div>
                  
                  {totalDiscount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Giảm giá:</span>
                      <span>-{formatCurrency(totalDiscount)}</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between text-gray-600">
                    <span>Tạm tính:</span>
                    <span>{formatCurrency(order.total_Pay)}</span>
                  </div>
                  
                  <div className="flex justify-between text-gray-600">
                    <span>Phí vận chuyển:</span>
                    <span>{formatCurrency(0)}</span>
                  </div>
                  
                  <div className="flex justify-between text-xl font-bold pt-2 border-t border-gray-200">
                    <span>Tổng cộng:</span>
                    <span className="text-blue-600">
                      {formatCurrency(order.total_Pay)}
                    </span>
                  </div>
                </div>
                
                {/* Cancel Button - Only for pending orders */}
                {order.orderStatus === 'pending' && (
                  <Button
                    variant="outline"
                    className="w-full text-red-600 border-red-600 hover:bg-red-50"
                    onClick={async () => {
                      if (confirm('Bạn có chắc muốn hủy đơn hàng này?')) {
                        try {
                          await ordersAPI.cancelOrder(token!, order.id);
                          loadOrder();
                          alert('Đơn hàng đã được hủy');
                        } catch (error) {
                          alert('Không thể hủy đơn hàng');
                        }
                      }
                    }}
                  >
                    Hủy đơn hàng
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
