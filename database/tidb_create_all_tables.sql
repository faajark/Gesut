-- SQL lengkap untuk membuat semua tabel di TiDB Cloud (database: test)
-- Jalankan di TiDB Cloud Console -> SQL Editor -> pilih database 'test'

USE test;

-- Nonaktifkan foreign key checks sementara
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================
-- Tabel tanpa foreign key (buat terlebih dahulu)
-- ============================================

CREATE TABLE IF NOT EXISTS products (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL,
  type VARCHAR(20) NOT NULL,
  description VARCHAR(255) DEFAULT NULL,
  model_file VARCHAR(255) DEFAULT NULL,
  model_offset JSON DEFAULT NULL,
  image_url VARCHAR(255) DEFAULT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY products_type_unique (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS users (
  id INT NOT NULL AUTO_INCREMENT,
  username VARCHAR(50) NOT NULL,
  password_hash VARCHAR(100) NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  role ENUM('owner','staff') NOT NULL DEFAULT 'staff',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  token_version INT NOT NULL DEFAULT 0,
  failed_attempts INT NOT NULL DEFAULT 0,
  locked_until DATETIME DEFAULT NULL,
  last_login_at DATETIME DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY users_username_unique (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ============================================
-- Tabel dengan foreign key ke products
-- ============================================

CREATE TABLE IF NOT EXISTS product_options (
  id INT NOT NULL AUTO_INCREMENT,
  product_id INT NOT NULL,
  kind ENUM('color','size') NOT NULL,
  value VARCHAR(20) NOT NULL,
  label VARCHAR(50) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY product_options_product_idx (product_id),
  CONSTRAINT product_options_product_fk FOREIGN KEY (product_id)
    REFERENCES products (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS designs (
  id INT NOT NULL AUTO_INCREMENT,
  product_id INT NOT NULL,
  warna VARCHAR(20) DEFAULT NULL,
  ukuran_option_id INT DEFAULT NULL,
  mockup_front VARCHAR(255) DEFAULT NULL,
  mockup_back VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY designs_product_idx (product_id),
  CONSTRAINT designs_product_fk FOREIGN KEY (product_id)
    REFERENCES products (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ============================================
-- Tabel dengan foreign key ke designs
-- ============================================

CREATE TABLE IF NOT EXISTS design_elements (
  id INT NOT NULL AUTO_INCREMENT,
  design_id INT NOT NULL,
  type ENUM('logo','text') NOT NULL,
  side ENUM('front','back') NOT NULL DEFAULT 'front',
  content VARCHAR(255) DEFAULT NULL,
  color VARCHAR(7) DEFAULT NULL,
  pos_x DECIMAL(5,4) NOT NULL DEFAULT 0,
  pos_y DECIMAL(5,4) NOT NULL DEFAULT 0,
  skala DECIMAL(5,4) NOT NULL DEFAULT 0.5,
  rotasi DECIMAL(6,2) NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY design_elements_design_idx (design_id),
  CONSTRAINT design_elements_design_fk FOREIGN KEY (design_id)
    REFERENCES designs (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS orders (
  id INT NOT NULL AUTO_INCREMENT,
  design_id INT DEFAULT NULL,
  quantity INT NOT NULL DEFAULT 1,
  ukuran_label VARCHAR(50) DEFAULT NULL,
  warna_label VARCHAR(50) DEFAULT NULL,
  finishing VARCHAR(30) DEFAULT NULL,
  catatan TEXT DEFAULT NULL,
  total_price DECIMAL(10,2) DEFAULT NULL,
  status ENUM('baru','diproses','selesai','batal') NOT NULL DEFAULT 'baru',
  whatsapp_contact VARCHAR(50) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY orders_design_idx (design_id),
  CONSTRAINT orders_design_fk FOREIGN KEY (design_id)
    REFERENCES designs (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ============================================
-- Tabel dengan foreign key ke users
-- ============================================

CREATE TABLE IF NOT EXISTS audit_logs (
  id INT NOT NULL AUTO_INCREMENT,
  user_id INT DEFAULT NULL,
  username VARCHAR(50) DEFAULT NULL,
  action VARCHAR(50) NOT NULL,
  target_type VARCHAR(30) DEFAULT NULL,
  target_id INT DEFAULT NULL,
  detail TEXT DEFAULT NULL,
  ip VARCHAR(45) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY audit_logs_user_idx (user_id),
  KEY audit_logs_created_idx (created_at),
  CONSTRAINT audit_logs_user_fk FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Aktifkan kembali foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================
-- Verifikasi tabel yang berhasil dibuat
-- ============================================

SHOW TABLES;
