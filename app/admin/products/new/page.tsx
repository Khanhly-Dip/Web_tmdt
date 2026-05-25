'use client';

import { useAuth } from '@/lib/context';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AdminSidebar, AdminHeader } from '@/components/admin-sidebar';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ArrowLeft,
  Loader2,
  Check,
  Upload,
  X,
} from 'lucide-react';

interface Category {
  id: string;
  name: string;
}

export default function NewProductPage() {
  const { isAdmin, isLoading } = useAuth();
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    category_id: '',
    price: '',
    image_url: '',
    color: '',
    discount: '0',
    detail: '',
  });

  // Image preview state
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isLoading && !isAdmin) {
      router.push('/');
    }
  }, [isLoading, isAdmin, router]);

  const fetchCategories = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setLoading(false);
        return;
      }
      const response = await fetch('http://localhost:8000/api/admin/products/categories', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      } else if (response.status === 401) {
        router.push('/auth/login');
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isLoading && isAdmin) {
      fetchCategories();
    }
  }, [isLoading, isAdmin]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Tên sản phẩm là bắt buộc';
    }

    if (!formData.category_id) {
      newErrors.category_id = 'Vui lòng chọn danh mục';
    }

    if (!formData.price || parseFloat(formData.price) <= 0) {
      newErrors.price = 'Giá phải lớn hơn 0';
    }

    const discount = parseInt(formData.discount);
    if (discount < 0 || discount > 100) {
      newErrors.discount = 'Giảm giá phải từ 0 đến 100';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Image path handler - enter simple path like /image/Accessory/pk10.jpg
  const handleImagePath = (path: string) => {
    setFormData({ ...formData, image_url: path });
    setImagePreview(path);
  };

  // Image upload handler - save image to local path
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Vui lòng chọn file hình ảnh');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Kích thước file không được vượt quá 5MB');
      return;
    }

    // For demo: save simple path instead of base64
    // In production, you would upload to server/cloud storage
    const fileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const simplePath = `/image/products/${fileName}`;
    
    // For now, use URL.createObjectURL for preview (only works locally)
    const previewUrl = URL.createObjectURL(file);
    
    setFormData({ ...formData, image_url: simplePath });
    setImagePreview(previewUrl);
    alert(`Đã chọn: ${file.name}\nĐường dẫn: ${simplePath}\n(Vui lòng đặt file ảnh vào thư mục public/image/products/)`);
  };

  // Clear image
  const handleClearImage = () => {
    setFormData({ ...formData, image_url: '' });
    setImagePreview(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('http://localhost:8000/api/admin/products', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          category_id: formData.category_id,
          price: parseFloat(formData.price),
          image_url: formData.image_url || null,
          color: formData.color || null,
          detail: formData.detail || null,
          discount: parseInt(formData.discount) || 0,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        alert('Thêm sản phẩm thành công!');
        router.push('/admin/products');
      } else {
        const error = await response.json();
        alert(error.detail || 'Failed to add product');
      }
    } catch (error) {
      console.error('Failed to add product:', error);
      alert('Failed to add product');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading || loading) {
    return (
      <SidebarProvider defaultOpen>
        <div className="flex h-screen w-full bg-gray-50/50">
          <AdminSidebar />
          <SidebarInset className="flex flex-col">
            <AdminHeader />
            <main className="flex-1 flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </main>
          </SidebarInset>
        </div>
      </SidebarProvider>
    );
  }

  return (
    <SidebarProvider defaultOpen>
      <div className="flex h-screen w-full bg-gray-50/50">
        <AdminSidebar />
        <SidebarInset className="flex flex-col">
          <AdminHeader />
          <main className="flex-1 overflow-auto p-6">
            <div className="max-w-3xl mx-auto">
              {/* Page Header */}
              <div className="mb-6">
                <Link
                  href="/admin/products"
                  className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Quay lại danh sách sản phẩm
                </Link>
                <h1 className="text-2xl font-bold text-gray-900">Thêm sản phẩm mới</h1>
                <p className="text-muted-foreground mt-1">
                  Điền thông tin sản phẩm bên dưới
                </p>
              </div>

              {/* Form */}
              <Card>
                <CardContent className="pt-6">
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Product Name */}
                    <div className="space-y-2">
                      <Label htmlFor="name">
                        Tên sản phẩm <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Nhập tên sản phẩm"
                        className={errors.name ? 'border-destructive' : ''}
                      />
                      {errors.name && (
                        <p className="text-sm text-destructive">{errors.name}</p>
                      )}
                    </div>

                    {/* Category */}
                    <div className="space-y-2">
                      <Label htmlFor="category">
                        Danh mục <span className="text-destructive">*</span>
                      </Label>
                      <Select
                        value={formData.category_id}
                        onValueChange={(value) => setFormData({ ...formData, category_id: value })}
                      >
                        <SelectTrigger className={errors.category_id ? 'border-destructive' : ''}>
                          <SelectValue placeholder="Chọn danh mục" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id}>
                              {cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors.category_id && (
                        <p className="text-sm text-destructive">{errors.category_id}</p>
                      )}
                    </div>

                    {/* Price, Discount, Color */}
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="price">
                          Giá (VND) <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="price"
                          type="number"
                          min="0"
                          step="1000"
                          value={formData.price}
                          onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                          placeholder="0"
                          className={errors.price ? 'border-destructive' : ''}
                        />
                        {errors.price && (
                          <p className="text-sm text-destructive">{errors.price}</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="discount">Giảm giá (%)</Label>
                        <Input
                          id="discount"
                          type="number"
                          min="0"
                          max="100"
                          value={formData.discount}
                          onChange={(e) => setFormData({ ...formData, discount: e.target.value })}
                          placeholder="0"
                          className={errors.discount ? 'border-destructive' : ''}
                        />
                        {errors.discount && (
                          <p className="text-sm text-destructive">{errors.discount}</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="color">Màu sắc</Label>
                        <Input
                          id="color"
                          value={formData.color}
                          onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                          placeholder="VD: Đen, Trắng"
                        />
                      </div>
                    </div>

                    {/* Image URL */}
                    <div className="space-y-2">
                      <Label htmlFor="image_url">Hình ảnh sản phẩm</Label>
                      <div className="flex gap-2">
                        <Input
                          id="image_url"
                          value={formData.image_url}
                          onChange={(e) => handleImagePath(e.target.value)}
                          placeholder="VD: /image/products/abc.jpg"
                        />
                        <input
                            id="image-upload-btn"
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                          />
                          <Button 
                            variant="outline" 
                            type="button" 
                            onClick={() => document.getElementById('image-upload-btn')?.click()}
                            className="cursor-pointer"
                          >
                            <Upload className="h-4 w-4 mr-2" />
                            Tải ảnh
                          </Button>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Nhập đường dẫn hoặc tải ảnh lên từ máy tính (tối đa 5MB)
                      </p>
                      {imagePreview && (
                        <div className="mt-2 p-4 border rounded-lg bg-gray-50 relative">
                          <Button
                            variant="destructive"
                            size="icon"
                            className="absolute top-2 right-2 h-6 w-6"
                            onClick={handleClearImage}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                          <p className="text-sm text-muted-foreground mb-2">Xem trước:</p>
                          <img
                            src={imagePreview}
                            alt="Preview"
                            className="h-40 w-auto object-contain"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        </div>
                      )}
                    </div>

                    {/* Detail */}
                    <div className="space-y-2">
                      <Label htmlFor="detail">Mô tả chi tiết</Label>
                      <textarea
                        id="detail"
                        className="w-full min-h-[150px] px-3 py-2 border rounded-md"
                        value={formData.detail}
                        onChange={(e) => setFormData({ ...formData, detail: e.target.value })}
                        placeholder="Nhập mô tả chi tiết sản phẩm..."
                      />
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-4 pt-4 border-t">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => router.push('/admin/products')}
                      >
                        Hủy
                      </Button>
                      <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Đang lưu...
                          </>
                        ) : (
                          <>
                            <Check className="h-4 w-4 mr-2" />
                            Thêm sản phẩm
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
