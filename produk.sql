-- BukuLawas: SUMBER DATA KATALOG.
-- Di Netlify, build.js membaca semua "INSERT INTO produk" di file ini setiap ada push,
-- lalu membuat data/produk.json untuk website. Tidak perlu PHP atau MySQL di server.
--
-- Menambah buku : tambahkan INSERT di bagian paling bawah file ini, commit, lalu push.
-- Menyembunyikan: ubah stok jadi 0.     Menghapus: hapus baris bukunya.
-- Tanda petik di dalam teks ditulis dua kali (contoh: 'Sang Pemimpi''s').
--
-- Bagian CREATE / TRIGGER di bawah hanya dipakai bila file ini diimpor ke phpMyAdmin (lokal).
-- PERHATIAN saat impor: file ini menghapus tabel produk lama lalu membuatnya ulang dari isi file ini.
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

-- id boleh dikosongkan saat menambah buku: otomatis diisi 'buku' + nomor urut (buku7, buku8, ...)
DROP TRIGGER IF EXISTS produk_id_otomatis;
DELIMITER $$
CREATE TRIGGER produk_id_otomatis BEFORE INSERT ON produk
FOR EACH ROW
BEGIN
  IF NEW.id IS NULL OR NEW.id = '' THEN
    SET NEW.id = CONCAT('buku', (SELECT IFNULL(MAX(urut), 0) + 1 FROM produk));
  END IF;
END$$
DELIMITER ;

-- =====================  DATA BUKU (tambah di bawah ini)  =====================
-- Buku yang sudah ada di database: export dari phpMyAdmin (tab Ekspor > Kustom > format SQL,
-- Struktur dicentang HAPUS, hanya Data), lalu tempel hasil INSERT-nya di sini
-- dan hapus contoh buku17 di bawah (karena sudah ikut di hasil export).

INSERT INTO produk (urut, id, title, author, category, price, synopsis, image, stok) VALUES
(17, 'buku17', 'Teruslah bodoh janganlah pintar', 'Tere liye', 'Politik', 70000,
 'Tegak kan kebenaran woi',
 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSF4GbYge9F1I05AsGBUMGa9Z4HkAkuBA83Urq5hT8-cA&s=10',
 1);

-- Contoh buku berikutnya (hapus tanda -- di depan untuk mengaktifkan). urut dan id boleh dikosongkan:
-- INSERT INTO produk (title, author, category, price, synopsis, image, stok) VALUES
-- ('Judul Buku', 'Penulis', 'Kategori', 50000, 'Sinopsis singkat', 'images/cover-buku.jpg', 1);