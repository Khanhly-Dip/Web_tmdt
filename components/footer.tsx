import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground">
      {/* Main Footer */}
      <div className="max-w-8xl mx-10 px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="space-y-6 ">
            <div className="text-4xl font-light tracking-widest uppercase">
              Fashion<span className="font-semibold">House</span>
            </div>
            <p className="text-sm leading-relaxed opacity-75">
              Khám phá bộ sưu tập thời trang cao cấp với các mẫu thiết kế độc quyền và chất lượng tốt nhất.
            </p>
          </div>

          {/* Shop */}
          <div>
            <h4 className="text-lg uppercase tracking-widest font-semibold mb-6 ml-24">Danh Mục</h4>
            <ul className="space-y-3 text-lg ml-24">
              <li>
                <Link href="/categories/vi" className="opacity-75 hover:opacity-100 transition-opacity">
                  Ví
                </Link>
              </li>
              <li>
                <Link href="/categories/giay-dep" className="opacity-75 hover:opacity-100 transition-opacity">
                  Giày Dép
                </Link>
              </li>
              <li>
                <Link href="/categories/phu-kien" className="opacity-75 hover:opacity-100 transition-opacity">
                  Phụ Kiện
                </Link>
              </li>
              <li>
                <Link href="/products" className="opacity-75 hover:opacity-100 transition-opacity">
                  Tất Cả Sản Phẩm
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="text-lg uppercase tracking-widest font-semibold mb-6 ml-24">Dịch Vụ</h4>
            <ul className="space-y-3 text-lg ml-24">
              <li>
                <Link href="#" className="opacity-75 hover:opacity-100 transition-opacity">
                  Liên Hệ Chúng Tôi
                </Link>
              </li>
              <li>
                <Link href="#" className="opacity-75 hover:opacity-100 transition-opacity">
                  Vận Chuyển & Giao Hàng
                </Link>
              </li>
              <li>
                <Link href="#" className="opacity-75 hover:opacity-100 transition-opacity">
                  Trả Hàng & Hoàn Tiền
                </Link>
              </li>
              <li>
                <Link href="#" className="opacity-75 hover:opacity-100 transition-opacity">
                  Câu Hỏi Thường Gặp
                </Link>
              </li>
            </ul>
          </div>

          {/* Information */}
          <div>
            <h4 className="text-lg uppercase tracking-widest font-semibold mb-6 ml-24">Thông Tin</h4>
            <ul className="space-y-3 text-lg  ml-24">
              <li>
                <Link href="#" className="opacity-75 hover:opacity-100 transition-opacity">
                  Về Chúng Tôi
                </Link>
              </li>
              <li>
                <Link href="#" className="opacity-75 hover:opacity-100 transition-opacity">
                  Chính Sách Bảo Mật
                </Link>
              </li>
              <li>
                <Link href="#" className="opacity-75 hover:opacity-100 transition-opacity">
                  Điều Khoản Sử Dụng
                </Link>
              </li>
              <li>
                <Link href="#" className="opacity-75 hover:opacity-100 transition-opacity">
                  Tuyển Dụng
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-primary-foreground/20 pt-8">
          {/* Bottom Info */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8 text-lg">
            <div>
              <div className="text-xl uppercase tracking-widest font-semibold mb-2 opacity-75">Điện Thoại</div>
              <div className="text-lg">1900-xxxx</div>
            </div>
            <div>
              <div className="text-xl uppercase tracking-widest font-semibold mb-2 opacity-75">Email</div>
              <div className="text-lg">support@fashionhouse.vn</div>
            </div>
            <div>
              <div className="text-xl uppercase tracking-widest font-semibold mb-2 opacity-75">Địa Chỉ</div>
              <div className="text-lg">TP. Hồ Chí Minh, Việt Nam</div>
            </div>
          </div>

          {/* Copyright */}
          <div className="flex flex-col sm:flex-row justify-between items-center pt-6 border-t border-primary-foreground/20 text-xs opacity-75">
            <p>&copy; 2024 FashionHouse. Tất cả quyền được bảo lưu.</p>
            <div className="flex gap-4 mt-4 sm:mt-0">
              <a href="#" className="hover:opacity-100 transition-opacity">Facebook</a>
              <a href="#" className="hover:opacity-100 transition-opacity">Instagram</a>
              <a href="#" className="hover:opacity-100 transition-opacity">Twitter</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
