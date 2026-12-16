-- BukuLawas: tabel produk untuk katalog (dipakai api/produk.php)
-- Cara pakai: phpMyAdmin > tab Impor > pilih file ini > Kirim.
-- PERHATIAN: file ini menghapus tabel produk lama lalu membuatnya ulang.
SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS toko CHARACTER SET utf8mb4;
USE toko;

DROP TABLE IF EXISTS produk;
CREATE TABLE produk (
  urut      INT AUTO_INCREMENT PRIMARY KEY,
  id        VARCHAR(50)  NOT NULL UNIQUE,
  title     VARCHAR(200) NOT NULL,
  author    VARCHAR(150),
  category  VARCHAR(80),
  price     INT NOT NULL,
  synopsis  TEXT,
  image     TEXT,
  thumb1    TEXT NULL,   -- foto kecil 1 (boleh kosong)
  thumb2    TEXT NULL,   -- foto kecil 2 (boleh kosong)
  thumb3    TEXT NULL,   -- foto kecil 3 (boleh kosong)
  stok      INT NOT NULL DEFAULT 1
) CHARACTER SET utf8mb4;

-- Tabel dibiarkan kosong. Tambahkan buku lewat phpMyAdmin (tab Sisipkan) atau dengan INSERT.