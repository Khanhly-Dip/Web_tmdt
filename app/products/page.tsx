'use client';

import { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { productsAPI } from '@/lib/api';
import { Button } from '@/components/ui/button';
import Header from '@/components/header';
import Footer from '@/components/footer';
import ProductCard from '@/components/product-card';

// Chuyển đổi tên kỹ thuật thành tên hiển thị
const categoryDisplayNames: Record<string, string> = {
  'Phu_Kien': 'Phụ Kiện',
  'Giay': 'Giày Dép',
  'Tui': 'Túi',
  'Bo_Suu_Tap_He': 'Summer Collection',
  'Tat_ca_san_pham': 'Tất Cả',
  'Tat ca san pham': 'Tất Cả',
  'Vi': 'Ví',
  'Bo_Suu_Tap_Thu': 'Autumn Collection',
};

function getCategoryDisplayName(name: string): string {
  return categoryDisplayNames[name] || name;
}

interface Category {
  id: string | number;
  name: string;
  description?: string;
}

interface Product {
  id: string | number;
  name: string;
  price: number;
  image_url?: string;
  category: Category;
}

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | number | null>(
    searchParams.get('category') ? searchParams.get('category')! : null
  );
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [page, setPage] = useState(1);

  const updateURL = useCallback((category: string | number | null, search: string, pageNum: number) => {
    const params = new URLSearchParams();
    if (category) params.set('category', category.toString());
    if (search) params.set('search', search);
    if (pageNum > 1) params.set('page', pageNum.toString());
    const queryString = params.toString();
    router.push(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
  }, [router, pathname]);

  const handleCategoryClick = useCallback((categoryId: string | number | null) => {
    setSelectedCategory(categoryId);
    setPage(1);
    updateURL(categoryId, searchQuery, 1);
  }, [searchQuery, updateURL]);

  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage);
    updateURL(selectedCategory, searchQuery, newPage);
  }, [selectedCategory, searchQuery, updateURL]);

  const limit = 12;
  const skip = (page - 1) * limit;

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [categoriesRes, productsRes] = await Promise.all([
          productsAPI.getCategories(),
          productsAPI.getProducts({
            category_id: selectedCategory || undefined,
            search: searchQuery || undefined,
            skip,
            limit,
          }),
        ]);

        if (categoriesRes.data) {
          setCategories(categoriesRes.data as Category[]);
        }
        if (productsRes.data) {
          const response = productsRes.data as { items: Product[]; total: number };
          setProducts(response.items || []);
          setTotal(response.total || 0);
        }
      } catch (error) {
        console.error('Failed to load products:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [selectedCategory, searchQuery, page]);

  const totalPages = Math.ceil(total / limit);

  return (
    <>
      <Header />
      <main className="flex-1 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 mt-16">
          <h1 className="text-4xl font-light tracking-tight text-foreground mb-12">
            Tất Cả Sản Phẩm
          </h1>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
            {/* Sidebar - Filters */}
            <div className="lg:col-span-1">
              <div className="space-y-8">
                {/* Categories Filter */}
                <div>
                  <h3 className="text-xs uppercase tracking-widest font-semibold text-foreground mb-6">
                    Danh Mục
                  </h3>
                  <div className="space-y-3">
                    <button
                      onClick={() => handleCategoryClick(null)}
                      className={`text-sm transition-colors ${
                        !selectedCategory
                          ? 'text-accent font-medium'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      Tất Cả Sản Phẩm
                    </button>
                    {categories.map((category) => (
                      <button
                        key={category.id}
                        onClick={() => handleCategoryClick(category.id)}
                        className={`text-sm transition-colors text-left w-full whitespace-normal break-words ${
                          selectedCategory === category.id
                            ? 'text-accent font-medium'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {getCategoryDisplayName(category.name)}
                      </button>
                    ))}
                </div>
              </div>
            </div>
            </div>

            {/* Products Grid */}
            <div className="lg:col-span-4">
              {isLoading ? (
                <div className="text-center py-16 text-muted-foreground">Đang tải sản phẩm...</div>
              ) : products.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
                    {products.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="flex justify-center gap-2 mt-12">
                      <button
                        disabled={page === 1}
                        onClick={() => handlePageChange(page - 1)}
                        className="px-4 py-2 text-xs uppercase tracking-wider border border-border text-foreground hover:bg-foreground hover:text-background transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Trang Trước
                      </button>
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNum = i + 1;
                        if (totalPages > 5) {
                          if (page > 3) pageNum = page - 2 + i;
                          if (page > totalPages - 3) pageNum = totalPages - 4 + i;
                        }
                        return (
                          <button
                            key={pageNum}
                            onClick={() => handlePageChange(pageNum)}
                            className={`px-4 py-2 text-xs uppercase tracking-wider transition-colors ${
                              pageNum === page
                                ? 'bg-foreground text-background'
                                : 'border border-border text-foreground hover:bg-foreground hover:text-background'
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                      <button
                        disabled={page === totalPages}
                        onClick={() => handlePageChange(page + 1)}
                        className="px-4 py-2 text-xs uppercase tracking-wider border border-border text-foreground hover:bg-foreground hover:text-background transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Trang Sau
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-16 text-muted-foreground">
                  Không tìm thấy sản phẩm
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
