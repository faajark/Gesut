USE plasticlove;

INSERT INTO products (id, name, type, description) VALUES
  (1, 'Plastik HD', 'hd', 'Kantong High Density, tipis tapi kuat. Cocok untuk kantong belanja dan toko.'),
  (3, 'Plastik PP', 'pp', 'Polypropylene mengkilap dan kaku. Cocok untuk kemasan yang ingin terlihat rapi.'),
  (4, 'Plastik Kemasan', 'kemasan', 'Kemasan berdiri (standing pouch) untuk produk UMKM seperti makanan dan kopi.');

INSERT INTO product_options (product_id, kind, value, label, sort_order) VALUES
  (1, 'color', '#e6f1f7', 'Bening', 1), (1, 'color', '#f5f5f5', 'Putih', 2),
  (1, 'color', '#1f1f1f', 'Hitam', 3), (1, 'color', '#d62828', 'Merah', 4),
  (1, 'color', '#facc15', 'Kuning', 5), (1, 'color', '#15803d', 'Hijau', 6),
  (1, 'color', '#1d4ed8', 'Biru', 7), (1, 'color', '#7e22ce', 'Ungu', 8),
  (1, 'color', '#f472b6', 'Pink', 9), (1, 'color', '#f97316', 'Orange', 10),
  (1, 'size', '17-24', 'Uk. 17 / 24', 1), (1, 'size', '28-35', 'Uk. 28 / 35', 2), (1, 'size', '40-50', 'Uk. 40 / 50', 3),
  (3, 'color', '#eaf6fb', 'Bening', 1), (3, 'color', '#f5f5f5', 'Putih', 2),
  (3, 'color', '#1f1f1f', 'Hitam', 3), (3, 'color', '#d62828', 'Merah', 4),
  (3, 'color', '#1d4ed8', 'Biru', 5), (3, 'color', '#15803d', 'Hijau', 6),
  (3, 'size', '15x30', '15 x 30 cm', 1), (3, 'size', '20x35', '20 x 35 cm', 2), (3, 'size', '23x35', '23 x 35 cm', 3),
  (4, 'color', '#f5f5f5', 'Putih', 1), (4, 'color', '#1f1f1f', 'Hitam', 2),
  (4, 'color', '#d62828', 'Merah', 3), (4, 'color', '#1d4ed8', 'Biru', 4),
  (4, 'color', '#15803d', 'Hijau', 5), (4, 'color', '#facc15', 'Kuning', 6), (4, 'color', '#7c4a21', 'Cokelat', 7),
  (4, 'size', '15x30', '15 x 30 cm', 1), (4, 'size', '20x35', '20 x 35 cm', 2), (4, 'size', '23x35', '23 x 35 cm', 3);
