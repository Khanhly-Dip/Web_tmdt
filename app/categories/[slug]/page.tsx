'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { productsAPI } from '@/lib/api';
import { getCategoryPageBySlug } from '@/lib/category-pages-config';
import CategoryCatalogLayout from '@/components/category-catalog-layout';
import Header from '@/components/header';
import Footer from '@/components/footer';
import { Button } from '@/components/ui/button';

interface CategoryRow {
  id: string | number;
  name: string;
}

function resolveCategoryId(
  def: NonNullable<ReturnType<typeof getCategoryPageBySlug>>,
  categories: CategoryRow[]
): string | number | null {
  if (def.categoryId != null) return def.categoryId;
  if (def.categoryName) {
    const row = categories.find((c) => c.name === def.categoryName);
    return row?.id ?? null;
  }
  return null;
}

export default function CategoryBySlugPage() {
  const params = useParams();
  const slug = params.slug as string;
  const def = getCategoryPageBySlug(slug);

  const [categoryId, setCategoryId] = useState<string | number | null>(null);
  const [categoryName, setCategoryName] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!def) {
      setReady(true);
      return;
    }

    const run = async () => {
      try {
        const res = await productsAPI.getCategories();
        const list = (res.data as CategoryRow[]) || [];
        const id = resolveCategoryId(def, list);
        setCategoryId(id);
        if (id != null) {
          const row = list.find((c) => c.id === id);
          setCategoryName(row?.name ?? def.title ?? def.categoryName ?? null);
        } else {
          setCategoryName(def.title ?? def.categoryName ?? null);
        }
      } catch (e) {
        console.error(e);
        setCategoryId(def.categoryId ?? null);
        setCategoryName(def.title ?? def.categoryName ?? null);
      } finally {
        setReady(true);
      }
    };
    run();
  }, [def, slug]);

  if (!def) {
    return (
      <>
        <Header />
        <div className="flex min-h-[50vh] flex-col items-center justify-center px-4">
          <p className="mb-4 text-muted-foreground">Không tìm thấy danh mục.</p>
          <Link href="/products">
            <Button>Xem sản phẩm</Button>
          </Link>
        </div>
        <Footer />
      </>
    );
  }

  if (!ready || categoryId == null) {
    if (ready && categoryId == null) {
      return (
        <>
          <Header />
          <div className="flex min-h-[50vh] flex-col items-center justify-center px-4">
            <p className="mb-4 max-w-md text-center text-muted-foreground">
              Chưa khớp danh mục với dữ liệu. Kiểm tra <code className="text-foreground">categoryName</code> hoặc{' '}
              <code className="text-foreground">categoryId</code> trong{' '}
              <code className="text-foreground">lib/category-pages-config.ts</code>.
            </p>
            <Link href="/products">
              <Button>Xem sản phẩm</Button>
            </Link>
          </div>
          <Footer />
        </>
      );
    }

    return (
      <>
        <Header />
        <div className="flex min-h-[40vh] items-center justify-center text-muted-foreground">Đang tải...</div>
        <Footer />
      </>
    );
  }

  const displayTitle = def.title ?? categoryName ?? 'Danh mục';

  return (
    <CategoryCatalogLayout
      key={slug}
      categoryId={categoryId}
      displayTitle={displayTitle}
      pageConfig={def}
    />
  );
}
