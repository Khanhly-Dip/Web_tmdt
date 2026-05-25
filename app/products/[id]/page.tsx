'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { productsAPI, cartAPI, recommendationsAPI } from '@/lib/api';
import { useAuth } from '@/lib/context';
import { Button } from '@/components/ui/button';
import Header from '@/components/header';
import Footer from '@/components/footer';
import { ShoppingCart, ArrowLeft, Truck, RotateCcw, Gift, Shield } from 'lucide-react';

interface Category {
  id: string | number;
  name: string;
}

interface Product {
  id: string | number;
  name: string;
  description?: string | null;
  price: number;
  quantity: number;
  image_url?: string;
  color?: string | null;
  discount?: number;
  category: Category;
  created_at?: string | null;
}

export default function ProductDetailPage() {
  const params = useParams();
  const productId = params.id as string;
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [boughtTogetherProducts, setBoughtTogetherProducts] = useState<Product[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const { isAuthenticated, token, user } = useAuth();

  useEffect(() => {
    const loadProduct = async () => {
      try {
        const response = await productsAPI.getProduct(productId);
        if (response.data) {
          const productData = response.data as Product;
          setProduct(productData);

          // Load bought together products (Frequently Bought Together)
          try {
            const boughtTogetherRes = await recommendationsAPI.getFrequentlyBoughtTogether(productId, 4);
            if (boughtTogetherRes.data) {
              const boughtTogetherData = boughtTogetherRes.data as { items: Product[] };
              setBoughtTogetherProducts(boughtTogetherData.items || []);
            }
          } catch (err) {
            console.log('Khong co san pham goi y mua cung');
          }

          // Load same category products
          try {
            const relatedRes = await recommendationsAPI.getSameCategory(productId, 4);
            if (relatedRes.data) {
              const relatedData = relatedRes.data as { items: Product[] };
              setRelatedProducts(relatedData.items || []);
            }
          } catch (err) {
            // Fallback to old method
            if (productData.category?.id) {
              const relatedRes = await productsAPI.getProducts({
                category_id: productData.category.id,
                limit: 20,
              });
              if (relatedRes.data) {
                const response = relatedRes.data as { items: Product[] };
                const related = (response.items || []).filter((p) => p.id !== productData.id);
                setRelatedProducts(related.slice(0, 4));
              }
            }
          }
        }
      } catch (error) {
        console.error('Failed to load product:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadProduct();
  }, [productId]);

  const handleAddToCart = async () => {
    if (!isAuthenticated || !token) {
      window.location.href = '/auth/login';
      return;
    }

    setIsAdding(true);
    try {
      const response = await cartAPI.addToCart(token, {
        product_id: productId,
        quantity,
      });
      
      if (response.error) {
        alert('Lỗi: ' + response.error);
      } else {
        alert('Thêm vào giỏ hàng thành công!');
      }
    } catch (error) {
      alert('Lỗi khi thêm vào giỏ hàng');
      console.error(error);
    } finally {
      setIsAdding(false);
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

  if (!product) {
    return (
      <>
        <Header />
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-500 mb-4">Sản phẩm không tìm thấy</p>
            <Link href="/products">
              <Button>Quay lại</Button>
            </Link>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  return (
    <>
      <Header />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 mt-16">
          {/* Breadcrumb */}
          <Link href="/products" className="flex items-center gap-2 text-blue-900 hover:underline mb-8">
            <ArrowLeft className="w-4 h-4" />
            Quay lại
          </Link>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Image */}
            <div className="bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center min-h-[500px]">
              {product.image_url ? (
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-gray-400">Không có ảnh</div>
              )}
            </div>

            {/* Details */}
            <div>
              <div className="mb-4">
                <span className="inline-block bg-blue-100 text-blue-900 px-3 py-1 rounded-full text-sm font-semibold">
                  {product.category.name}
                </span>
              </div>

              <h1 className="text-3xl font-bold mb-4">{product.name}</h1>

              {product.description ? (
                <p className="text-gray-600 mb-6">{product.description}</p>
              ) : null}

              {product.color ? (
                <p className="text-gray-600 mb-2">
                  <span className="font-medium text-gray-800">Màu:</span> {product.color}
                </p>
              ) : null}

              <div className="mb-6">
                {product.discount && product.discount > 0 ? (
                  <>
                    <div className="text-lg text-gray-500 line-through mb-1">
                      {formatPrice(product.price)}
                    </div>
                    <div className="text-4xl font-bold text-blue-900 mb-2">
                      {formatPrice(product.price * (1 - product.discount / 100))}
                    </div>
                    <p className="text-sm text-red-600 font-semibold mb-2">
                      Giảm {product.discount}%
                    </p>
                  </>
                ) : (
                  <div className="text-4xl font-bold text-blue-900 mb-2">
                    {formatPrice(product.price)}
                  </div>
                )}
                <p className="text-gray-600">
                  {product.quantity > 0 ? (
                    <span className="text-green-600 font-semibold">Còn hàng</span>
                  ) : (
                    <span className="text-red-600 font-semibold">Hết hàng</span>
                  )}
                </p>
              </div>

              {/* Quantity Selector */}
              {product.quantity > 0 && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Số lượng
                  </label>
                  <div className="flex items-center border border-gray-300 rounded-lg w-32">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3 py-2 text-gray-600 hover:bg-gray-100"
                    >
                      -
                    </button>
                    <span className="flex-1 text-center py-2">{quantity}</span>
                    <button
                      onClick={() => setQuantity(Math.min(product.quantity, quantity + 1))}
                      className="px-3 py-2 text-gray-600 hover:bg-gray-100"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              {/* Add to Cart Button */}
              {product.quantity > 0 && (
                <Button
                  onClick={handleAddToCart}
                  disabled={isAdding}
                  size="lg"
                  className="w-full gap-2 mb-4"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {isAdding ? 'Đang thêm...' : 'Thêm vào giỏ hàng'}
                </Button>
              )}

              {!isAuthenticated && (
                <p className="text-center text-sm text-gray-600 mt-4">
                  <Link href="/auth/login" className="text-blue-900 hover:underline">
                    Đăng nhập
                  </Link>
                  {' '}để mua hàng
                </p>
              )}

              {/* Promotions & Shipping Info */}
              <div className="mt-8 border-t border-gray-200 pt-6 space-y-4">
                {/* Free Shipping Banner */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-100">
                  <div className="flex items-start gap-3">
                    <Gift className="w-6 h-6 text-blue-900 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-blue-900 text-sm">Khuyến mãi đặc biệt</p>
                      <p className="text-xs text-blue-700 mt-1">
                        Miễn phí vận chuyển cho tất cả các đơn hàng (không bao gồm Phụ kiện chăm sóc giày & bàn chân). 
                        Áp dụng cho các khách hàng đăng ký thành viên và đặt đơn hàng đầu tiên. 
                        <span className="font-bold"> Nhập mã: CKWELCOME</span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Shipping Info */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-start gap-3 mb-3">
                    <Truck className="w-5 h-5 text-gray-700 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-gray-800 text-sm">Vận chuyển & Giao hàng</p>
                      <p className="text-xs text-gray-600 mt-1">
                        Giao hàng tiêu chuẩn: Dự kiến giao hàng từ <span className="font-medium">2 - 7 ngày làm việc</span> tùy thuộc vào khu vực của khách hàng.
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3 mb-3">
                    <RotateCcw className="w-5 h-5 text-gray-700 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-gray-800 text-sm">Đổi trả hàng</p>
                      <p className="text-xs text-gray-600 mt-1">
                        Tìm hiểu thêm về <Link href="/return-policy" className="text-blue-900 hover:underline">Đổi trả hàng</Link> của chúng tôi.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Shield className="w-5 h-5 text-gray-700 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-gray-600 mt-1">
                        Tất cả các đơn đặt hàng hiện đang được vận chuyển từ <span className="font-medium">Việt Nam</span>.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Related Products Section */}
          {(relatedProducts.length > 0 || boughtTogetherProducts.length > 0) && (
            <div className="mt-16 border-t border-gray-200 pt-12 space-y-12">
              {/* Frequently Bought Together */}
              {boughtTogetherProducts.length > 0 && (
                <div>
                  <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                    <ShoppingCart className="w-6 h-6" />
                    Khach hang mua san pham nay cung mua
                  </h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {boughtTogetherProducts.map((item) => (
                      <Link
                        key={item.id}
                        href={`/products/${item.id}`}
                        className="group block"
                      >
                        <div className="bg-gray-100 rounded-lg overflow-hidden mb-3 aspect-square">
                          {item.image_url ? (
                            <img
                              src={item.image_url}
                              alt={item.name}
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                              Khong co anh
                            </div>
                          )}
                        </div>
                        <p className="font-medium text-gray-900 group-hover:text-blue-900 transition-colors line-clamp-2 text-sm">
                          {item.name}
                        </p>
                        <p className="text-blue-900 font-semibold mt-1">
                          {item.discount && item.discount > 0 ? (
                            <>
                              <span className="text-xs text-gray-400 line-through mr-2">
                                {formatPrice(item.price)}
                              </span>
                              <span>{formatPrice(item.price * (1 - item.discount / 100))}</span>
                            </>
                          ) : (
                            formatPrice(item.price)
                          )}
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Same Category Products */}
              {relatedProducts.length > 0 && (
                <div>
                  <h2 className="text-2xl font-bold mb-6">Co the ban se thich</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {relatedProducts.map((item) => (
                      <Link
                        key={item.id}
                        href={`/products/${item.id}`}
                        className="group block"
                      >
                        <div className="bg-gray-100 rounded-lg overflow-hidden mb-3 aspect-square">
                          {item.image_url ? (
                            <img
                              src={item.image_url}
                              alt={item.name}
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                              Khong co anh
                            </div>
                          )}
                        </div>
                        <p className="font-medium text-gray-900 group-hover:text-blue-900 transition-colors line-clamp-2 text-sm">
                          {item.name}
                        </p>
                        <p className="text-blue-900 font-semibold mt-1">
                          {item.discount && item.discount > 0 ? (
                            <>
                              <span className="text-xs text-gray-400 line-through mr-2">
                                {formatPrice(item.price)}
                              </span>
                              <span>{formatPrice(item.price * (1 - item.discount / 100))}</span>
                            </>
                          ) : (
                            formatPrice(item.price)
                          )}
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
