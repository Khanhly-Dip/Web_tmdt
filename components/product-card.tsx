'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/context';
import { cartAPI } from '@/lib/api';

interface Category {
  id: string | number;
  name: string;
}

interface ProductCardProps {
  product: {
    id: string | number;
    name: string;
    price: number;
    image_url?: string;
    color?: string | null;
    discount?: number;
    category: Category;
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const [isAdding, setIsAdding] = useState(false);
  const { isAuthenticated, token } = useAuth();

  const handleAddToCart = async () => {
    if (!isAuthenticated || !token) {
      window.location.href = '/auth/login';
      return;
    }

    setIsAdding(true);
    try {
      await cartAPI.addToCart(token, {
        product_id: product.id,
        quantity: 1,
      });
      alert('Thêm vào giỏ hàng thành công!');
    } catch (error) {
      alert('Lỗi khi thêm vào giỏ hàng');
      console.error(error);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <Link href={`/products/${product.id}`}>
      <div className="h-full flex flex-col group">
        {/* Image Container */}
        <div className="relative w-full aspect-square bg-secondary overflow-hidden mb-4">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-muted text-muted-foreground">
              <div className="text-center">
                <div className="text-sm">No Image</div>
              </div>
            </div>
          )}
          
          {/* Quick Add Button */}
          <button
            onClick={(e) => {
              e.preventDefault();
              handleAddToCart();
            }}
            disabled={isAdding}
            className="absolute bottom-0 left-0 right-0 bg-[#b2b2b270] text-foreground-alt py-3 text-xs uppercase tracking-wider font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            title="Thêm vào giỏ hàng"
          >
            {isAdding ? 'Đang thêm...' : '+ Thêm vào giỏ'}
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col">
          {/* Category */}
          <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">
            {product.category.name}
          </div>

          {/* Product Name */}
          <h3 className="text-sm leading-tight text-foreground mb-3 line-clamp-2 group-hover:text-accent transition-colors">
            {product.name}
          </h3>

          {/* Price */}
          <div className="mt-auto pt-3 border-t border-border">
            {product.discount && product.discount > 0 ? (
              <div className="space-y-1">
                <div className="text-xs uppercase tracking-wider text-red-600 font-medium">
                  −{product.discount}%
                </div>
                <div className="text-sm text-muted-foreground line-through">
                  {new Intl.NumberFormat('vi-VN', {
                    style: 'currency',
                    currency: 'VND',
                    minimumFractionDigits: 0,
                  }).format(product.price)}
                </div>
                <div className="text-lg font-light tracking-wide text-foreground">
                  {new Intl.NumberFormat('vi-VN', {
                    style: 'currency',
                    currency: 'VND',
                    minimumFractionDigits: 0,
                  }).format(product.price * (1 - product.discount / 100))}
                </div>
              </div>
            ) : (
              <div className="text-lg font-light tracking-wide text-foreground">
                {new Intl.NumberFormat('vi-VN', {
                  style: 'currency',
                  currency: 'VND',
                  minimumFractionDigits: 0,
                }).format(product.price)}
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
