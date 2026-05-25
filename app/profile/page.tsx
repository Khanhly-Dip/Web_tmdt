'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context';
import { ordersAPI } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Header from '@/components/header';
import Footer from '@/components/footer';
import { User as UserIcon, LogOut } from 'lucide-react';

interface Order {
  id: string;
  total_Pay: number;
  total_Money_Dis: number;
  orderStatus: string;
  created_at: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const { isAuthenticated, user, updateProfile, logout } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });

  useEffect(() => {
    if (!isAuthenticated || !user) {
      router.push('/auth/login');
      return;
    }

    loadOrders();
  }, [isAuthenticated, user]);

  const loadOrders = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      if (!token) return;

      const response = await ordersAPI.getOrders(token, { limit: 10 });
      if (response.data) {
        const data = response.data as { items: Order[] };
        setOrders(data.items || []);
      }
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      await updateProfile(formData);
      setIsEditing(false);
      alert('Cập nhật thông tin thành công!');
    } catch (error) {
      alert('Lỗi khi cập nhật thông tin');
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <>
      <Header />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 mt-16">
          <h1 className="text-3xl font-bold mb-8">Hồ sơ cá nhân</h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Profile Section */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                    <UserIcon className="w-8 h-8 text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">{user.full_name}</h2>
                    <p className="text-gray-600">{user.email}</p>
                  </div>
                </div>

                {!isEditing ? (
                  <>
                    <div className="space-y-4 mb-6">
                      <div>
                        <label className="text-sm font-medium text-gray-700">
                          Họ và tên
                        </label>
                        <p className="text-gray-900">{user.full_name}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">
                          Email
                        </label>
                        <p className="text-gray-900">{user.email}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">
                          Điện thoại
                        </label>
                        <p className="text-gray-900">{user.phone || 'Chưa cập nhật'}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">
                          Địa chỉ
                        </label>
                        <p className="text-gray-900">{user.address || 'Chưa cập nhật'}</p>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">
                          Ngày tạo tài khoản
                        </label>
                        <p className="text-gray-900">
                          {new Date(user.created_at).toLocaleDateString('vi-VN')}
                        </p>
                      </div>
                    </div>

                    <Button onClick={() => setIsEditing(true)} variant="outline">
                      Chỉnh sửa thông tin
                    </Button>
                  </>
                ) : (
                  <>
                    <div className="space-y-4 mb-6">
                      <div>
                        <label className="text-sm font-medium text-gray-700 mb-1 block">
                          Họ và tên
                        </label>
                        <Input
                          type="text"
                          name="full_name"
                          value={formData.full_name}
                          onChange={handleChange}
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700 mb-1 block">
                          Điện thoại
                        </label>
                        <Input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="0912345678"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700 mb-1 block">
                          Địa chỉ
                        </label>
                        <textarea
                          name="address"
                          value={formData.address}
                          onChange={handleChange}
                          placeholder="Nhập địa chỉ của bạn"
                          className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          rows={3}
                        />
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <Button
                        onClick={handleSaveProfile}
                        disabled={isSaving}
                      >
                        {isSaving ? 'Đang lưu...' : 'Lưu thông tin'}
                      </Button>
                      <Button
                        onClick={() => setIsEditing(false)}
                        variant="outline"
                      >
                        Hủy
                      </Button>
                    </div>
                  </>
                )}
              </div>

              {/* Orders Section */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold mb-4">Lịch sử đơn hàng</h3>

                {isLoading ? (
                  <p className="text-gray-500">Đang tải...</p>
                ) : orders.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="border-b border-gray-200">
                        <tr>
                          <th className="text-left py-3 font-semibold text-gray-700">
                            Mã đơn
                          </th>
                          <th className="text-left py-3 font-semibold text-gray-700">
                            Ngày đặt
                          </th>
                          <th className="text-left py-3 font-semibold text-gray-700">
                            Tổng tiền
                          </th>
                          <th className="text-left py-3 font-semibold text-gray-700">
                            Trạng thái
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((order) => (
                          <tr 
                            key={order.id} 
                            className="border-b border-gray-200 hover:bg-gray-50 cursor-pointer"
                            onClick={() => router.push(`/orders/${order.id}`)}
                          >
                            <td className="py-3 text-blue-600 hover:underline">
                              #{order.id}
                            </td>
                            <td className="py-3">
                              {order.created_at ? new Date(order.created_at).toLocaleDateString('vi-VN') : 'N/A'}
                            </td>
                            <td className="py-3 font-semibold">
                              {new Intl.NumberFormat('vi-VN', {
                                style: 'currency',
                                currency: 'VND',
                              }).format(order.total_Pay)}
                            </td>
                            <td className="py-3">
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                  order.orderStatus === 'pending'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : order.orderStatus === 'confirmed'
                                    ? 'bg-blue-100 text-blue-800'
                                    : order.orderStatus === 'paid'
                                    ? 'bg-green-100 text-green-800'
                                    : order.orderStatus === 'shipping'
                                    ? 'bg-purple-100 text-purple-800'
                                    : order.orderStatus === 'delivered'
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-red-100 text-red-800'
                                }`}
                              >
                                {order.orderStatus === 'pending' && 'Đang xử lý'}
                                {order.orderStatus === 'confirmed' && 'Đã xác nhận'}
                                {order.orderStatus === 'paid' && 'Đã thanh toán'}
                                {order.orderStatus === 'shipping' && 'Đang giao'}
                                {order.orderStatus === 'delivered' && 'Đã giao'}
                                {order.orderStatus === 'cancelled' && 'Đã hủy'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-gray-500">Bạn chưa có đơn hàng nào</p>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold mb-4">Tài khoản</h3>
                <div className="space-y-3">
                  <Button
                    onClick={handleLogout}
                    variant="outline"
                    className="w-full gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    Đăng xuất
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
