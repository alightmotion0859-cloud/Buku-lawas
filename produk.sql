-- =====================================================================
-- BukuLawas: SUMBER DATA KATALOG (tanpa PHP, tanpa database)
-- =====================================================================
-- Setiap push ke GitHub, Netlify menjalankan build.js. File itu membaca semua
-- perintah "INSERT INTO produk" di sini dan membuat data/produk.json untuk website.
--
-- CARA KERJA
--   Menambah buku : salin salah satu contoh di bawah, tempel di paling bawah, commit, push.
--   Menyembunyikan: ubah stok menjadi 0.
--   Menghapus     : hapus bagian bukunya.
--
-- ATURAN PENULISAN
--   * Teks memakai tanda petik satu '...'. Petik di dalam teks ditulis dua kali:  'Sang Pemimpi''s'
--   * Angka (price, stok) ditulis tanpa petik dan tanpa titik: 70000
--   * Kosong ditulis NULL.
--   * urut dan id boleh tidak ditulis: otomatis jadi nomor berikutnya dan 'buku' + nomor.
--   * Gambar: pakai file di folder situs (mis. 'teruslah.png') atau alamat https://...
--     Foto kecil tambahan (opsional): kolom thumb1, thumb2, thumb3.
--   * Setiap INSERT diakhiri tanda titik koma ;
--
-- Kolom yang tersedia:
--   urut, id, title, author, category, price, synopsis, image, thumb1, thumb2, thumb3, stok
-- =====================================================================


-- ---------- Contoh 1: paling sederhana (urut dan id otomatis) ----------
INSERT INTO produk (title, author, category, price, synopsis, image, stok) VALUES
('Teruslah Bodoh Jangan Pintar', 'Tere Liye', 'Politik', 70000,
 'Tegakkan kebenaran, jangan diam melihat ketidakadilan.',
 'teruslah.png',
 1);


-- ---------- Contoh 2: beberapa buku sekaligus ----------
-- (hapus tanda -- di depan baris untuk mengaktifkan)
-- INSERT INTO produk (title, author, category, price, synopsis, image, stok) VALUES
-- ('Judul Buku Satu', 'Penulis A', 'Novel', 50000, 'Sinopsis singkat buku satu.', 'images/buku-satu.jpg', 1),
-- ('Judul Buku Dua',  'Penulis B', 'Sejarah', 85000, 'Sinopsis singkat buku dua.', 'images/buku-dua.jpg', 2);


-- ---------- Contoh 3: lengkap dengan id, urut, dan foto kecil ----------
-- INSERT INTO produk (urut, id, title, author, category, price, synopsis, image, thumb1, thumb2, thumb3, stok) VALUES
-- (20, 'sang-pemimpi', 'Sang Pemimpi', 'Andrea Hirata', 'Novel', 65000,
--  'Kisah Ikal dan Arai mengejar mimpi. Kondisi grade A, ada foxing ringan di tepi halaman.',
--  'images/sang-pemimpi.jpg', 'images/sang-pemimpi-2.jpg', 'images/sang-pemimpi-3.jpg', NULL, 1);