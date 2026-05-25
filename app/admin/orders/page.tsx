'use client';

import React from 'react';
import { useAuth } from '@/lib/context';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AdminSidebar, AdminHeader } from '@/components/admin-sidebar';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Clock,
  CheckCircle,
  Truck,
  Package,
  XCircle,
  Eye,
  Search,
  Loader2,
  FileText,
  Download,
  CreditCard,
  MapPin,
} from 'lucide-react';

interface OrderItem {
  id: number;
  productId: string;
  productName: string;
  productImage: string | null;
  productPrice: number;
  productQuantity: number;
  productDiscount: number;
}

interface PaymentInfo {
  id: number;
  method: string;
  status: string;
  amount: number;
  transaction_code: string | null;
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
  user_name: string;
  user_phone: string | null;
  addressId: number | null;
  shipping_address: string | null;
  total_Money_Dis: number;
  total_Pay: number;
  orderStatus: string;
  payment_method: string | null;
  payment: PaymentInfo | null;
  totalQuality: number;
  items_count: number;
  created_at: string;
}

interface OrderDetail extends Order {
  items: OrderItem[];
}

const statusConfig: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline'; icon: React.ReactNode; color: string }> = {
  pending: { label: 'Chờ xác nhận', variant: 'outline', icon: <Clock className="h-3 w-3" />, color: 'text-orange-600' },
  confirmed: { label: 'Đã xác nhận', variant: 'secondary', icon: <CheckCircle className="h-3 w-3" />, color: 'text-blue-600' },
  paid: { label: 'Đã thanh toán', variant: 'secondary', icon: <CreditCard className="h-3 w-3" />, color: 'text-green-600' },
  shipping: { label: 'Đang giao', variant: 'default', icon: <Truck className="h-3 w-3" />, color: 'text-purple-600' },
  delivered: { label: 'Đã giao', variant: 'default', icon: <Package className="h-3 w-3" />, color: 'text-green-600' },
  cancelled: { label: 'Đã hủy', variant: 'destructive', icon: <XCircle className="h-3 w-3" />, color: 'text-red-600' },
};

export default function AdminOrdersPage() {
  const { isAdmin, isLoading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);

  // Detail dialog
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<OrderDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const limit = 10;

  useEffect(() => {
    if (!isLoading && !isAdmin) {
      router.push('/');
    }
  }, [isLoading, isAdmin, router]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('auth_token');
      const params = new URLSearchParams({
        skip: ((page - 1) * limit).toString(),
        limit: limit.toString(),
      });
      if (statusFilter && statusFilter !== 'all') params.append('status', statusFilter);
      if (searchTerm) params.append('search', searchTerm);

      const response = await fetch(`http://localhost:8000/api/admin/orders?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setOrders(data.orders || []);
        setTotalOrders(data.total || 0);
        setTotalPages(Math.ceil((data.total || 0) / limit));
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isLoading && isAdmin) {
      fetchOrders();
    }
  }, [isLoading, isAdmin, page, statusFilter, searchTerm]);

  const fetchOrderDetail = async (orderId: string) => {
    setLoadingDetail(true);
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`http://localhost:8000/api/admin/orders/${orderId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setSelectedOrder(data);
      }
    } catch (error) {
      console.error('Failed to fetch order detail:', error);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleUpdateStatus = async (orderId: string, newStatus: string, endpoint: string = 'status') => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`http://localhost:8000/api/admin/orders/${orderId}/${endpoint}`, {
        method: endpoint === 'status' ? 'PUT' : 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: endpoint === 'status' ? JSON.stringify({ status: newStatus }) : undefined,
      });

      if (response.ok) {
        fetchOrders();
        if (selectedOrder && selectedOrder.id === orderId) {
          fetchOrderDetail(orderId);
        }
      }
    } catch (error) {
      console.error('Failed to update order status:', error);
    }
  };

  const openDetailDialog = (order: Order) => {
    fetchOrderDetail(order.id);
    setIsDetailOpen(true);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString('vi-VN');
  };

  const getNextStatus = (currentStatus: string) => {
    const statusFlow: Record<string, { status: string; endpoint: string }> = {
      pending: { status: 'confirmed', endpoint: 'confirm' },
      confirmed: { status: 'shipping', endpoint: 'ship' },
      paid: { status: 'shipping', endpoint: 'ship' },
      shipping: { status: 'delivered', endpoint: 'deliver' },
    };
    return statusFlow[currentStatus];
  };

  const getNextStatusLabel = (currentStatus: string) => {
    const labels: Record<string, string> = {
      pending: 'Xác nhận',
      confirmed: 'Giao hàng',
      paid: 'Giao hàng',
      shipping: 'Đã giao',
    };
    return labels[currentStatus];
  };

  const filteredOrders = orders.filter(order =>
    order.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
                  <h1 className="text-2xl font-bold text-gray-900">Quản lý đơn hàng</h1>
                  <p className="text-muted-foreground">
                    Theo dõi và xử lý đơn hàng từ khách hàng
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    Tổng: {totalOrders} đơn hàng
                  </span>
                </div>
              </div>

              {/* Filters */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex flex-col md:flex-row gap-4">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Tìm kiếm theo mã đơn, tên khách hàng, email..."
                        value={searchTerm}
                        onChange={(e) => {
                          setSearchTerm(e.target.value);
                          setPage(1);
                        }}
                        className="w-full pl-10 pr-4 py-2 border rounded-lg"
                      />
                    </div>
                    <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Trạng thái" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tất cả</SelectItem>
                        <SelectItem value="pending">Chờ xác nhận</SelectItem>
                        <SelectItem value="confirmed">Đã xác nhận</SelectItem>
                        <SelectItem value="paid">Đã thanh toán</SelectItem>
                        <SelectItem value="shipping">Đang giao</SelectItem>
                        <SelectItem value="delivered">Đã giao</SelectItem>
                        <SelectItem value="cancelled">Đã hủy</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              {/* Orders Table */}
              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[120px]">Mã đơn</TableHead>
                        <TableHead>Khách hàng</TableHead>
                        <TableHead>Tổng tiền</TableHead>
                        <TableHead>Trạng thái</TableHead>
                        <TableHead>Ngày đặt</TableHead>
                        <TableHead className="text-right">Hành động</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {loading ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8">
                            <Loader2 className="h-8 w-8 animate-spin mx-auto" />
                          </TableCell>
                        </TableRow>
                      ) : filteredOrders.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                            Không tìm thấy đơn hàng nào
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredOrders.map((order) => {
                          const config = statusConfig[order.orderStatus] || statusConfig.pending;
                          return (
                            <TableRow key={order.id}>
                              <TableCell>
                                <span className="font-medium">#{order.id}</span>
                              </TableCell>
                              <TableCell>
                                <div>
                                  <div className="font-medium">{order.user_name}</div>
                                  <div className="text-sm text-muted-foreground">{order.email}</div>
                                </div>
                              </TableCell>
                              <TableCell className="font-medium">
                                {formatCurrency(order.total_Pay)}
                              </TableCell>
                              <TableCell>
                                <Badge variant={config.variant} className="gap-1">
                                  {config.icon}
                                  {config.label}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-muted-foreground">
                                {formatDate(order.created_at)}
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end gap-2">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => openDetailDialog(order)}
                                    title="Xem chi tiết"
                                  >
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                  {order.orderStatus !== 'delivered' && order.orderStatus !== 'cancelled' && getNextStatus(order.orderStatus) && (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => {
                                        const next = getNextStatus(order.orderStatus);
                                        if (next) {
                                          handleUpdateStatus(order.id, next.status, next.endpoint);
                                        }
                                      }}
                                    >
                                      {getNextStatusLabel(order.orderStatus)}
                                    </Button>
                                  )}
                                  {order.orderStatus === 'pending' && (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="text-destructive hover:text-destructive"
                                      onClick={() => handleUpdateStatus(order.id, 'cancelled', 'cancel')}
                                    >
                                      Hủy
                                    </Button>
                                  )}
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    Trước
                  </Button>
                  <span className="flex items-center px-4 text-sm">
                    Trang {page} / {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                  >
                    Sau
                  </Button>
                </div>
              )}
            </div>
          </main>
        </SidebarInset>
      </div>

      {/* Order Detail Dialog */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Chi tiết đơn hàng #{selectedOrder?.id}
            </DialogTitle>
            <DialogDescription>
              Thông tin chi tiết về đơn hàng
            </DialogDescription>
          </DialogHeader>

          {loadingDetail ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : selectedOrder ? (
            <div className="space-y-6">
              {/* Order Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Khách hàng</p>
                  <p className="font-medium">{selectedOrder.user_name}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{selectedOrder.email}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Số điện thoại</p>
                  <p className="font-medium">{selectedOrder.user_phone || 'N/A'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Ngày đặt</p>
                  <p className="font-medium">{formatDate(selectedOrder.created_at)}</p>
                </div>
              </div>

              {/* Shipping Address */}
              {selectedOrder.shipping_address && (
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="h-4 w-4 text-gray-600" />
                    <span className="font-medium">Địa chỉ giao hàng</span>
                  </div>
                  <p className="font-medium">{selectedOrder.shipping_address.fullName} - {selectedOrder.shipping_address.phoneNumber}</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedOrder.shipping_address.villages}, {selectedOrder.shipping_address.tower}, {selectedOrder.shipping_address.city}
                  </p>
                </div>
              )}

              {/* Status */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2">
                  {statusConfig[selectedOrder.orderStatus] && (
                    <>
                      {React.cloneElement(statusConfig[selectedOrder.orderStatus].icon as React.ReactElement, { className: `h-5 w-5 ${statusConfig[selectedOrder.orderStatus].color}` })}
                      <span className="font-medium">
                        {statusConfig[selectedOrder.orderStatus].label}
                      </span>
                    </>
                  )}
                </div>
                <div className="flex gap-2">
                  {selectedOrder.orderStatus !== 'delivered' && selectedOrder.orderStatus !== 'cancelled' && getNextStatus(selectedOrder.orderStatus) && (
                    <>
                      <Button
                        size="sm"
                        onClick={() => {
                          const next = getNextStatus(selectedOrder.orderStatus);
                          if (next) {
                            handleUpdateStatus(selectedOrder.id, next.status, next.endpoint);
                          }
                        }}
                      >
                        {getNextStatusLabel(selectedOrder.orderStatus)}
                      </Button>
                      {selectedOrder.orderStatus === 'pending' && (
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleUpdateStatus(selectedOrder.id, 'cancelled', 'cancel')}
                        >
                          Hủy đơn
                        </Button>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Order Items */}
              <div className="space-y-4">
                <h3 className="font-medium">Sản phẩm ({selectedOrder.items?.length || 0})</h3>
                <div className="border rounded-lg divide-y">
                  {selectedOrder.items?.map((item) => {
                    const originalPrice = item.productPrice;
                    const finalPrice = originalPrice * (100 - item.productDiscount) / 100;
                    const itemTotal = finalPrice * item.productQuantity;
                    
                    return (
                      <div key={item.id} className="flex items-center gap-4 p-4">
                        <div className="h-16 w-16 rounded-md bg-gray-100 flex items-center justify-center overflow-hidden">
                          {item.productImage ? (
                            <img src={item.productImage} alt={item.productName} className="h-full w-full object-cover" />
                          ) : (
                            <Package className="h-6 w-6 text-gray-400" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{item.productName}</p>
                          <p className="text-sm text-muted-foreground">Mã: {item.productId}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-sm text-muted-foreground">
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
                            {item.productDiscount > 0 && (
                              <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded">
                                -{item.productDiscount}%
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{formatCurrency(itemTotal)}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Payment Info */}
              {selectedOrder.payment && (
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <CreditCard className="h-4 w-4 text-gray-600" />
                    <span className="font-medium">Thông tin thanh toán</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Phương thức: </span>
                      <span className="font-medium uppercase">{selectedOrder.payment.method}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Trạng thái: </span>
                      <Badge variant={selectedOrder.payment.status === 'completed' ? 'default' : 'secondary'}>
                        {selectedOrder.payment.status === 'completed' ? 'Đã thanh toán' : 
                         selectedOrder.payment.status === 'pending' ? 'Chờ thanh toán' : 'Thất bại'}
                      </Badge>
                    </div>
                    {selectedOrder.payment.transaction_code && (
                      <div className="col-span-2">
                        <span className="text-muted-foreground">Mã giao dịch: </span>
                        <span className="font-medium">{selectedOrder.payment.transaction_code}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Order Summary */}
              <div className="space-y-2 p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tổng tiền chưa giảm:</span>
                  <span>{formatCurrency(selectedOrder.total_Money_Dis)}</span>
                </div>
                {selectedOrder.total_Money_Dis - selectedOrder.total_Pay > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Giảm giá:</span>
                    <span>-{formatCurrency(selectedOrder.total_Money_Dis - selectedOrder.total_Pay)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center p-3 bg-primary/5 rounded-lg mt-2">
                  <span className="text-lg font-medium">Tổng cộng</span>
                  <span className="text-xl font-bold text-primary">
                    {formatCurrency(selectedOrder.total_Pay)}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsDetailOpen(false)}
                >
                  Đóng
                </Button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </SidebarProvider>
  );
}
