'use client';

import { useEffect, useState } from 'react';
import { productsAPI } from '@/lib/api';
import Header from '@/components/header';
import Footer from '@/components/footer';
import ProductCard from '@/components/product-card';

interface Product {
  id: string | number;
  name: string;
  price: number;
  image_url?: string;
  category: { id: string; name: string };
}

export default function SummerCollectionPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);

  const limit = 12;
  const skip = (page - 1) * limit;
  const totalPages = Math.ceil(total / limit);

  useEffect(() => {
    const loadProducts = async () => {
      setIsLoading(true);
      try {
        const res = await productsAPI.getProducts({
          collection_id: 1, // Summer Collection
          skip,
          limit,
        });
        if (res.data) {
          const data = res.data as { items: Product[]; total: number };
          setProducts(data.items || []);
          setTotal(data.total || 0);
        }
      } catch (error) {
        console.error('Failed to load summer collection:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadProducts();
  }, [page]);

  return (
    <>
      <Header />
      <main className="flex-1 bg-background">
        {/* Hero Banner */}
        <div
          className="relative w-full h-[500px] bg-cover bg-center flex items-center justify-center"
          style={{
            backgroundImage: `url('/image/bannersummercol.jpg')`,
          }}
        >
          <div className="absolute inset-0 bg-black/40" />
          <div className="relative z-10 text-center text-white px-4">
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-4">
              SUMMER COLLECTION
            </h1>
            <p className="text-lg md:text-xl font-light tracking-wider">
              BỘ SƯU TẬP MÙA HÈ 2026
            </p>
            <p className="mt-4 text-sm md:text-base opacity-80 max-w-xl mx-auto">
              Khám phá những sản phẩm đặc trưng cho mùa hè năng động và tràn đầy sức sống
            </p>
          </div>
        </div>

        {/* Products Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-2xl font-medium text-foreground">Bộ Sưu Tập Cho Mùa Hè Năng Động</h2>
              
            </div>
          </div>

          {isLoading ? (
            <div className="text-center py-16 text-muted-foreground">Đang tải sản phẩm...</div>
          ) : products.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 mb-12">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-12">
                  <button
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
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
                        onClick={() => setPage(pageNum)}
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
                    onClick={() => setPage(page + 1)}
                    className="px-4 py-2 text-xs uppercase tracking-wider border border-border text-foreground hover:bg-foreground hover:text-background transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Trang Sau
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-16 text-muted-foreground">
              Không có sản phẩm nào trong bộ sưu tập mùa hè
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
