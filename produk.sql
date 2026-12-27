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
--   * Gambar: pakai file di folder situs (mis. 'img/teruslah.png') atau alamat https://...
--     Foto kecil tambahan (opsional): kolom thumb1, thumb2, thumb3.
--   * Setiap INSERT diakhiri tanda titik koma ;
--
-- Kolom yang tersedia:
--   urut, id, title, author, category, price, synopsis, image, thumb1, thumb2, thumb3, stok, kondisi
--
-- kondisi (opsional): tambahkan kondisi di daftar kolom, lalu isi mis. 'A' atau 'B'.
-- Hanya isi sesuai hasil pemeriksaan bukunya.
-- =====================================================================


-- ---------- Contoh 1: paling sederhana (urut dan id otomatis) ----------
INSERT INTO produk (title, author, category, price, synopsis, image, stok) VALUES
('Teruslah Bodoh Jangan Pintar', 'Tere Liye', 'Politik', 70000,
 'Novel tentang keberanian menegakkan kebenaran di tengah sistem yang tidak adil.',
 'img/teruslah.png', 1),
('Cantik', 'Penulis', 'Novel', 50000,
 'Novel sastra dengan sampul bernuansa klasik, cocok untuk pembaca yang menyukai cerita berlapis.',
 'img/cantik.jpg', 1),
('Jauh', 'Penulis', 'Novel', 50000,
 'Kisah yang tenang dan reflektif tentang jarak, rindu, dan perjalanan menemukan arti pulang.',
 'img/jauh.jpg', 1),
('172 Days', 'Nadzira Shafa', 'Romansa', 50000,
 'Kisah cinta dan perjuangan sepasang suami istri yang menjalani hari-hari penuh makna.',
 'img/172.jpg', 1),
('3726', 'Penulis', 'Petualangan', 50000,
 'Catatan perjalanan mendaki gunung, tentang tantangan, persahabatan, dan keindahan alam.',
 'img/3726.jpg', 1),
('Hujan', 'Tere Liye', 'Novel', 60000,
 'Novel tentang persahabatan, kehilangan, dan harapan yang tumbuh di tengah dunia yang berubah.',
 'img/hujan.jpg', 1),
('Negeri Para Bedebah', 'Tere Liye', 'Politik', 60000,
 'Cerita menegangkan tentang dunia keuangan, kekuasaan, dan perjuangan seorang konsultan mencari jalan keluar.',
 'img/negeri.jpg', 1),
('Sendiri', 'Penulis', 'Novel', 50000,
 'Novel tentang menjalani hidup dan belajar berdamai dengan kesendirian.',
 'img/sendiri.jpg', 1),
('vbi_djenggotten', 'vbi_djenggotten', 'Komik', 50000,
 'Komik hadis Bukhari-Muslim bertema menjaga sikap dan meraih kebaikan, dengan gambar yang jenaka.',
 'img/vbi-djenggotten.png', 1),
('The Great Salafusshalih 1: Umar bin Abdul Aziz', 'vbi_djenggotten', 'Komik', 50000,
 'Komik kisah teladan Umar bin Abdul Aziz (bagian satu), tabi\'in yang menolak kemewahan kerajaan demi kesejahteraan rakyat. 150 halaman, isi hitam putih, soft cover.',
 'img/salafusshalih-umar.png', 1),
('Super Trick UTBK SNBT 2026', 'Tim Masterprima', 'UTBK', 50000,
 'Buku persiapan UTBK SNBT 2026: bedah materi dan kisi-kisi terbaru, soal pemantapan dan simulasi UTBK beserta pembahasan, penilaian IRT, serta soal prediksi.',
 'img/super-trick-utbk.jpg', 1);


-- ---------- Contoh 2: beberapa buku sekaligus ----------
-- (hapus tanda -- di depan baris untuk mengaktifkan)
-- INSERT INTO produk (title, author, category, price, synopsis, image, stok) VALUES
-- ('Judul Buku Satu', 'Penulis A', 'Novel', 50000, 'Sinopsis singkat buku satu.', 'img/buku-satu.jpg', 1),
-- ('Judul Buku Dua',  'Penulis B', 'Sejarah', 85000, 'Sinopsis singkat buku dua.', 'img/buku-dua.jpg', 2);


-- ---------- Contoh 3: lengkap dengan id, urut, dan foto kecil ----------
-- INSERT INTO produk (urut, id, title, author, category, price, synopsis, image, thumb1, thumb2, thumb3, stok) VALUES
-- (20, 'sang-pemimpi', 'Sang Pemimpi', 'Andrea Hirata', 'Novel', 65000,
--  'Kisah Ikal dan Arai mengejar mimpi. Kondisi grade A, ada foxing ringan di tepi halaman.',
--  'img/sang-pemimpi.jpg', 'img/sang-pemimpi-2.jpg', 'img/sang-pemimpi-3.jpg', NULL, 1);