'use client';

import { useAuth } from '@/lib/context';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AdminSidebar, AdminHeader } from '@/components/admin-sidebar';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import {
  Users,
  Package,
  ShoppingCart,
  DollarSign,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface DashboardStats {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  pendingOrders: number;
  usersGrowth: number;
  ordersGrowth: number;
  revenueGrowth: number;
}

interface RecentOrder {
  id: string;
  user_name: string;
  total_Pay: number;
  orderStatus: string;
  created_at: string;
}

export default function AdminDashboard() {
  const { user, isAdmin, isLoading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    usersGrowth: 0,
    ordersGrowth: 0,
    revenueGrowth: 0,
  });
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [period, setPeriod] = useState('month');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('auth_token');
        const [statsRes, ordersRes] = await Promise.all([
          fetch('http://localhost:8000/api/admin/dashboard/stats', {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch('http://localhost:8000/api/admin/orders?limit=5', {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats(statsData);
        }

        if (ordersRes.ok) {
          const ordersData = await ordersRes.json();
          setRecentOrders(ordersData.orders?.slice(0, 5) || []);
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (!isLoading && isAdmin) {
      fetchData();
    }
  }, [isLoading, isAdmin]);

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; icon: React.ReactNode }> = {
      pending: { variant: 'outline', icon: <Clock className="h-3 w-3" /> },
      confirmed: { variant: 'secondary', icon: <CheckCircle className="h-3 w-3" /> },
      paid: { variant: 'secondary', icon: <CheckCircle className="h-3 w-3" /> },
      shipping: { variant: 'default', icon: <Truck className="h-3 w-3" /> },
      delivered: { variant: 'default', icon: <CheckCircle className="h-3 w-3" /> },
      cancelled: { variant: 'destructive', icon: <XCircle className="h-3 w-3" /> },
    };
    const config = statusMap[status] || statusMap.pending;
    return (
      <Badge variant={config.variant} className="gap-1">
        {config.icon}
        {status === 'pending' && 'Chờ xác nhận'}
        {status === 'confirmed' && 'Đã xác nhận'}
        {status === 'paid' && 'Đã thanh toán'}
        {status === 'shipping' && 'Đang giao'}
        {status === 'delivered' && 'Đã giao'}
        {status === 'cancelled' && 'Đã hủy'}
      </Badge>
    );
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const statCards = [
    {
      title: 'Tổng người dùng',
      value: stats.totalUsers.toString(),
      change: stats.usersGrowth,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'Tổng sản phẩm',
      value: stats.totalProducts.toString(),
      change: 0,
      icon: Package,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'Tổng đơn hàng',
      value: stats.totalOrders.toString(),
      change: stats.ordersGrowth,
      icon: ShoppingCart,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    },
    {
      title: 'Doanh thu',
      value: formatCurrency(stats.totalRevenue),
      change: stats.revenueGrowth,
      icon: DollarSign,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-100',
    },
  ];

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
            {/* Page Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-muted-foreground">
                  Chào mừng, {user?.full_name}! Đây là tổng quan hệ thống.
                </p>
              </div>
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
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
              {statCards.map((stat) => (
                <Card key={stat.title}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      {stat.title}
                    </CardTitle>
                    <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                      <stat.icon className={`h-4 w-4 ${stat.color}`} />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stat.value}</div>
                    {stat.change !== 0 && (
                      <div className="flex items-center text-xs mt-1">
                        {stat.change > 0 ? (
                          <ArrowUpRight className="h-3 w-3 text-green-600 mr-1" />
                        ) : (
                          <ArrowDownRight className="h-3 w-3 text-red-600 mr-1" />
                        )}
                        <span className={stat.change > 0 ? 'text-green-600' : 'text-red-600'}>
                          {Math.abs(stat.change)}%
                        </span>
                        <span className="text-muted-foreground ml-1">so với kỳ trước</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Main Content Grid */}
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Recent Orders */}
              <Card className="lg:col-span-1">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Đơn hàng gần đây</CardTitle>
                    <CardDescription>
                      {stats.pendingOrders} đơn hàng đang chờ xử lý
                    </CardDescription>
                  </div>
                  <Link href="/admin/orders">
                    <Button variant="outline" size="sm">
                      Xem tất cả
                    </Button>
                  </Link>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <div className="text-center py-8 text-muted-foreground">
                      Đang tải...
                    </div>
                  ) : recentOrders.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      Chưa có đơn hàng nào
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {recentOrders.map((order) => (
                        <div
                          key={order.id}
                          className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                              <ShoppingCart className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium">#{order.id}</p>
                              <p className="text-sm text-muted-foreground">
                                {order.user_name || 'Khách hàng'}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">
                              {formatCurrency(Number(order.total_Pay))}
                            </p>
                            {getStatusBadge(order.orderStatus)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card className="lg:col-span-1">
                <CardHeader>
                  <CardTitle>Thao tác nhanh</CardTitle>
                  <CardDescription>
                    Truy cập nhanh các chức năng quản lý
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3">
                    <Link href="/admin/products/new">
                      <Button variant="outline" className="w-full justify-start h-auto py-4">
                        <Package className="h-5 w-5 mr-3 text-blue-600" />
                        <div className="text-left">
                          <p className="font-medium">Thêm sản phẩm mới</p>
                          <p className="text-xs text-muted-foreground">
                            Tạo sản phẩm mới cho cửa hàng
                          </p>
                        </div>
                      </Button>
                    </Link>
                    <Link href="/admin/orders?status=pending">
                      <Button variant="outline" className="w-full justify-start h-auto py-4">
                        <Clock className="h-5 w-5 mr-3 text-orange-600" />
                        <div className="text-left">
                          <p className="font-medium">Xác nhận đơn hàng</p>
                          <p className="text-xs text-muted-foreground">
                            {stats.pendingOrders} đơn hàng đang chờ
                          </p>
                        </div>
                      </Button>
                    </Link>
                    <Link href="/admin/users">
                      <Button variant="outline" className="w-full justify-start h-auto py-4">
                        <Users className="h-5 w-5 mr-3 text-green-600" />
                        <div className="text-left">
                          <p className="font-medium">Quản lý người dùng</p>
                          <p className="text-xs text-muted-foreground">
                            {stats.totalUsers} người dùng trong hệ thống
                          </p>
                        </div>
                      </Button>
                    </Link>
                    <Link href="/admin/stats">
                      <Button variant="outline" className="w-full justify-start h-auto py-4">
                        <TrendingUp className="h-5 w-5 mr-3 text-purple-600" />
                        <div className="text-left">
                          <p className="font-medium">Xem báo cáo</p>
                          <p className="text-xs text-muted-foreground">
                            Phân tích doanh thu và thống kê
                          </p>
                        </div>
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
