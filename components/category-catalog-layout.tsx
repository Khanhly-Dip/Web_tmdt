'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { productsAPI } from '@/lib/api';
import type { CategoryPageDefinition } from '@/lib/category-pages-config';
import Header from '@/components/header';
import Footer from '@/components/footer';
import CategoryProductTile from '@/components/category-product-tile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from '@/components/ui/sheet';
import { SlidersHorizontal, LayoutGrid } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CategoryMeta {
  id: string | number;
  name: string;
}

interface Product {
  id: string | number;
  name: string;
  price: number;
  image_url?: string;
  color?: string;
  discount?: number;
  category: CategoryMeta;
}

const LIMIT = 16;
const DESC_COLLAPSE = 200;

type SortKey = 'popular' | 'price-asc' | 'price-desc' | 'name-asc';
type GridDensity = 3 | 4 | 6;

interface CategoryCatalogLayoutProps {
  categoryId: string | number;
  displayTitle: string;
  pageConfig: CategoryPageDefinition;
}

function sortProducts(list: Product[], sort: SortKey): Product[] {
  const copy = [...list];
  if (sort === 'popular') return copy;
  if (sort === 'price-asc') return copy.sort((a, b) => Number(a.price) - Number(b.price));
  if (sort === 'price-desc') return copy.sort((a, b) => Number(b.price) - Number(a.price));
  return copy.sort((a, b) => a.name.localeCompare(b.name, 'vi'));
}

export default function CategoryCatalogLayout({
  categoryId,
  displayTitle,
  pageConfig,
}: CategoryCatalogLayoutProps) {
  const heading = pageConfig.title ?? displayTitle;
  const crumb = pageConfig.breadcrumbCurrent ?? displayTitle;
  const description = pageConfig.description?.trim() ?? '';

  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('popular');
  const [gridDensity, setGridDensity] = useState<GridDensity>(4);
  const [descExpanded, setDescExpanded] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [draftMin, setDraftMin] = useState('');
  const [draftMax, setDraftMax] = useState('');
  const [appliedMin, setAppliedMin] = useState<number | null>(null);
  const [appliedMax, setAppliedMax] = useState<number | null>(null);

  const skip = (page - 1) * LIMIT;
  const totalPages = Math.ceil(total / LIMIT);

  useEffect(() => {
    if (!filterOpen) return;
    setDraftMin(appliedMin != null ? String(appliedMin) : '');
    setDraftMax(appliedMax != null ? String(appliedMax) : '');
  }, [filterOpen, appliedMin, appliedMax]);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const res = await productsAPI.getProducts({
          category_id: categoryId,
          search: searchQuery || undefined,
          skip,
          limit: LIMIT,
        });
        if (res.data) {
          const body = res.data as { items: Product[]; total: number };
          setProducts(body.items || []);
          setTotal(body.total || 0);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [categoryId, skip, searchQuery]);

  const filteredSorted = useMemo(() => {
    let list = products;
    if (appliedMin != null) {
      list = list.filter((p) => Number(p.price) >= appliedMin);
    }
    if (appliedMax != null) {
      list = list.filter((p) => Number(p.price) <= appliedMax);
    }
    return sortProducts(list, sort);
  }, [products, sort, appliedMin, appliedMax]);

  const showDescToggle = description.length > DESC_COLLAPSE;
  const descShown =
    !showDescToggle || descExpanded ? description : `${description.slice(0, DESC_COLLAPSE).trim()}…`;

  const gridClass =
    gridDensity === 6
      ? 'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 md:gap-4'
      : gridDensity === 4
        ? 'grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 md:gap-6'
        : 'grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6';

  const rangeStart = products.length ? skip + 1 : 0;
  const rangeEnd = skip + products.length;
  const priceFiltered =
    appliedMin != null || appliedMax != null ? filteredSorted.length !== products.length : false;

  const applyFilters = () => {
    const minV = draftMin.trim() ? Number(draftMin.replace(/\D/g, '')) : null;
    const maxV = draftMax.trim() ? Number(draftMax.replace(/\D/g, '')) : null;
    setAppliedMin(minV != null && !Number.isNaN(minV) ? minV : null);
    setAppliedMax(maxV != null && !Number.isNaN(maxV) ? maxV : null);
    setFilterOpen(false);
  };

  const clearFilters = () => {
    setDraftMin('');
    setDraftMax('');
    setAppliedMin(null);
    setAppliedMax(null);
    setFilterOpen(false);
  };

  const featured = pageConfig.featuredStyles ?? [];
  const subNav = pageConfig.subNavItems ?? [];

  return (
    <>
      <Header />
      <main className="flex-1 bg-background">
        <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12 mt-16">
          <Breadcrumb className="mb-8">
            <BreadcrumbList className="text-sm text-muted-foreground sm:text-base">
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/">Trang chủ</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="text-foreground/40 [&>svg]:hidden">
                <span className="px-1">|</span>
              </BreadcrumbSeparator>
              <BreadcrumbItem>
                <BreadcrumbPage className="font-normal">{crumb}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <header className="mb-10 text-center md:mb-14">
            <h1 className="text-2xl font-semibold uppercase tracking-[0.12em] text-foreground md:text-3xl lg:text-4xl">
              {heading}
            </h1>
            {description ? (
              <div className="mx-auto mt-6 max-w-3xl text-left text-sm leading-relaxed text-muted-foreground md:text-center md:text-base">
                <p className="inline md:block">
                  {descShown}
                  {showDescToggle && (
                    <button
                      type="button"
                      onClick={() => setDescExpanded((e) => !e)}
                      className="ml-1 inline text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
                    >
                      {descExpanded ? 'Thu gọn' : 'Xem thêm'}
                    </button>
                  )}
                </p>
              </div>
            ) : null}
          </header>

          {featured.length > 0 ? (
            <section
              className="mb-12 flex justify-center gap-6 overflow-x-auto pb-2 md:mb-14 md:gap-10"
              aria-label="Bộ sưu tập nổi bật"
            >
              {featured.map((item, i) => {
                const inner = (
                  <>
                    <div className="mx-auto mb-3 h-24 w-24 overflow-hidden rounded-full border border-border bg-muted shadow-sm md:h-28 md:w-28">
                      <img src={item.image} alt="" className="h-full w-full object-cover" />
                    </div>
                    <p className="max-w-[100px] text-center text-xs font-medium leading-tight text-foreground md:max-w-[120px] md:text-sm">
                      {item.label}
                    </p>
                  </>
                );
                return item.href ? (
                  <Link key={i} href={item.href} className="shrink-0 text-center transition-opacity hover:opacity-80">
                    {inner}
                  </Link>
                ) : (
                  <div key={i} className="shrink-0 text-center">
                    {inner}
                  </div>
                );
              })}
            </section>
          ) : null}

          {subNav.length > 0 ? (
            <nav
              className="mb-8 flex flex-wrap items-center justify-center gap-x-1 gap-y-2 border-b border-border pb-6 text-xs uppercase tracking-wider text-muted-foreground md:text-sm"
              aria-label="Phân nhóm trong danh mục"
            >
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setPage(1);
                }}
                className={cn(
                  'px-2 transition-colors hover:text-foreground',
                  !searchQuery && 'font-medium text-foreground'
                )}
              >
                Tất cả
              </button>
              {subNav.map((item, i) => (
                <span key={i} className="flex items-center">
                  <span className="mx-2 h-3 w-px bg-border" aria-hidden />
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery(item.search ?? '');
                      setPage(1);
                    }}
                    className={cn(
                      'px-1 transition-colors hover:text-foreground',
                      item.search != null && searchQuery === item.search && 'font-medium text-foreground'
                    )}
                  >
                    {item.label}
                  </button>
                </span>
              ))}
            </nav>
          ) : null}

          <div className="mb-8 flex flex-col gap-4 border-b border-border pb-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="gap-2 rounded-none border-foreground/20 uppercase tracking-wider"
                  onClick={() => setFilterOpen(true)}
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  Lọc
                </Button>
                <SheetContent side="left" className="w-full sm:max-w-md">
                  <SheetHeader>
                    <SheetTitle>Lọc sản phẩm</SheetTitle>
                  </SheetHeader>
                  <div className="mt-6 space-y-4 px-1">
                    <p className="text-sm text-muted-foreground">
                      Lọc theo khoảng giá áp dụng trên <strong>trang hiện tại</strong> (sau khi có API lọc phía
                      server sẽ chính xác toàn bộ danh mục).
                    </p>
                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-wider text-muted-foreground">Giá từ (VNĐ)</label>
                      <Input
                        inputMode="numeric"
                        placeholder="Ví dụ: 100000"
                        value={draftMin}
                        onChange={(e) => setDraftMin(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs uppercase tracking-wider text-muted-foreground">Đến (VNĐ)</label>
                      <Input
                        inputMode="numeric"
                        placeholder="Ví dụ: 2000000"
                        value={draftMax}
                        onChange={(e) => setDraftMax(e.target.value)}
                      />
                    </div>
                  </div>
                  <SheetFooter className="mt-8 flex-col gap-2 sm:flex-col">
                    <Button type="button" className="w-full rounded-none uppercase tracking-wider" onClick={applyFilters}>
                      Áp dụng
                    </Button>
                    <Button type="button" variant="ghost" className="w-full rounded-none" onClick={clearFilters}>
                      Xóa lọc
                    </Button>
                  </SheetFooter>
                </SheetContent>
              </Sheet>

              <div className="flex items-center gap-2">
                <span className="text-xs uppercase tracking-wider text-muted-foreground">Sắp xếp theo</span>
                <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
                  <SelectTrigger size="sm" className="h-9 min-w-[160px] rounded-none border-foreground/20 uppercase tracking-wider">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="popular">Phổ biến nhất</SelectItem>
                    <SelectItem value="price-asc">Giá thấp đến cao</SelectItem>
                    <SelectItem value="price-desc">Giá cao đến thấp</SelectItem>
                    <SelectItem value="name-asc">Tên A–Z</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
              <p className="text-sm text-muted-foreground">
                {products.length > 0 ? (
                  <>
                    Hiển thị{' '}
                    <span className="text-foreground">
                      {rangeStart} – {rangeEnd}
                    </span>{' '}
                    trong tổng số <span className="text-foreground">{total}</span> sản phẩm
                    {priceFiltered && (
                      <span className="mt-1 block text-xs">
                        Sau lọc giá trên trang này: {filteredSorted.length} sản phẩm
                      </span>
                    )}
                  </>
                ) : !isLoading ? (
                  'Không có sản phẩm'
                ) : null}
              </p>

              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1 text-xs uppercase tracking-wider text-muted-foreground">
                  <LayoutGrid className="h-4 w-4" />
                  Xem theo
                </span>
                <div className="flex rounded-none border border-border">
                  {([3, 4, 6] as const).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setGridDensity(n)}
                      className={cn(
                        'px-3 py-1.5 text-xs font-medium transition-colors',
                        gridDensity === n ? 'bg-foreground text-background' : 'hover:bg-muted'
                      )}
                      aria-pressed={gridDensity === n}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="py-20 text-center text-muted-foreground">Đang tải sản phẩm...</div>
          ) : filteredSorted.length > 0 ? (
            <>
              <div className={gridClass}>
                {filteredSorted.map((product) => (
                  <CategoryProductTile key={product.id} product={product} compact={gridDensity === 6} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-14 flex flex-wrap justify-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-none uppercase tracking-wider"
                    disabled={page === 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Trang trước
                  </Button>
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum = i + 1;
                    if (totalPages > 5) {
                      if (page > 3) pageNum = page - 2 + i;
                      if (page > totalPages - 3) pageNum = totalPages - 4 + i;
                    }
                    return (
                      <Button
                        key={pageNum}
                        type="button"
                        variant={pageNum === page ? 'default' : 'outline'}
                        size="sm"
                        className="rounded-none min-w-[2.5rem]"
                        onClick={() => setPage(pageNum)}
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-none uppercase tracking-wider"
                    disabled={page === totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Trang sau
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="py-20 text-center text-muted-foreground">
              {products.length > 0
                ? 'Không có sản phẩm nào khớp bộ lọc giá trên trang này.'
                : 'Chưa có sản phẩm trong danh mục này.'}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
