/**
 * Cấu hình trang danh mục (layout editorial: breadcrumb, mô tả, BST, sub-nav, lưới).
 * Khớp DB: dùng categoryId (chính xác, ưu tiên) hoặc categoryName.
 */
export type CategoryPageVariant = 'default' | 'showcase' | 'minimalStrip';

export interface CategoryFeaturedStyle {
  image: string;
  label: string;
  href?: string;
}

export interface CategorySubNavItem {
  label: string;
  /** Tham số search gửi kèm API /api/products (cùng category_id) */
  search?: string;
}

export interface CategoryPageDefinition {
  slug: string;
  /**
   * categoryId khớp CategoryId trong MySQL.
   * Ưu tiên dùng categoryId thay vì categoryName để tránh lỗi khớp tên.
   */
  categoryId?: string;
  /** Dùng khi chưa biết CategoryId — khớp chính xác CategoryName từ API */
  categoryName?: string;
  /** @deprecated Giữ tương thích; layout mới dùng featuredStyles + typography, không bắt buộc */
  heroImage?: string;
  /** Tiêu đề H1 */
  title?: string;
  /** Nhãn breadcrumb cuối */
  breadcrumbCurrent?: string;
  /** Đoạn mô tả dưới tiêu đề */
  description?: string;
  /** Hàng BST / xu hướng — ảnh tròn + nhãn */
  featuredStyles?: CategoryFeaturedStyle[];
  /** Menu ngang: Túi tote, Túi đeo vai, … */
  subNavItems?: CategorySubNavItem[];
  variant?: CategoryPageVariant;
}

export const CATEGORY_PAGES: CategoryPageDefinition[] = [
  {
    slug: 'tui-xach',
    categoryId: 'Bags',
    title: 'TÚI XÁCH TAY NỮ',
    breadcrumbCurrent: 'Túi',
    description:
      'Khám phá bộ sưu tập túi xách tay nữ với thiết kế thanh lịch, đa dạng từ công sở đến dạo phố. Chất liệu da và canvas cao cấp, phù hợp mọi phong cách. Chọn kiểu tote, đeo vai hay đeo chéo để hoàn thiện set đồ mỗi ngày.',
    featuredStyles: [
      {
        image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=400&q=80',
        label: 'Túi đeo vai',
      },
      {
        image: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=400&q=80',
        label: 'Túi đeo chéo',
      },
      {
        image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&q=80',
        label: 'Túi xách',
      },
      
    ],
    subNavItems: [
      { label: 'Túi tote', search: 'tote' },
      { label: 'Túi đeo vai', search: 'đeo vai' },
      { label: 'Túi xách', search: 'xách' },
      { label: 'Túi đeo chéo', search: 'chéo' },
      { label: 'Túi xách nữ boho', search: 'boho' },
      { label: 'Ba lô', search: 'ba lô' },
    ],
    variant: 'default',
  },
  {
    slug: 'vi',
    categoryId: 'Wallet',
    title: 'VÍ & VÍ CẦM TAY',
    breadcrumbCurrent: 'Ví',
    description:
      'Ví da, ví mini và ví cầm tay cho phong cách gọn gàng, tiện dụng. Thiết kế tối giản, nhiều ngăn đựng thẻ và tiền mặt.',
    featuredStyles: [
      {
        image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=400&q=80',
        label: 'Ví cầm tay',
      },
      {
        image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&q=80',
        label: 'Ví đựng thẻ',
      },
      {
        image: 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?w=400&q=80',
        label: 'Ví dài',
      },
    ],
    subNavItems: [
      { label: 'Ví nam', search: 'nam' },
      { label: 'Ví nữ', search: 'nữ' },
      { label: 'Ví đựng thẻ', search: 'thẻ' },
    ],
    variant: 'default',
  },
  {
    slug: 'giay-dep',
    categoryId: 'Shoes',
    title: 'GIÀY DÉP',
    breadcrumbCurrent: 'Giày dép',
    description:
      'Sneaker, sandal và giày cao gót mới nhất — êm chân, bền form, dễ phối đồ cho mọi dịp.',
    featuredStyles: [
      {
        image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&q=80',
        label: 'Giày sandals',
      },
      {
        image: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&q=80',
        label: 'Giày cao gót',
      },
      {
        image: 'https://images.unsplash.com/photo-1515347619252-60a937bfab32?w=400&q=80',
        label: 'Cao búp bê',
      },
    ],
    subNavItems: [
      { label: 'Sneaker', search: 'sneaker' },
      { label: 'Sandal', search: 'sandal' },
      { label: 'Giày cao gót', search: 'cao gót' },
      { label: 'Dép', search: 'dép' },
    ],
    variant: 'default',
  },
  {
    slug: 'phu-kien',
    categoryId: 'Accessory',
    title: 'PHỤ KIỆN THỜI TRANG',
    breadcrumbCurrent: 'Phụ kiện',
    description:
      'Thắt lưng, mắt kính, trang sức và phụ kiện nhỏ hoàn thiện phong cách của bạn.',
    featuredStyles: [
      {
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80',
        label: 'Móc khóa',
      },
      {
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80',
        label: 'Vòng tay',
      },
      {
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80',
        label: 'Vòng cổ',
      },
      {
        image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400&q=80',
        label: 'Kính mát',
      },
    ],
    subNavItems: [
      { label: 'Thắt lưng', search: 'thắt lưng' },
      { label: 'Mắt kính', search: 'kính' },
    ],
    variant: 'default',
  },
];

export function getCategoryPageBySlug(slug: string): CategoryPageDefinition | undefined {
  return CATEGORY_PAGES.find((p) => p.slug === slug);
}
