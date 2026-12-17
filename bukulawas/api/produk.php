<?php
// BukuLawas: mengirim daftar buku (dari tabel produk di database "toko") sebagai JSON.
// Dipakai oleh script.js lewat fetch('api/produk.php').
// CATATAN: kalau Anda sudah punya api/produk.php yang jalan, pakai yang itu saja.
// File ini disusun ulang dari struktur produk.sql dan kebutuhan script.js.

// Pengaturan database XAMPP bawaan. Ubah kalau berbeda.
$DB_HOST = 'localhost';
$DB_NAME = 'toko';
$DB_USER = 'root';
$DB_PASS = '';

// Kompres respons bila server mendukung (lebih cepat dimuat)
if (extension_loaded('zlib') && !ini_get('zlib.output_compression')) {
  ob_start('ob_gzhandler');
}
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-cache');

try {
  $pdo = new PDO("mysql:host=$DB_HOST;dbname=$DB_NAME;charset=utf8mb4", $DB_USER, $DB_PASS, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
  ]);

  // Hanya buku yang stoknya masih ada, urut sesuai nomor urut (yang terbaru di akhir)
  $rows = $pdo->query(
    'SELECT id, title, author, category, price, synopsis, image, thumb1, thumb2, thumb3, stok
       FROM produk WHERE stok > 0 ORDER BY urut ASC'
  )->fetchAll();

  $out = array_map(function ($r) {
    return [
      'id'       => $r['id'],
      'title'    => $r['title'],
      'author'   => $r['author'],
      'category' => $r['category'],
      'price'    => (int) $r['price'],
      'synopsis' => $r['synopsis'],
      'image'    => $r['image'],
      'thumbs'   => array_values(array_filter([$r['thumb1'], $r['thumb2'], $r['thumb3']])),
      'stok'     => (int) $r['stok'],
    ];
  }, $rows);

  echo json_encode($out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['error' => 'Gagal membaca database: ' . $e->getMessage()]);
}
