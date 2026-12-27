'use strict';
/* =========================================================
   BukuLawas - build.js
   Dijalankan Netlify setiap ada push (lihat netlify.toml), atau manual: node build.js
   Tugas:
     1) Membaca semua "INSERT INTO produk ..." di produk.sql
     2) Menulis data/produk.json (dipakai script.js)
     3) Menyalin situs ke folder dist/ (yang dipublikasikan Netlify)
   Tanpa paket tambahan, cukup Node.js 16 ke atas.
   ========================================================= */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const SQL_FILE = path.join(ROOT, 'produk.sql');
const DATA_DIR = path.join(ROOT, 'data');
const DIST_DIR = path.join(ROOT, 'dist');
const TABLE = 'produk';
// Urutan kolom bila INSERT ditulis tanpa daftar kolom
const DEFAULT_COLS = ['urut', 'id', 'title', 'author', 'category', 'price', 'synopsis', 'image', 'thumb1', 'thumb2', 'thumb3', 'stok'];
// File/folder yang TIDAK ikut dipublikasikan
const EXCLUDE = new Set(['.git', '.github', 'node_modules', 'dist', 'build.js', 'netlify.toml', 'package.json',
  'package-lock.json', 'produk.sql', 'api', '.gitignore', 'README.md', '.DS_Store']);

function fail(msg) {
  console.error('\n[build] GAGAL: ' + msg + '\n');
  process.exit(1);
}

/* ---------- 1) Pemecah teks SQL menjadi token ---------- */
const ESC = { n: '\n', r: '\r', t: '\t', '0': '\0', b: '\b', Z: '\x1a' };

function tokenize(sql) {
  const tokens = [];
  const n = sql.length;
  let i = 0, line = 1;
  while (i < n) {
    const c = sql[i];
    if (c === '\n') { line++; i++; continue; }
    if (/\s/.test(c)) { i++; continue; }
    // komentar: "-- ...", "# ...", "/* ... */"
    if (c === '#' || (c === '-' && sql[i + 1] === '-' && (i + 2 >= n || /\s/.test(sql[i + 2])))) {
      while (i < n && sql[i] !== '\n') i++;
      continue;
    }
    if (c === '/' && sql[i + 1] === '*') {
      const end = sql.indexOf('*/', i + 2);
      const stop = end < 0 ? n : end + 2;
      for (let k = i; k < stop; k++) if (sql[k] === '\n') line++;
      i = stop;
      continue;
    }
    // teks di dalam tanda kutip ('' atau \' keduanya dipahami)
    if (c === "'" || c === '"') {
      const q = c, startLine = line;
      let out = '';
      i++;
      for (;;) {
        if (i >= n) fail('Tanda kutip belum ditutup (mulai di baris ' + startLine + ' produk.sql).');
        const ch = sql[i];
        if (ch === '\\') {
          const nx = sql[i + 1];
          out += Object.prototype.hasOwnProperty.call(ESC, nx) ? ESC[nx] : (nx === undefined ? '' : nx);
          if (nx === '\n') line++;
          i += 2;
          continue;
        }
        if (ch === q) {
          if (sql[i + 1] === q) { out += q; i += 2; continue; }
          i++;
          break;
        }
        if (ch === '\n') line++;
        out += ch;
        i++;
      }
      tokens.push({ t: 'str', v: out, line: startLine });
      continue;
    }
    if (c === '`') {
      const end = sql.indexOf('`', i + 1);
      if (end < 0) fail('Tanda ` belum ditutup di baris ' + line + ' produk.sql.');
      tokens.push({ t: 'id', v: sql.slice(i + 1, end), line });
      i = end + 1;
      continue;
    }
    const num = /^\d+(\.\d+)?/.exec(sql.slice(i, i + 40));
    if (num) { tokens.push({ t: 'num', v: Number(num[0]), line }); i += num[0].length; continue; }
    const word = /^[A-Za-z_][A-Za-z0-9_$]*/.exec(sql.slice(i, i + 80));
    if (word) { tokens.push({ t: 'word', v: word[0], line }); i += word[0].length; continue; }
    tokens.push({ t: 'p', v: c, line });
    i++;
  }
  return tokens;
}

/* ---------- 2) Membaca perintah INSERT INTO produk ---------- */
function parseInserts(tokens) {
  const rows = [];
  const isW = (tk, w) => !!tk && tk.t === 'word' && tk.v.toUpperCase() === w;
  const isP = (tk, p) => !!tk && tk.t === 'p' && tk.v === p;
  const ident = (tk) => (tk && (tk.t === 'id' || tk.t === 'word')) ? tk.v : null;
  const lineOf = (tk) => tk ? tk.line : '?';

  let i = 0;
  while (i < tokens.length) {
    if (!isW(tokens[i], 'INSERT')) { i++; continue; }
    let j = i + 1;
    if (isW(tokens[j], 'IGNORE')) j++;
    if (!isW(tokens[j], 'INTO')) { i++; continue; }        // mis. "BEFORE INSERT ON produk" di trigger
    j++;

    let name = ident(tokens[j]);
    j++;
    while (isP(tokens[j], '.')) { name = ident(tokens[j + 1]); j += 2; }   // toko.produk
    if (!name || name.toLowerCase() !== TABLE) { i = j; continue; }       // tabel lain: lewati

    let cols = DEFAULT_COLS;
    if (isP(tokens[j], '(')) {
      cols = [];
      j++;
      for (;;) {
        const id = ident(tokens[j]);
        if (!id) fail('Daftar kolom INSERT tidak terbaca (baris ' + lineOf(tokens[j]) + ').');
        cols.push(id.toLowerCase());
        j++;
        if (isP(tokens[j], ',')) { j++; continue; }
        if (isP(tokens[j], ')')) { j++; break; }
        fail('Daftar kolom INSERT tidak terbaca (baris ' + lineOf(tokens[j]) + ').');
      }
    }
    if (!isW(tokens[j], 'VALUES') && !isW(tokens[j], 'VALUE')) {
      fail('Setelah daftar kolom harus ada kata VALUES (baris ' + lineOf(tokens[j] || tokens[j - 1]) + ').');
    }
    j++;

    for (;;) {                                             // (..), (..), (..)
      if (!isP(tokens[j], '(')) fail('Setelah VALUES harus ada tanda "(" (baris ' + lineOf(tokens[j] || tokens[j - 1]) + ').');
      const startLine = tokens[j].line;
      j++;
      const vals = [];
      for (;;) {
        const tk = tokens[j];
        if (!tk) fail('Data INSERT terpotong di akhir file (baris ' + startLine + ').');
        if (tk.t === 'str' || tk.t === 'num') { vals.push(tk.v); j++; }
        else if (isW(tk, 'NULL')) { vals.push(null); j++; }
        else if (isP(tk, '-') && tokens[j + 1] && tokens[j + 1].t === 'num') { vals.push(-tokens[j + 1].v); j += 2; }
        else fail('Nilai tidak didukung "' + tk.v + '" di baris ' + tk.line + '. Pakai teks \'...\', angka, atau NULL.');
        if (isP(tokens[j], ',')) { j++; continue; }
        if (isP(tokens[j], ')')) { j++; break; }
        fail('Tanda "," atau ")" hilang di sekitar baris ' + lineOf(tokens[j] || tokens[j - 1]) + '.');
      }
      if (vals.length !== cols.length) {
        fail('Baris INSERT di baris ' + startLine + ' berisi ' + vals.length + ' nilai, padahal kolomnya ' + cols.length + '.');
      }
      const row = { _line: startLine };
      cols.forEach((c, k) => { row[c] = vals[k]; });
      rows.push(row);
      if (isP(tokens[j], ',')) { j++; continue; }
      break;
    }
    i = j;
  }
  return rows;
}

/* ---------- 3) Menjadi daftar buku ---------- */
function toBooks(rows) {
  const books = [];
  const ids = new Set(), urutSeen = new Set();
  let counter = 0;
  rows.forEach((r) => {
    const where = ' (produk.sql baris ' + r._line + ')';
    const urut = (r.urut === null || r.urut === undefined || r.urut === '') ? counter + 1 : Number(r.urut);
    if (!Number.isFinite(urut)) fail('Kolom urut bukan angka' + where);
    counter = Math.max(counter, urut);
    const id = (r.id === null || r.id === undefined || String(r.id).trim() === '') ? 'buku' + urut : String(r.id).trim();
    if (ids.has(id)) fail('ID buku ganda: "' + id + '"' + where + '. Hapus salah satu, atau kosongkan id agar otomatis.');
    if (urutSeen.has(urut)) fail('Nomor urut ganda: ' + urut + where + '.');
    ids.add(id); urutSeen.add(urut);

    const title = String(r.title == null ? '' : r.title).trim();
    if (!title) fail('Judul buku kosong' + where);
    const price = Number(r.price);
    if (!Number.isFinite(price) || price < 0) fail('Harga tidak valid untuk "' + title + '"' + where);
    const stok = (r.stok === null || r.stok === undefined) ? 1 : Number(r.stok);

    books.push({
      urut: urut,
      id: id,
      title: title,
      author: String(r.author == null ? '' : r.author),
      category: String(r.category == null ? '' : r.category),
      price: Math.round(price),
      synopsis: String(r.synopsis == null ? '' : r.synopsis),
      image: String(r.image == null ? '' : r.image).trim(),
      thumbs: [r.thumb1, r.thumb2, r.thumb3].map((u) => String(u == null ? '' : u).trim()).filter(Boolean),
      stok: stok,
      kondisi: String(r.kondisi == null ? '' : r.kondisi).trim()
    });
  });
  books.sort((a, b) => a.urut - b.urut);
  return books;
}

/* ---------- Jalankan ---------- */
if (!fs.existsSync(SQL_FILE)) fail('File produk.sql tidak ditemukan di ' + ROOT);
const sql = fs.readFileSync(SQL_FILE, 'utf8').replace(/^\uFEFF/, '');
const all = toBooks(parseInserts(tokenize(sql)));
const shown = all.filter((b) => b.stok > 0).map((b) => ({
  id: b.id, title: b.title, author: b.author, category: b.category, price: b.price,
  synopsis: b.synopsis, image: b.image, thumbs: b.thumbs, stok: b.stok, kondisi: b.kondisi
}));
if (!shown.length) fail('Tidak ada buku dengan stok > 0 di produk.sql, katalog akan kosong. Deploy dibatalkan.');
shown.forEach((b) => { if (!b.image) console.warn('[build] Peringatan: "' + b.title + '" belum punya gambar (kolom image).'); });

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.writeFileSync(path.join(DATA_DIR, 'produk.json'), JSON.stringify(shown));
console.log('[build] data/produk.json: ' + shown.length + ' buku tampil' + (all.length > shown.length ? ', ' + (all.length - shown.length) + ' disembunyikan (stok 0)' : '') + '.');

// salin ke dist/ (yang dipublikasikan Netlify)
fs.rmSync(DIST_DIR, { recursive: true, force: true });
fs.mkdirSync(DIST_DIR, { recursive: true });
fs.readdirSync(ROOT).forEach((name) => {
  if (EXCLUDE.has(name)) return;
  fs.cpSync(path.join(ROOT, name), path.join(DIST_DIR, name), { recursive: true });
});
console.log('[build] dist/ siap dipublikasikan.');