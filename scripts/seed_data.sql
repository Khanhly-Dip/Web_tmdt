-- Insert Categories
INSERT INTO categories (name, description) VALUES
('Quần áo', 'Áo, quần, áo khoác và các loại trang phục'),
('Giày dép', 'Giày, dép, boots và các loại footwear'),
('Phụ kiện', 'Túi, dây lưng, mũ và các phụ kiện thời trang');

-- Insert Sample Products - Quần áo
INSERT INTO products (name, description, price, quantity, category_id, image_url) VALUES
('Áo thun cơ bản', 'Áo thun cotton 100% thoáng mát', 150000, 50, 1, '/images/tshirt-basic.jpg'),
('Áo sơ mi casual', 'Áo sơ mi nam màu trắng phong cách casual', 350000, 30, 1, '/images/shirt-casual.jpg'),
('Quần jeans xanh', 'Quần jeans nam màu xanh đen chất lượng cao', 450000, 40, 1, '/images/jeans-blue.jpg'),
('Quần jogger tối', 'Quần jogger nam chất liệu cotton thun', 320000, 35, 1, '/images/jogger-dark.jpg'),
('Áo khoác denim', 'Áo khoác nam denim phong cách cổ điển', 550000, 25, 1, '/images/denim-jacket.jpg'),
('Đầm nữ đỏ', 'Đầm nữ màu đỏ thanh lịch cho dạo phố', 480000, 20, 1, '/images/dress-red.jpg'),
('Áo crop top trắng', 'Áo crop top nữ màu trắng phong cách hiện đại', 220000, 45, 1, '/images/crop-top.jpg'),
('Quần shorts jeans', 'Quần shorts jeans nữ phong cách hè', 280000, 38, 1, '/images/shorts-denim.jpg');

-- Insert Sample Products - Giày dép
INSERT INTO products (name, description, price, quantity, category_id, image_url) VALUES
('Giày sneaker trắng', 'Giày sneaker trắng classic unisex', 580000, 60, 2, '/images/sneaker-white.jpg'),
('Giày thể thao chạy bộ', 'Giày chạy bộ cao cấp với công nghệ cushion', 890000, 40, 2, '/images/running-shoes.jpg'),
('Dép lê nữ màu hồng', 'Dép lê nữ màu hồng pastel thoải mái', 180000, 55, 2, '/images/slippers-pink.jpg'),
('Giày boot nam đen', 'Giày boot nam da cao cấp màu đen', 1200000, 15, 2, '/images/boots-black.jpg'),
('Sandal nam bị nước', 'Sandal nam chuyên dùng nước chất lượng', 220000, 50, 2, '/images/sandals-water.jpg'),
('Giày búp bê nữ', 'Giày búp bê nữ khoét chân tinh tế', 320000, 30, 2, '/images/ballet-flats.jpg'),
('Giày cao gót nữ', 'Giày cao gót 7cm màu nude sang trọng', 680000, 25, 2, '/images/heels-nude.jpg'),
('Giày lười nam', 'Giày lười nam đơn giản thanh lịch', 420000, 35, 2, '/images/loafers-mens.jpg');

-- Insert Sample Products - Phụ kiện
INSERT INTO products (name, description, price, quantity, category_id, image_url) VALUES
('Túi tote canvas đen', 'Túi tote nữ canvas dung tích lớn', 320000, 40, 3, '/images/tote-black.jpg'),
('Dây lưng da nâu', 'Dây lưng nam da thật màu nâu cổ điển', 180000, 50, 3, '/images/belt-brown.jpg'),
('Mũ snapback đen', 'Mũ snapback năng động phong cách thể thao', 220000, 45, 3, '/images/cap-snapback.jpg'),
('Túi crossbody đỏ', 'Túi crossbody nữ đỏ gọn nhẹ', 380000, 35, 3, '/images/crossbody-red.jpg'),
('Mũ bucket trắng', 'Mũ bucket unisex trắng tươi sáng', 250000, 55, 3, '/images/bucket-hat.jpg'),
('Túi backpack xanh', 'Túi backpack chất lượng cao cho du lịch', 520000, 30, 3, '/images/backpack-blue.jpg'),
('Khăn quàng cổ đa sắc', 'Khăn quàng cổ vải lụa họa tiết đẹp', 150000, 60, 3, '/images/scarf-pattern.jpg'),
('Kính mát nữ đen', 'Kính mát UV protection phong cách hiện đại', 380000, 40, 3, '/images/sunglasses-black.jpg');
