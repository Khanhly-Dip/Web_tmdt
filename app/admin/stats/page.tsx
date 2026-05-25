'use client';

import { useAuth } from '@/lib/context';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AdminSidebar, AdminHeader } from '@/components/admin-sidebar';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  Calendar,
  Download,
} from 'lucide-react';

interface ChartData {
  date: string;
  revenue: number;
  orders: number;
}

interface StatsData {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  pendingOrders: number;
  periodRevenue: number;
  usersGrowth: number;
  ordersGrowth: number;
  revenueGrowth: number;
}

interface OrderStats {
  total: number;
  pending: number;
  confirmed: number;
  paid: number;
  shipping: number;
  delivered: number;
  cancelled: number;
  total_revenue: number;
}

export default function AdminStatsPage() {
  const { isAdmin, isLoading } = useAuth();
  const router = useRouter();
  const [period, setPeriod] = useState('month');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<StatsData | null>(null);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [orderStats, setOrderStats] = useState<OrderStats | null>(null);

  useEffect(() => {
    if (!isLoading && !isAdmin) {
      router.push('/');
    }
  }, [isLoading, isAdmin, router]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('auth_token');
      const [statsRes, chartRes, orderRes] = await Promise.all([
        fetch(`http://localhost:8000/api/admin/dashboard/stats?period=${period}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`http://localhost:8000/api/admin/dashboard/chart?period=${period}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch('http://localhost:8000/api/admin/orders/stats/summary', {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (statsRes.ok) setStats(await statsRes.json());
      if (chartRes.ok) {
        const data = await chartRes.json();
        setChartData(data.data || []);
      }
      if (orderRes.ok) setOrderStats(await orderRes.json());
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isLoading && isAdmin) {
      fetchData();
    }
  }, [isLoading, isAdmin, period]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('vi-VN').format(num);
  };

  const maxRevenue = chartData.length > 0 ? Math.max(...chartData.map(d => d.revenue)) : 0;

  const exportReport = () => {
    const reportContent = `
BÁO CÁO THỐNG KÊ
==================
Kỳ báo cáo: ${period === 'week' ? 'Tuần' : period === 'month' ? 'Tháng' : period === 'quarter' ? 'Quý' : 'Năm'}
Ngày xuất: ${new Date().toLocaleString('vi-VN')}

TỔNG QUAN
----------
Tổng người dùng: ${formatNumber(stats?.totalUsers || 0)}
Tổng sản phẩm: ${formatNumber(stats?.totalProducts || 0)}
Tổng đơn hàng: ${formatNumber(stats?.totalOrders || 0)}
Tổng doanh thu: ${formatCurrency(stats?.totalRevenue || 0)}

ĐƠN HÀNG THEO TRẠNG THÁI
-------------------------
Đang chờ xác nhận: ${orderStats?.pending || 0}
Đã xác nhận: ${orderStats?.confirmed || 0}
Đang giao hàng: ${orderStats?.shipped || 0}
Đã giao hàng: ${orderStats?.delivered || 0}
Đã hủy: ${orderStats?.cancelled || 0}

BIỂU ĐỒ DOANH THU
------------------
${chartData.map(d => `${d.date}: ${formatCurrency(d.revenue)} (${d.orders} đơn)`).join('\n')}
`;

    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report-${period}-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return null;
  }

  return (
    <SidebarProvider defaultOpen>
      <div className="flex h-screen w-full bg-gray-50/50">
        <AdminSidebar />
        <SidebarInset className="flex flex-col">
          <AdminHeader />
          <main className="flex-1 overflow-auto p-6">
            <div className="space-y-6">
              {/* Page Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Báo cáo thống kê</h1>
                  <p className="text-muted-foreground">
                    Theo dõi doanh thu và hoạt động của cửa hàng
                  </p>
                </div>
                <div className="flex gap-2">
                  <Select value={period} onValueChange={setPeriod}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Chọn thời gian" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="week">Tuần này</SelectItem>
                      <SelectItem value="month">Tháng này</SelectItem>
                      <SelectItem value="quarter">Quý này</SelectItem>
                      <SelectItem value="year">Năm này</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="outline" onClick={exportReport}>
                    <Download className="h-4 w-4 mr-2" />
                    Xuất báo cáo
                  </Button>
                </div>
              </div>

              {/* Summary Cards */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Tổng doanh thu
                    </CardTitle>
                    <DollarSign className="h-4 w-4 text-emerald-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {loading ? '...' : formatCurrency(stats?.totalRevenue || 0)}
                    </div>
                    <div className="flex items-center text-xs mt-1">
                      {stats && stats.revenueGrowth !== 0 && (
                        <>
                          {stats.revenueGrowth > 0 ? (
                            <TrendingUp className="h-3 w-3 text-green-600 mr-1" />
                          ) : (
                            <TrendingDown className="h-3 w-3 text-red-600 mr-1" />
                          )}
                          <span className={stats.revenueGrowth > 0 ? 'text-green-600' : 'text-red-600'}>
                            {Math.abs(stats.revenueGrowth)}%
                          </span>
                          <span className="text-muted-foreground ml-1">so với kỳ trước</span>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Tổng đơn hàng
                    </CardTitle>
                    <ShoppingCart className="h-4 w-4 text-orange-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {loading ? '...' : formatNumber(stats?.totalOrders || 0)}
                    </div>
                    <div className="flex items-center text-xs mt-1">
                      {stats && stats.ordersGrowth !== 0 && (
                        <>
                          {stats.ordersGrowth > 0 ? (
                            <TrendingUp className="h-3 w-3 text-green-600 mr-1" />
                          ) : (
                            <TrendingDown className="h-3 w-3 text-red-600 mr-1" />
                          )}
                          <span className={stats.ordersGrowth > 0 ? 'text-green-600' : 'text-red-600'}>
                            {Math.abs(stats.ordersGrowth)}%
                          </span>
                          <span className="text-muted-foreground ml-1">so với kỳ trước</span>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Tổng người dùng
                    </CardTitle>
                    <Users className="h-4 w-4 text-blue-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {loading ? '...' : formatNumber(stats?.totalUsers || 0)}
                    </div>
                    <div className="flex items-center text-xs mt-1">
                      {stats && stats.usersGrowth !== 0 && (
                        <>
                          {stats.usersGrowth > 0 ? (
                            <TrendingUp className="h-3 w-3 text-green-600 mr-1" />
                          ) : (
                            <TrendingDown className="h-3 w-3 text-red-600 mr-1" />
                          )}
                          <span className={stats.usersGrowth > 0 ? 'text-green-600' : 'text-red-600'}>
                            {Math.abs(stats.usersGrowth)}%
                          </span>
                          <span className="text-muted-foreground ml-1">so với kỳ trước</span>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Tổng sản phẩm
                    </CardTitle>
                    <Package className="h-4 w-4 text-purple-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {loading ? '...' : formatNumber(stats?.totalProducts || 0)}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Sản phẩm trong cửa hàng
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Revenue Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Doanh thu theo thời gian
                  </CardTitle>
                  <CardDescription>
                    Biểu đồ doanh thu trong kỳ {period === 'week' ? 'tuần' : period === 'month' ? 'tháng' : period === 'quarter' ? 'quý' : 'năm'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                      Đang tải...
                    </div>
                  ) : chartData.length === 0 ? (
                    <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                      Chưa có dữ liệu doanh thu
                    </div>
                  ) : (
                    <div className="h-[300px] flex items-end gap-2">
                      {chartData.map((item, index) => (
                        <div key={index} className="flex-1 flex flex-col items-center gap-2">
                          <div className="w-full flex flex-col items-center">
                            <span className="text-xs font-medium mb-1">
                              {formatCurrency(item.revenue)}
                            </span>
                            <div
                              className="w-full bg-gradient-to-t from-primary to-primary/60 rounded-t-md transition-all"
                              style={{
                                height: `${maxRevenue > 0 ? (item.revenue / maxRevenue) * 200 : 0}px`,
                                minHeight: item.revenue > 0 ? '4px' : '0',
                              }}
                              title={`${item.date}: ${formatCurrency(item.revenue)} (${item.orders} đơn)`}
                            />
                          </div>
                          <span className="text-xs text-muted-foreground truncate max-w-full">
                            {item.date.split('-').slice(1).join('/')}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Order Stats */}
              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ShoppingCart className="h-5 w-5" />
                      Tình trạng đơn hàng
                    </CardTitle>
                    <CardDescription>
                      Thống kê đơn hàng theo trạng thái
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {loading ? (
                      <div className="text-center py-8 text-muted-foreground">Đang tải...</div>
                    ) : (
                      <div className="space-y-4">
                        {[
                          { label: 'Chờ xác nhận', value: orderStats?.pending || 0, color: 'bg-orange-500' },
                          { label: 'Đã xác nhận', value: orderStats?.confirmed || 0, color: 'bg-blue-500' },
                          { label: 'Đã thanh toán', value: orderStats?.paid || 0, color: 'bg-teal-500' },
                          { label: 'Đang giao hàng', value: orderStats?.shipping || 0, color: 'bg-purple-500' },
                          { label: 'Đã giao hàng', value: orderStats?.delivered || 0, color: 'bg-green-500' },
                          { label: 'Đã hủy', value: orderStats?.cancelled || 0, color: 'bg-red-500' },
                        ].map((item) => (
                          <div key={item.label} className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`h-3 w-3 rounded-full ${item.color}`} />
                              <span>{item.label}</span>
                            </div>
                            <span className="font-semibold">{formatNumber(item.value)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <DollarSign className="h-5 w-5" />
                      Tổng kết
                    </CardTitle>
                    <CardDescription>
                      Thông tin tổng quan
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground mb-1">Doanh thu kỳ này</p>
                        <p className="text-3xl font-bold text-emerald-600">
                          {loading ? '...' : formatCurrency(stats?.periodRevenue || 0)}
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-center">
                        <div className="p-4 bg-muted rounded-lg">
                          <p className="text-2xl font-bold">{formatNumber(orderStats?.total || 0)}</p>
                          <p className="text-sm text-muted-foreground">Tổng đơn</p>
                        </div>
                        <div className="p-4 bg-muted rounded-lg">
                          <p className="text-2xl font-bold">{formatNumber(orderStats?.delivered || 0)}</p>
                          <p className="text-sm text-muted-foreground">Đã giao</p>
                        </div>
                        <div className="p-4 bg-muted rounded-lg">
                          <p className="text-2xl font-bold">{formatNumber(orderStats?.pending || 0)}</p>
                          <p className="text-sm text-muted-foreground">Chờ xử lý</p>
                        </div>
                        <div className="p-4 bg-muted rounded-lg">
                          <p className="text-2xl font-bold">{formatNumber(orderStats?.cancelled || 0)}</p>
                          <p className="text-sm text-muted-foreground">Đã hủy</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
