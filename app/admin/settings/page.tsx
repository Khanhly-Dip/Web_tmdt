'use client';

import { useAuth } from '@/lib/context';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AdminSidebar, AdminHeader } from '@/components/admin-sidebar';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import {
  Settings,
  Database,
  Bell,
  Shield,
  Globe,
  Key,
  Save,
  Loader2,
} from 'lucide-react';

export default function AdminSettingsPage() {
  const { isAdmin, isLoading } = useAuth();
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);

  // Settings state
  const [storeSettings, setStoreSettings] = useState({
    storeName: 'Fashion Store',
    storeEmail: 'contact@fashionstore.com',
    storePhone: '0123456789',
    storeAddress: 'Hà Nội, Việt Nam',
  });

  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    orderAlerts: true,
    lowStockAlerts: true,
    newUserAlerts: false,
  });

  const [securitySettings, setSecuritySettings] = useState({
    requireStrongPassword: true,
    sessionTimeout: 30,
    twoFactorAuth: false,
  });

  useEffect(() => {
    if (!isLoading && !isAdmin) {
      router.push('/');
    }
  }, [isLoading, isAdmin, router]);

  const handleSave = async () => {
    setIsSaving(true);
    // Simulate save
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsSaving(false);
    alert('Cài đặt đã được lưu!');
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
            <div className="space-y-6 max-w-4xl">
              {/* Page Header */}
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Cài đặt hệ thống</h1>
                <p className="text-muted-foreground">
                  Quản lý cấu hình và thiết lập hệ thống
                </p>
              </div>

              {/* Store Settings */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="h-5 w-5" />
                    Thông tin cửa hàng
                  </CardTitle>
                  <CardDescription>
                    Cấu hình thông tin cơ bản của cửa hàng
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="storeName">Tên cửa hàng</Label>
                      <Input
                        id="storeName"
                        value={storeSettings.storeName}
                        onChange={(e) => setStoreSettings({ ...storeSettings, storeName: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="storeEmail">Email liên hệ</Label>
                      <Input
                        id="storeEmail"
                        type="email"
                        value={storeSettings.storeEmail}
                        onChange={(e) => setStoreSettings({ ...storeSettings, storeEmail: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="storePhone">Số điện thoại</Label>
                      <Input
                        id="storePhone"
                        value={storeSettings.storePhone}
                        onChange={(e) => setStoreSettings({ ...storeSettings, storePhone: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="storeAddress">Địa chỉ</Label>
                      <Input
                        id="storeAddress"
                        value={storeSettings.storeAddress}
                        onChange={(e) => setStoreSettings({ ...storeSettings, storeAddress: e.target.value })}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Notification Settings */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="h-5 w-5" />
                    Thông báo
                  </CardTitle>
                  <CardDescription>
                    Cấu hình các thông báo từ hệ thống
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Thông báo qua email</Label>
                      <p className="text-sm text-muted-foreground">
                        Nhận thông báo qua email
                      </p>
                    </div>
                    <Switch
                      checked={notificationSettings.emailNotifications}
                      onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, emailNotifications: checked })}
                    />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Thông báo đơn hàng mới</Label>
                      <p className="text-sm text-muted-foreground">
                        Thông báo khi có đơn hàng mới
                      </p>
                    </div>
                    <Switch
                      checked={notificationSettings.orderAlerts}
                      onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, orderAlerts: checked })}
                    />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Cảnh báo hàng sắp hết</Label>
                      <p className="text-sm text-muted-foreground">
                        Thông báo khi sản phẩm sắp hết hàng
                      </p>
                    </div>
                    <Switch
                      checked={notificationSettings.lowStockAlerts}
                      onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, lowStockAlerts: checked })}
                    />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Thông báo người dùng mới</Label>
                      <p className="text-sm text-muted-foreground">
                        Thông báo khi có người dùng mới đăng ký
                      </p>
                    </div>
                    <Switch
                      checked={notificationSettings.newUserAlerts}
                      onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, newUserAlerts: checked })}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Security Settings */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Bảo mật
                  </CardTitle>
                  <CardDescription>
                    Cấu hình bảo mật hệ thống
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Yêu cầu mật khẩu mạnh</Label>
                      <p className="text-sm text-muted-foreground">
                        Bắt buộc mật khẩu có chữ hoa, chữ thường, số và ký tự đặc biệt
                      </p>
                    </div>
                    <Switch
                      checked={securitySettings.requireStrongPassword}
                      onCheckedChange={(checked) => setSecuritySettings({ ...securitySettings, requireStrongPassword: checked })}
                    />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Xác thực hai yếu tố (2FA)</Label>
                      <p className="text-sm text-muted-foreground">
                        Yêu cầu xác thực hai bước khi đăng nhập
                      </p>
                    </div>
                    <Switch
                      checked={securitySettings.twoFactorAuth}
                      onCheckedChange={(checked) => setSecuritySettings({ ...securitySettings, twoFactorAuth: checked })}
                    />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Thời gian hết phiên (phút)</Label>
                      <p className="text-sm text-muted-foreground">
                        Tự động đăng xuất sau khoảng thời gian không hoạt động
                      </p>
                    </div>
                    <Input
                      type="number"
                      className="w-24"
                      value={securitySettings.sessionTimeout}
                      onChange={(e) => setSecuritySettings({ ...securitySettings, sessionTimeout: parseInt(e.target.value) || 30 })}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Database Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="h-5 w-5" />
                    Thông tin cơ sở dữ liệu
                  </CardTitle>
                  <CardDescription>
                    Thông tin kết nối database
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Loại database</p>
                      <p className="font-medium">MySQL</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Host</p>
                      <p className="font-medium">localhost:3306</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Database</p>
                      <p className="font-medium">fashionhouse</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Phiên bản</p>
                      <p className="font-medium">8.0+</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Save Button */}
              <div className="flex justify-end gap-4">
                <Button variant="outline">Hủy</Button>
                <Button onClick={handleSave} disabled={isSaving}>
                  {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  <Save className="h-4 w-4 mr-2" />
                  Lưu cài đặt
                </Button>
              </div>
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
