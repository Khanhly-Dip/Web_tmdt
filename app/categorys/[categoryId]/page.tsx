'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import CategoryCatalogLayout from '@/components/category-catalog-layout';
import Header from '@/components/header';
import Footer from '@/components/footer';
import { Button } from '@/components/ui/button';
import { getCategoryPageBySlug } from '@/lib/category-pages-config';

/** Map CategoryId → slug để lấy pageConfig (title, description, BST…) */
const CATEGORY_SLUG_MAP: Record<string, string> = {
  Bags: 'tui-xach',
  Wallet: 'vi',
  Shoes: 'giay-dep',
  Accessory: 'phu-kien',
  SummerCol: 'bo-suu-tap-he',
  AutumnCol: 'bo-suu-tap-thu',
};

export default function CategoryByIdPage() {
  const params = useParams();
  const categoryId = params.categoryId as string;

  const slug = CATEGORY_SLUG_MAP[categoryId];
  const def = slug ? getCategoryPageBySlug(slug) : undefined;

  if (!categoryId) {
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

  return (
    <CategoryCatalogLayout
      categoryId={categoryId}
      displayTitle={def?.title ?? def?.breadcrumbCurrent ?? def?.categoryName ?? categoryId}
      pageConfig={def}
    />
  );
}
