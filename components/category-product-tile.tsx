'use client';

import Link from 'next/link';
import { ShoppingCart, Heart } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useWishlist } from '@/lib/wishlist-context';
import { useAuth } from '@/lib/context';

interface CategoryProductTileProps {
  product: {
    id: string | number;
    name: string;
    price: number;
    image_url?: string;
    color?: string;
    discount?: number;
  };
  compact?: boolean;
}

export default function CategoryProductTile({ product, compact }: CategoryProductTileProps) {
  const { toggleWishlist, isWishlisted } = useWishlist();
  const { token } = useAuth();

  const productId = String(product.id);
  const wishlisted = isWishlisted(productId);
  const hasDiscount = product.discount != null && product.discount > 0;

  const finalPrice = hasDiscount
    ? product.price * (1 - (product.discount ?? 0) / 100)
    : product.price;

  const fmt = (price: number) =>
    new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      minimumFractionDigits: 0,
    }).format(price);

  const colors = product.color
    ? product.color.split(',').map((c) => c.trim()).filter(Boolean)
    : [];

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(productId);
  };

  const handleBuyClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!token) {
      window.location.href = '/auth/login';
      return;
    }
    // TODO: add to cart via cartAPI
  };

  return (
    <Link href={`/products/${product.id}`} className="group block">
      {/* Image container */}
      <div
        className={cn(
          'relative mb-3 aspect-square overflow-hidden bg-[#f4f4f4]',
          compact ? 'mb-2' : 'mb-3'
        )}
      >
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
            Không ảnh
          </div>
        )}

        {/* Discount badge */}
        {hasDiscount && (
          <div className="absolute left-0 top-0 bg-red-500 px-2 py-0.5 text-[10px] font-medium uppercase text-white">
            -{product.discount}%
          </div>
        )}

        {/* Wishlist heart button */}
        <button
          onClick={handleWishlistClick}
          className={cn(
            'absolute right-2 top-2 rounded-full p-1.5 transition-all duration-200',
            'opacity-0 group-hover:opacity-100',
            'hover:scale-110 active:scale-95',
            wishlisted
              ? 'bg-red-500 text-white hover:bg-red-600'
              : 'bg-white/90 text-gray-500 hover:bg-white hover:text-red-500'
          )}
          title={wishlisted ? 'Xóa khỏi yêu thích' : 'Thêm vào yêu thích'}
        >
          <Heart
            className={cn('h-4 w-4', wishlisted && 'fill-current')}
          />
        </button>

        {/* Hover overlay with color swatches + buttons */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent px-3 pb-3 pt-8 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          {/* Color swatches */}
          {colors.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-1">
              {colors.slice(0, 6).map((color, i) => (
                <span
                  key={i}
                  className="inline-block rounded-full border border-white/40 bg-white/20 px-2 py-0.5 text-[10px] text-white backdrop-blur-sm"
                >
                  {color}
                </span>
              ))}
              {colors.length > 6 && (
                <span className="rounded-full border border-white/40 bg-white/20 px-2 py-0.5 text-[10px] text-white backdrop-blur-sm">
                  +{colors.length - 6}
                </span>
              )}
            </div>
          )}

          {/* Action buttons */}
          <div className="flex gap-2">
            <button
              onClick={handleBuyClick}
              className={cn(
                'flex flex-1 items-center justify-center gap-1.5 rounded-sm py-1.5 text-xs font-medium transition-colors',
                'bg-white text-black hover:bg-gray-100 active:bg-gray-200'
              )}
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              Mua hàng
            </button>
          </div>
        </div>
      </div>

      {/* Product info */}
      <div className={cn('space-y-1', compact && 'space-y-0.5')}>
        <h3
          className={cn(
            'line-clamp-2 font-normal leading-snug text-foreground transition-colors group-hover:text-accent',
            compact ? 'text-[11px] md:text-xs' : 'text-xs md:text-sm'
          )}
        >
          {product.name}
        </h3>
        <div className="flex flex-wrap items-center gap-2">
          <p
            className={cn(
              'font-light tracking-wide',
              compact ? 'text-[11px]' : 'text-xs md:text-sm'
            )}
          >
            {fmt(finalPrice)}
          </p>
          {hasDiscount && (
            <p className={cn('text-muted-foreground line-through', compact ? 'text-[10px]' : 'text-xs')}>
              {fmt(product.price)}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
