'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/context';
import { ShoppingCart, User, Menu, X, Search, Shield } from 'lucide-react';
import { useEffect, useState, useRef } from 'react';
import { cn } from '@/lib/utils';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';

const shopCategories = [
  { label: 'SUMMER COLLECTION', href: '/summer-collection' },
  { label: 'Túi xách', href: '/categorys/Bags' },
  { label: 'Ví', href: '/categorys/Wallet' },
  { label: 'Giày dép', href: '/categorys/Shoes' },
  { label: 'Phụ kiện', href: '/categorys/Accessory' },
  { label: 'Tất cả sản phẩm', href: '/products' },
];

function LogoMark({
  scrolled,
  className,
}: {
  scrolled: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'font-light tracking-widest uppercase transition-all duration-300 ease-out',
        scrolled
          ? 'text-base sm:text-2xl tracking-[0.2em] text-foreground'
          : 'text-4xl sm:text-6xl md:text-6xl tracking-[0.35em] text-white',
        className
      )}
    >
      Fashion<span className="font-semibold">House</span>
    </div>
  );
}

export default function Header() {
  const { isAuthenticated, isAdmin, logout, user } = useAuth();
  const pathname = usePathname();
  const isHomePage = pathname === '/';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const ticking = useRef(false);

  useEffect(() => {
    const handleScroll = () => {
      if (!ticking.current) {
        window.requestAnimationFrame(() => {
          const y = window.scrollY;
          setScrolled(y > 50);
          ticking.current = false;
        });
        ticking.current = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const messages = [
    'Miễn phí vận chuyển cho khách hàng mới',
    'Dễ dàng đổi trả trong vòng 03 ngày từ khi nhận sản phẩm.',
    'Dẫn đầu thị trường thời trang - Đảm bảo chất lượng sản phẩm.',
    'Phương thức thanh toán bằng ZaloPay, Momo và thanh toán khi nhận hàng.',
  ];

  const navLinkClass = cn(
    'text-sm uppercase tracking-wider transition-colors duration-200',
    scrolled
      ? 'text-foreground hover:text-accent'
      : 'text-white hover:text-white/80'
  );

  const iconLinkClass = cn(
    'transition-colors duration-200',
    scrolled ? 'text-foreground hover:text-accent' : 'text-white hover:text-white/80'
  );

  const subtleRuleClass = scrolled ? 'bg-border' : 'bg-white/40';

  const authTextClass = cn(
    'text-lg uppercase tracking-wider transition-colors duration-200',
    scrolled ? 'text-foreground hover:text-accent' : 'text-white hover:text-white/80'
  );

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300 ease-out',
        scrolled
          ? 'bg-background/95 backdrop-blur-md shadow-sm border-b border-border'
          : 'bg-gradient-to-b from-black/60 via-black/40 to-transparent'
      )}
    >
      {/* Top Announcement Bar */}
      <div
        className="w-full overflow-hidden py-2 text-[14px] tracking-wide"
        style={{
          background: 'var(--primary)',
          color: 'var(--primary-foreground)',
        }}
      >
        <div className="announcement-marquee-track">
          {messages.map((msg, i) => (
            <span key={i} className="mx-12 inline-block shrink-0">
              {msg}
            </span>
          ))}
          {messages.map((msg, i) => (
            <span key={`dup-${i}`} className="mx-12 inline-block shrink-0">
              {msg}
            </span>
          ))}
        </div>
      </div>

      <div className="max-w-9xl mx-4 px-4 sm:px-6 lg:px-8">
        {/* Desktop: Homepage = hero layout (nav + logo centered); Other pages = compact single row */}
        <div className="hidden lg:block">
          <div
            className={cn(
              'relative flex transition-all duration-300 ease-out',
              isHomePage
                ? cn('flex-col', scrolled ? 'py-2' : 'pb-10 pt-4')
                : 'h-16 justify-between items-center'
            )}
          >
            {/* Nav bar - for homepage shows on top, for other pages shows on left */}
            <div
              className={cn(
                'flex items-center',
                isHomePage
                  ? 'justify-between'
                  : 'flex-1'
              )}
            >
              {/* Left nav */}
              <nav className={cn('flex items-center', isHomePage ? 'gap-12' : 'gap-8')}>
                <button
                  type="button"
                  className={cn(navLinkClass, 'cursor-pointer border-0 bg-transparent p-0 text-left')}
                  onClick={() => setShopOpen(true)}
                >
                  SHOP
                </button>
                <Link href="/summer-collection" className={navLinkClass}>
                  SUMMER COLLECTION
                </Link>
              </nav>

              {/* Logo - Homepage: conditional based on scrolled; Other pages: always centered */}
              {!isHomePage && (
                <Link href="/" className="mx-auto" aria-label="Trang chủ">
                  <LogoMark scrolled={true} />
                </Link>
              )}
              {isHomePage && scrolled && (
                <Link
                  href="/"
                  className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2"
                  aria-label="Trang chủ"
                >
                  <LogoMark scrolled={true} />
                </Link>
              )}

              {/* Right icons */}
              <div className={cn('flex items-center gap-6', isHomePage ? '' : 'ml-auto')}>
                <Link href="/products" title="Tim kiem" className={cn('hidden sm:block', iconLinkClass)}>
                  <Search className="w-5 h-5" />
                </Link>
                {isAdmin && (
                  <Link href="/admin" title="Quan tri" className={iconLinkClass}>
                    <Shield className="w-5 h-5" />
                  </Link>
                )}
                <Link href="/cart" title="Gio hang" className={iconLinkClass}>
                  <ShoppingCart className="w-5 h-5" />
                </Link>
                {isAuthenticated ? (
                  <div className="flex items-center gap-4">
                    <Link href="/profile" title="Ho so" className={cn('hidden sm:block', iconLinkClass)}>
                      <User className="w-5 h-5" />
                    </Link>
                    <button type="button" onClick={logout} className={cn('hidden sm:block', authTextClass)}>
                      Dang Xuat
                    </button>
                  </div>
                ) : (
                  <div className="hidden sm:flex items-center gap-4">
                    <Link href="/auth/login" className={authTextClass}>
                      Dang Nhap
                    </Link>
                    <div className={cn('w-px h-4', subtleRuleClass)} />
                    <Link href="/auth/register" className={authTextClass}>
                      Dang Ky
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Homepage extra logo row when not scrolled */}
            {isHomePage && !scrolled && (
              <div className="flex justify-center pt-6">
                <Link href="/" aria-label="Trang chu">
                  <LogoMark scrolled={false} />
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile */}
        <div className="lg:hidden">
          <div className="relative flex h-14 items-center justify-between">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={iconLinkClass}
              aria-expanded={mobileMenuOpen}
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link href="/" className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
              <LogoMark scrolled={!isHomePage || scrolled} />
            </Link>
            <Link href="/cart" title="Gio hang" className={iconLinkClass}>
              <ShoppingCart className="w-5 h-5" />
            </Link>
          </div>

          {mobileMenuOpen && (
            <div
              className={cn(
                'border-t py-6 space-y-6',
                scrolled ? 'border-border bg-background' : 'border-white/20 bg-black/50 backdrop-blur-md'
              )}
            >
              <nav className="space-y-4">
                <button
                  type="button"
                  className={cn(
                    'block w-full text-left text-xs uppercase tracking-wider transition-colors',
                    scrolled ? 'text-foreground hover:text-accent' : 'text-white hover:text-white/80'
                  )}
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setShopOpen(true);
                  }}
                >
                  SHOP
                </button>
                <Link
                  href="/categorys/Wallet"
                  className={cn(
                    'block text-xs uppercase tracking-wider transition-colors',
                    scrolled ? 'text-foreground hover:text-accent' : 'text-white hover:text-white/80'
                  )}
                >
                  Vi
                </Link>
                <Link
                  href="/categorys/Bags"
                  className={cn(
                    'block text-xs uppercase tracking-wider transition-colors',
                    scrolled ? 'text-foreground hover:text-accent' : 'text-white hover:text-white/80'
                  )}
                >
                  Tui Xach
                </Link>
                <Link
                  href="/categorys/Shoes"
                  className={cn(
                    'block text-xs uppercase tracking-wider transition-colors',
                    scrolled ? 'text-foreground hover:text-accent' : 'text-white hover:text-white/80'
                  )}
                >
                  Giay Dep
                </Link>
                <Link
                  href="/categorys/Accessory"
                  className={cn(
                    'block text-xs uppercase tracking-wider transition-colors',
                    scrolled ? 'text-foreground hover:text-accent' : 'text-white hover:text-white/80'
                  )}
                >
                  Phu Kien
                </Link>
                <Link
                  href="/products"
                  className={cn(
                    'block text-xs uppercase tracking-wider transition-colors',
                    scrolled ? 'text-foreground hover:text-accent' : 'text-white hover:text-white/80'
                  )}
                >
                  Tat Ca San Pham
                </Link>
              </nav>

              {isAuthenticated ? (
                <div className={cn('space-y-3 pt-4 border-t', scrolled ? 'border-border' : 'border-white/20')}>
                  <Link
                    href="/profile"
                    className={cn(
                      'block text-xs uppercase tracking-wider',
                      scrolled ? 'text-foreground hover:text-accent' : 'text-white hover:text-white/80'
                    )}
                  >
                    Ho So
                  </Link>
                  <button type="button" onClick={logout} className={cn('block text-lg uppercase tracking-wider', authTextClass)}>
                    Dang Xuat
                  </button>
                </div>
              ) : (
                <div className={cn('space-y-3 pt-4 border-t', scrolled ? 'border-border' : 'border-white/20')}>
                  <Link href="/auth/login" className={cn('block text-lg uppercase tracking-wider', authTextClass)}>
                    Dang Nhap
                  </Link>
                  <Link href="/auth/register" className={cn('block text-lg uppercase tracking-wider', authTextClass)}>
                    Dang Ky
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <Sheet open={shopOpen} onOpenChange={setShopOpen}>
        <SheetContent side="left" className="w-full gap-0 border-r p-0 sm:max-w-sm">
          <SheetHeader className="border-b border-border px-6 py-5 text-left">
            <SheetTitle className="text-2xl font-semibold uppercase tracking-[0.2em]">Danh muc</SheetTitle>
            <SheetDescription className="sr-only">Chon danh muc san pham</SheetDescription>
          </SheetHeader>
          <nav className="flex flex-col px-4 py-8" aria-label="Danh muc cua hang">
            {shopCategories.map(({ label, href }, i) => (
              <SheetClose asChild key={`${i}-${label}`}>
                <Link
                  href={href}
                  className="rounded-none px-4 py-6 text-lg uppercase tracking-wider text-foreground transition-colors hover:bg-muted hover:text-accent"
                >
                  {label}
                </Link>
              </SheetClose>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  );
}
