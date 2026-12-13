-- Migrasi 002: dukung multi elemen (logo/teks) dengan sisi depan/belakang
-- serta dua gambar mockup per desain.

USE plasticlove;

ALTER TABLE design_elements
  ADD COLUMN side ENUM('front','back') NOT NULL DEFAULT 'front' AFTER type;

ALTER TABLE designs
  ADD COLUMN mockup_front VARCHAR(255) NULL AFTER warna,
  ADD COLUMN mockup_back VARCHAR(255) NULL AFTER mockup_front;
