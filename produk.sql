-- BukuLawas: SUMBER DATA KATALOG.
-- Di Netlify, build.js membaca semua "INSERT INTO produk" di file ini setiap ada push,
-- lalu membuat data/produk.json untuk website. Tidak perlu PHP atau MySQL.
--
-- Menambah buku : tambahkan INSERT di bagian paling bawah file ini, commit, lalu push.
-- Menyembunyikan: ubah stok jadi 0.     Menghapus: hapus baris bukunya.
-- Tanda petik di dalam teks ditulis dua kali (contoh: 'Sang Pemimpi''s').
-- urut dan id boleh dikosongkan: otomatis jadi nomor berikutnya dan 'buku' + nomor.
-- Minimal harus ada 1 buku dengan stok lebih dari 0.
--
-- Kolom: title, author, category, price, synopsis, image, stok
-- Opsional: thumb1, thumb2, thumb3 (foto kecil tambahan)

INSERT INTO produk (urut, id, title, author, category, price, synopsis, image, stok) VALUES
(1, 'buku1', 'Teruslah bodoh janganlah pintar', 'Tere Liye', 'Politik', 70000,
 'Tegak kan kebenaran woi',
 'img/teruslah.png',
 1);

-- Contoh buku berikutnya (hapus tanda -- di depan untuk mengaktifkan):
-- INSERT INTO produk (title, author, category, price, synopsis, image, stok) VALUES
-- ('Judul Buku', 'Penulis', 'Kategori', 50000, 'Sinopsis singkat', 'img/cover-buku.jpg', 1);