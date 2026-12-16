<?php
// BukuLawas - api/produk.php
// Membaca tabel `produk` di database `toko` dan mengirimnya sebagai JSON
// untuk dipakai script.js. Hanya buku dengan stok > 0 yang ditampilkan.

header('Content-Type: application/json; charset=utf-8');

// Pengaturan database bawaan XAMPP (hanya aman untuk dipakai di komputer sendiri)
$DB_HOST = 'localhost';
$DB_USER = 'root';
$DB_PASS = '';
$DB_NAME = 'toko';

mysqli_report(MYSQLI_REPORT_OFF); // supaya error ditangani manual di bawah

$db = @new mysqli($DB_HOST, $DB_USER, $DB_PASS, $DB_NAME);
if ($db->connect_errno) {
    http_response_code(500);
    echo json_encode(array('error' => 'Koneksi database gagal. Cek MySQL di XAMPP dan nama database.'));
    exit;
}
$db->set_charset('utf8mb4');

// Kolom thumb1, thumb2, thumb3 (foto kecil) opsional. Kalau belum ditambahkan ke tabel, dicoba lagi tanpa kolom itu.
$sql = 'SELECT id, title, author, category, price, synopsis, image, thumb1, thumb2, thumb3
        FROM produk
        WHERE stok > 0
        ORDER BY urut';
$hasil = $db->query($sql);
if (!$hasil) {
    $sql = 'SELECT id, title, author, category, price, synopsis, image
            FROM produk
            WHERE stok > 0
            ORDER BY urut';
    $hasil = $db->query($sql);
}
if (!$hasil) {
    http_response_code(500);
    echo json_encode(array('error' => 'Query gagal. Pastikan tabel produk sudah dibuat.'));
    exit;
}

$daftar = array();
while ($r = $hasil->fetch_assoc()) {
    $daftar[] = array(
        'id'       => $r['id'],
        'title'    => $r['title'],
        'author'   => $r['author'],
        'category' => $r['category'],
        'price'    => (int) $r['price'],
        'synopsis' => $r['synopsis'],
        'image'    => $r['image'],
        'thumbs'   => array_values(array_filter(array(
            isset($r['thumb1']) ? trim($r['thumb1']) : '',
            isset($r['thumb2']) ? trim($r['thumb2']) : '',
            isset($r['thumb3']) ? trim($r['thumb3']) : '',
        ), 'strlen')),
    );
}

echo json_encode($daftar, JSON_UNESCAPED_UNICODE);