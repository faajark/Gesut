-- Migrasi 001: restrukturisasi database plasticlove yang lama.
-- Database lama hanya berisi struktur kosong + 4 produk; backup tersedia di backup-plasticlove-20261020.sql.
-- Jalankan: mysql -u root < 001_restructure.sql

SOURCE E:/plasticlove/database/schema.sql;
SOURCE E:/plasticlove/database/seed.sql;
