'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '@/lib/context';
import { productsAPI, recommendationsAPI } from '@/lib/api';
import { Button } from '@/components/ui/button';
import Header from '@/components/header';
import Footer from '@/components/footer';
import { cn } from '@/lib/utils';

const HERO_IMAGES = [
  '/image/banner.jpg',
  '/image/banner2.jpg',
  '/image/banner3.jpg',
  '/image/banner4.jpg',
] as const;

// Danh muc co dinh - ten, anh, link deu khop voi nhau
const CATEGORY_SLOT_FALLBACK = [
  { name: 'Túi xách', href: '/categorys/Bags', image: '/image/Categories/Tui.jpg' },
  { name: 'Giày dép', href: '/categories/giay-dep', image: '/image/Categories/Giay.jpg' },
  { name: 'Ví', href: '/categorys/vi', image: '/image/Categories/Vi.jpg' },
  { name: 'Phụ kiện', href: '/categories/phu-kien', image: '/image/Categories/Phu_Kien.jpg' },
] as const;

/** 5 o spotlight khi chua du san pham API — layout kieu "In the Spotlight" */
const TRENDING_SPOTLIGHT_FALLBACK = [
  { label: 'TÚI ĐEO CHÉO', href: '/products', image: HERO_IMAGES[0] },
  { label: 'GIÀY CAO GÓT', href: '/products', image: HERO_IMAGES[1] },
  { label: 'DU LỊCH PHONG CÁCH', href: '/products', image: HERO_IMAGES[2] },
  { label: 'CHARM TREO TÚI', href: '/products', image: HERO_IMAGES[3] },
  { label: 'QUÀ TẶNG', href: '/products', image: HERO_IMAGES[0] },
] as const;

const NEW_ARRIVAL_FALLBACK = [
  { label: 'MỚI VỀ — TÚI', href: '/products', image: HERO_IMAGES[1] },
  { label: 'MỚI VỀ — GIÀY', href: '/products', image: HERO_IMAGES[2] },
  { label: 'BST LIMITED', href: '/products', image: HERO_IMAGES[3] },
  { label: 'PHỤ KIỆN HOT', href: '/products', image: HERO_IMAGES[0] },
  { label: 'COMBO ƯU ĐÃI', href: '/products', image: HERO_IMAGES[2] },
] as const;

const INSPIRATION_FALLBACK_LABELS = [
  'PHONG CÁCH TỐI GIẢN',
  'MÀU SẮC MÙA HÈ',
  'ĐÊM THÀNH PHỐ',
  'NĂNG ĐỘNG HÀNG NGÀY',
  'CÔNG SỞ THANH LỊCH',
  'DẠO PHỐ CUỐI TUẦN',
  'DU LỊCH BIỂN',
  'PHỐI ĐỒ LAYER',
  'GIÀY ĐA NĂNG',
  'TÚI MINIMAL',
  'TRANG SỨC HỢP THỜI',
  'OUTFIT ĐÊM',
] as const;

/** FeelFashion images with product image mapping
 * File name like tui4-1.jpg → product image /image/Bags/tui4.jpg
 * Pattern: remove -1 suffix and map to product image path
 */
const FEEL_FASHION_ITEMS = [
  { 
    filename: 'tui12-1.jpg', 
    label: 'TÚI DẠO PHỐ', 
    productImage: '/image/Bags/tui12.jpg',
    category: 'túi',
    id: 'Bag08'
  },
  { 
    filename: 'giay8-1.jpg', 
    label: 'GIÀY CAO GÓT', 
    productImage: '/image/Shoes/giay8.jpg',
    category: 'giày',
    id: 'Shoes08'
  },
  { 
    filename: 'vi11-1.jpg', 
    label: 'VÍ CAO CẤP', 
    productImage: '/image/Wallets/vi11.jpg',
    category: 'ví',
    id: 'Wallet11'
  },
  { 
    filename: 'pk14-1.jpg', 
    label: 'PHỤ KIỆN ĐA NĂNG', 
    productImage: '/image/Accessory/pk14.jpg',
    category: 'phụ kiện',
    id: 'Acces14'
  },
  { 
    filename: 'tui4-1.jpg', 
    label: 'TÚI DU LỊCH', 
    productImage: '/image/Bags/tui4.jpg',
    category: 'giày',
    id: 'Shoes04'
  },
  { 
    filename: 'vi7-1.jpg', 
    label: 'VÍ MINI', 
    productImage: '/image/Wallets/vi7.jpg',
    category: 'ví',
    id: 'Wallet07'
  },
  { 
    filename: 'tui9-1.jpg', 
    label: 'TÚI VĂN PHÒNG', 
    productImage: '/image/Bags/tui9.jpg',
    category: 'túi',
    id: 'Bag05'
  },
  { 
    filename: 'tui8-1.jpg', 
    label: 'PHONG CÁCH TỐI GIẢN', 
    productImage: '/image/Bags/tui8.jpg',
    category: 'túi',
    id: 'Bag04'
  },
] as const;

/** Convert FeelFashion filename to product image URL
 * tui4-1.jpg → /image/Bags/tui4.jpg
 */
function getProductImageFromFeelFashion(filename: string): string {
  // Remove the -1 suffix from filename
  const baseName = filename.replace(/-1\.(jpg|jpeg|png|webp|svg)$/i, '');
  
  // Determine category folder based on filename prefix
  let folder = '/image/Products';
  if (baseName.startsWith('tui') || baseName.startsWith('bag')) {
    folder = '/image/Bags';
  } else if (baseName.startsWith('giay') || baseName.startsWith('shoe')) {
    folder = '/image/Shoes';
  } else if (baseName.startsWith('vi') || baseName.startsWith('wallet')) {
    folder = '/image/Wallets';
  } else if (baseName.startsWith('phukien') || baseName.startsWith('accessory')) {
    folder = '/image/Accessories';
  }
  
  return `${folder}/${baseName}.jpg`;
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

interface SpotlightItem {
  key: string;
  href: string;
  label: string;
  src: string;
  productImage?: string;
}

function buildSpotlightFive(
  products: Product[],
  sliceStart: number,
  keyPrefix: string,
  fallbacks: readonly { label: string; href: string; image: string }[]
): SpotlightItem[] {
  // Lay san pham tu nhieu danh muc khac nhau de hien thi da dang
  const selectedProducts: Product[] = [];
  const usedCategories = new Set<string>();

  // Lay 1 san pham moi danh muc,uu tien cac danh muc khac nhau
  for (const product of products) {
    const catId = product.category?.id?.toString() || '';
    if (!usedCategories.has(catId) && selectedProducts.length < 5) {
      selectedProducts.push(product);
      usedCategories.add(catId);
    }
    if (selectedProducts.length >= 5) break;
  }

  // Neu khong du, lay them san pham con lai
  if (selectedProducts.length < 5) {
    for (const product of products) {
      if (selectedProducts.length >= 5) break;
      if (!selectedProducts.includes(product)) {
        selectedProducts.push(product);
      }
    }
  }

  const fromApi = selectedProducts.slice(0, 5).map((p, i) => ({
    key: `${keyPrefix}-${p.id}`,
    href: `/products/${p.id}`,
    label: (p.name || p.category?.name || 'San pham').toUpperCase(),
    src: p.image_url || HERO_IMAGES[(sliceStart + i) % HERO_IMAGES.length],
  }));
  const padded: SpotlightItem[] = [...fromApi];
  let fi = 0;
  while (padded.length < 5 && fi < fallbacks.length) {
    const fb = fallbacks[fi];
    padded.push({
      key: `${keyPrefix}-fb-${fi}`,
      href: fb.href,
      label: fb.label,
      src: fb.image,
    });
    fi += 1;
  }
  return padded.slice(0, 5);
}

function buildInspirationStrip(products: Product[]): SpotlightItem[] {
  // If we have FeelFashion images, use them
  return FEEL_FASHION_ITEMS.map((item) => ({
    key: `insp-${item.filename}`,
    href: `/products?search=${encodeURIComponent(item.label)}`,
    label: item.label,
    src: `/image/FeelFashion/${item.filename}`,
    productImage: item.productImage,
  }));
}

function SpotlightFiveRow({
  items,
  variant,
}: {
  items: SpotlightItem[];
  variant: 'secondary' | 'background';
}) {
  const labelBg = variant === 'secondary' ? 'bg-secondary' : 'bg-background';
  return (
    <div className="grid w-full grid-cols-5 gap-0">
      {items.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          className="group flex min-w-0 flex-col border-0 bg-transparent p-0.5 text-inherit no-underline"
        >
          <div className="relative aspect-[3/5] w-full min-h-[200px] overflow-hidden bg-muted sm:min-h-[280px] md:min-h-[360px] lg:min-h-[420px]">
            <Image
              src={item.src}
              alt={item.label}
              fill
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              sizes="20vw"
              unoptimized
            />
          </div>
          <p
            className={cn(
              'border-t border-border px-1 py-3 text-center text-[10px] font-medium uppercase leading-snug tracking-wide text-foreground sm:px-2 sm:text-xs md:text-sm',
              labelBg
            )}
          >
            {item.label}
          </p>
        </Link>
      ))}
    </div>
  );
}

function InspirationCarousel({ items, variant }: { items: SpotlightItem[]; variant: 'secondary' | 'background' }) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const labelBg = variant === 'secondary' ? 'bg-secondary' : 'bg-background';
  const [navigatingTo, setNavigatingTo] = useState<string | null>(null);

  const scrollByDir = useCallback((dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const delta = Math.max(el.clientWidth * 0.75, 280) * dir;
    el.scrollBy({ left: delta, behavior: 'smooth' });
  }, []);

  const handleItemClick = async (item: SpotlightItem, e: React.MouseEvent) => {
    // If item has a productImage, try to find the product by its image URL
    if (item.productImage) {
      e.preventDefault();
      if (navigatingTo === item.key) return;
      
      setNavigatingTo(item.key);
      
      try {
        // Search for products that might match this image
        const response = await productsAPI.getProducts({ limit: 50 });
        if (response.data) {
          const data = response.data as { items: Product[] };
          // Find product with matching image URL pattern
          const productImagePattern = item.productImage.replace(/\.(jpg|jpeg|png|webp)$/i, '').toLowerCase();
          const matchedProduct = data.items.find(p => {
            if (!p.image_url) return false;
            const productImgPattern = p.image_url.replace(/\.(jpg|jpeg|png|webp)$/i, '').toLowerCase();
            return productImgPattern.includes(productImagePattern.split('/').pop() || '') ||
                   productImagePattern.includes(productImgPattern);
          });
          
          if (matchedProduct) {
            window.location.href = `/products/${matchedProduct.id}`;
          } else {
            // Fallback to search or category page
            window.location.href = `/products?search=${encodeURIComponent(item.label)}`;
          }
        }
      } catch (error) {
        console.error('Failed to find product:', error);
        window.location.href = `/products?search=${encodeURIComponent(item.label)}`;
      } finally {
        setNavigatingTo(null);
      }
    }
  };

  return (
    <div className="relative w-full">
      <button
        type="button"
        aria-label="Cuon trai"
        onClick={() => scrollByDir(-1)}
        className="absolute left-2 top-[42%] z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/95 text-foreground shadow-md transition hover:bg-muted md:left-4"
      >
        <ChevronLeft className="h-6 w-6" strokeWidth={1.5} />
      </button>
      <button
        type="button"
        aria-label="Cuon phai"
        onClick={() => scrollByDir(1)}
        className="absolute right-2 top-[42%] z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/95 text-foreground shadow-md transition hover:bg-muted md:right-4"
      >
        <ChevronRight className="h-6 w-6" strokeWidth={1.5} />
      </button>

      <div
        ref={scrollerRef}
        className={cn(
          'flex gap-0 overflow-x-auto scroll-smooth pb-1',
          '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
        )}
      >
        {items.map((item) => (
          <div
            key={item.key}
            onClick={(e) => handleItemClick(item, e)}
            className={cn(
              "group flex w-[42vw] mx-1 max-w-[280px] shrink-0 flex-col border-0 bg-transparent sm:w-[30vw] md:w-[20vw] lg:w-[18vw]",
              navigatingTo === item.key && "opacity-50 pointer-events-none"
            )}
          >
            <div className="relative aspect-[3/5] w-full min-h-[180px] mx-2 overflow-hidden bg-muted sm:min-h-[260px] md:min-h-[320px] lg:min-h-[380px]">
              <Image
                src={item.src}
                alt={item.label}
                fill
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                sizes="(max-width: 640px) 42vw, 20vw"
                unoptimized
              />
            </div>
            <p
              className={cn(
                'border-t border-border px-1 py-3 text-center text-[10px] font-medium uppercase leading-snug tracking-wide text-foreground sm:px-2 sm:text-xs md:text-sm',
                labelBg
              )}
            >
              {item.label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  const { isAuthenticated, user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [trendingProducts, setTrendingProducts] = useState<Product[]>([]);
  const [personalizedProducts, setPersonalizedProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [categoriesRes, productsRes, trendingRes] = await Promise.all([
          productsAPI.getCategories(),
          productsAPI.getProducts({ limit: 48 }),
          productsAPI.getTrendingProducts({ limit: 5 }),
        ]);

        if (categoriesRes.data) {
          setCategories(categoriesRes.data as Category[]);
        }
        if (productsRes.data) {
          const response = productsRes.data as { items: Product[] };
          setProducts(response.items || []);
        }
        if (trendingRes.data) {
          const trendingResponse = trendingRes.data as { items: Product[] };
          setTrendingProducts(trendingResponse.items || []);
        }
      } catch (error) {
        console.error('Failed to load data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  // Load personalized recommendations for logged-in users
  useEffect(() => {
    const loadPersonalized = async () => {
      if (!isAuthenticated || !user?.email) return;

      try {
        const personalizedRes = await recommendationsAPI.getPersonalized(user.email, 5);
        if (personalizedRes.data) {
          const personalizedData = personalizedRes.data as { items: Product[] };
          setPersonalizedProducts(personalizedData.items || []);
        }
      } catch (error) {
        console.log('Khong the tai goi y ca nhan hoa');
      }
    };

    loadPersonalized();
  }, [isAuthenticated, user]);

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 5000); // thay doi anh moi 5 giay

    return () => clearInterval(interval);
  }, []);

  const trendingItems = buildSpotlightFive(trendingProducts, 0, 'trend', TRENDING_SPOTLIGHT_FALLBACK);
  const newArrivalsItems = buildSpotlightFive(products, 0, 'new', NEW_ARRIVAL_FALLBACK);
  const inspirationItems = buildInspirationStrip(products);

  // Build personalized spotlight items
  const personalizedItems = personalizedProducts.slice(0, 5).map((p, i) => ({
    key: `personalized-${p.id}`,
    href: `/products/${p.id}`,
    label: (p.name || 'San pham').toUpperCase(),
    src: p.image_url || HERO_IMAGES[i % HERO_IMAGES.length],
  }));

  return (
    <>
      <Header />
      <main className="flex-1">
        {/* Hero Section - Noi dung gan goi duoi ben trai */}
        <section className="relative h-screen min-h-[700px] overflow-hidden">
          {/* Background images */}
          <div className="absolute inset-0">
            {HERO_IMAGES.map((img, index) => (
              <div
                key={index}
                className={cn(
                  "absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-[1500ms] ease-in-out",
                  index === currentIndex ? 'opacity-100' : 'opacity-0'
                )}
                style={{ backgroundImage: `url(${img})` }}
              />
            ))}
            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/30" />
          </div>

          {/* Noi dung - Gan goi duoi ben trai */}
          <div className="absolute bottom-0 left-0 right-0 z-10 px-6 sm:px-12 lg:px-16 pb-16 sm:pb-20 lg:pb-24">
            <div className="max-w-xl sm:max-w-2xl lg:max-w-3xl">
            {!isAuthenticated && (
                  <Link href="/auth/login">
                    <Button className="bg-transparent text-white hover:bg-white/40 hover:border-white px-6 sm:px-10 py-2 sm:py-3 text-xl sm:text-base uppercase tracking-wider font-bold transition-all duration-300">
                      Summer's Collection
                    </Button>
                  </Link>
                )}
              <p className="text-sm sm:text-base lg:text-lg text-white/90 mb-6 sm:mb-8 max-w-lg leading-relaxed">
                Khám phá bộ sưu tập thời trang cao cấp với các mẫu thiết kế độc quyền.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                {/* <Link href="/products">
                  <Button className="border border-white bg-white/10 text-white hover:bg-white/40 hover:border-white px-6 sm:px-10 py-2 sm:py-3 text-sm sm:text-base uppercase tracking-wider font-medium transition-all duration-300">
                    Kham Pha Ngay
                  </Button>
                </Link> */}
                
              </div>
            </div>
          </div>

          {/* Dots indicator */}
          <div className="absolute bottom-8 right-6 sm:right-12 lg:right-16 z-20 flex gap-3">
            {HERO_IMAGES.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={cn(
                  "w-2 h-2 rounded-full transition-all duration-300",
                  index === currentIndex 
                    ? 'bg-white w-6' 
                    : 'bg-white/40 hover:bg-white/60'
                )}
              />
            ))}
          </div>

          {/* Scroll indicator */}
          {/* <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 animate-bounce">
            <span className="text-white/60 text-xs uppercase tracking-wider">Cuon xuong</span>
            <svg className="w-5 h-5 text-white/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div> */}
        </section>

        {/* Categories Section - Thiet ke nhu hinh anh */}
        <section className="py-16 sm:py-20 bg-background">
          <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className='flex items-center justify-center mb-10 sm:mb-14'>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-light tracking-tight text-foreground">
                DANH MỤC SẢN PHẨM
              </h2>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {CATEGORY_SLOT_FALLBACK.map((cat, slot) => (
                <Link
                  key={`cat-${slot}`}
                  href={cat.href}
                  className="group relative aspect-[3/4] sm:aspect-[3/4] overflow-hidden bg-muted"
                >
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
                    unoptimized
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6">
                    <h3 className="text-white text-base sm:text-lg lg:text-xl font-medium tracking-wide mb-1 sm:mb-2">
                      {cat.name}
                    </h3>
                    <span className="inline-flex items-center text-white/80 text-xs sm:text-sm uppercase tracking-widest group-hover:text-white transition-colors duration-300">
                      <span>Mua ngay</span>
                      <svg className="w-4 h-4 ml-2 transform group-hover:translate-x-1 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Personalized Recommendations for logged-in users */}
        {isAuthenticated && personalizedProducts.length > 0 && (
          <section className="py-16 sm:py-20 bg-background">
            <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-center justify-center mb-10 sm:mb-14">
                <div className="text-center">
                  <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground">
                    DÀNH CHO BẠN
                  </h2>
                  <p className="text-sm sm:text-base text-muted-foreground mt-3">
                    Gợi ý sản phẩm dựa trên sở thích của bạn
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6">
                {personalizedItems.map((item) => (
                  <Link
                    key={item.key}
                    href={item.href}
                    className="group block"
                  >
                    <div className="relative aspect-[3/4] overflow-hidden bg-muted">
                      <Image
                        src={item.src}
                        alt={item.label}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        sizes="(max-width: 640px) 50vw, 20vw"
                        unoptimized
                      />
                    </div>
                    <p className="mt-4 text-xs sm:text-sm font-medium uppercase tracking-wide text-foreground line-clamp-2">
                      {item.label}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Xu huong — mot hang 5 anh doc full width, nhan can giua duoi anh */}
        <section className="py-16 sm:py-20 bg-secondary">
          <div className="max-w-8xl mx-auto mb-10 flex flex-col gap-4 px-4 sm:px-6 sm:flex-row sm:items-end sm:justify-between lg:px-8">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              XU HƯỚNG HIỆN NAY
            </h2>
            <Link
              href="/products"
              className="text-xs uppercase tracking-widest text-foreground transition-colors hover:text-accent"
            >
              Xem Tất Cả →
            </Link>
          </div>

          {isLoading ? (
            <div className="py-16 text-center text-muted-foreground">Đang tải...</div>
          ) : (
            <div className="w-full">
              <SpotlightFiveRow items={trendingItems} variant="secondary" />
            </div>
          )}
        </section>

        {/* Hang moi — cung layout 5 cot voi Xu huong; du lieu san pham tiep theo */}
        <section className="bg-background py-16 sm:py-20">
          <div className="mx-auto mb-10 flex max-w-8xl flex-col gap-4 px-4 sm:flex-row sm:items-end sm:justify-between sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">HÀNG MỚI</h2>
            <Link
              href="/products"
              className="text-xs uppercase tracking-widest text-foreground transition-colors hover:text-accent"
            >
              Xem Tất Cả →
            </Link>
          </div>
          {isLoading ? (
            <div className="py-16 text-center text-muted-foreground">Đang tải...</div>
          ) : (
            <div className="w-full">
              <SpotlightFiveRow items={newArrivalsItems} variant="background" />
            </div>
          )}
        </section>

        {/* Cam hung thoi trang — nhieu anh, cuon ngang + mui ten */}
        <section className="bg-secondary py-16 sm:py-20">
          <div className="mx-auto mb-10 flex max-w-8xl flex-col gap-4 px-4 sm:flex-row sm:items-end sm:justify-between sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">CẢM HỨNG THỜI TRANG</h2>
            <Link
              href="/products"
              className="text-xs uppercase tracking-widest text-foreground transition-colors hover:text-accent"
            >
              Xem Tat Ca →
            </Link>
          </div>
          {isLoading ? (
            <div className="py-16 text-center text-muted-foreground">Đang tải...</div>
          ) : (
            <InspirationCarousel items={inspirationItems} variant="secondary" />
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}

