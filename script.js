'use strict';

/* =========================================================
   BukuLawas - script.js
   Dipakai oleh semua halaman (index, produk, detail, cart).
   Bagian:
     1) Data produk
     2) Pengaturan (WhatsApp, ongkir)
     3) Fungsi bantu
     4) Keranjang (disimpan di localStorage)
     5) Tampilan umum (badge, toast, kartu, loading)
     6) Logika tiap halaman
   ========================================================= */

/* ---------- 1) DATA PRODUK (dari database) ---------- */
// Daftar buku TIDAK lagi ditulis di sini. Datanya diambil dari database MySQL
// lewat api/produk.php, lalu diisi ke PRODUCTS oleh loadProducts().
var PRODUCTS = [];
const API_URL = 'api/produk.php';

// Tampilkan deretan foto kecil di halaman detail? false = disembunyikan sementara (kodenya tetap ada).
// Ubah jadi true kalau mau dimunculkan lagi.
const SHOW_THUMBS = false;
// Jumlah foto kecil di halaman detail (termasuk cover depan). Foto lebihnya diabaikan.
const MAX_THUMBS = 4;

async function loadProducts() {
  var res = await fetch(API_URL, { cache: 'no-store' });
  if (!res.ok) throw new Error('Server membalas status ' + res.status);
  var data = await res.json();
  if (!Array.isArray(data)) throw new Error('Format data dari server tidak sesuai.');
  PRODUCTS = data.map(function (p) {
    // Foto kecil (thumbnail): diambil dari kolom thumb1, thumb2, thumb3 di SQL (maksimal 3 per buku).
    // Kalau kosong, hanya cover depan yang tampil.
    var extra = (Array.isArray(p.thumbs) ? p.thumbs : []).filter(Boolean)
      .map(function (u, i) { return { src: u, alt: 'Foto ' + (i + 2) }; });
    p.gallery = [{ src: p.image, alt: 'Cover depan' }].concat(extra).slice(0, MAX_THUMBS);
    return p;
  });
}

/* ---------- 2) PENGATURAN ---------- */
// Nomor WhatsApp penjual (format internasional, tanpa + dan tanpa 0 di depan)
const WA_NUMBER = '6285974371733';

// Ongkir dikirim dari Sidoarjo ke wilayah Pulau Jawa.
// Tarif per kg di bawah hanya PERKIRAAN. Ubah angkanya sesuai tarif ekspedisi Anda.
const SHIPPING_ZONES = {
  'sby-sda': { label: 'Sidoarjo / Surabaya',  perKg: 9000 },
  'jatim':   { label: 'Jawa Timur (lainnya)', perKg: 12000 },
  'jateng':  { label: 'Jawa Tengah',          perKg: 15000 },
  'diy':     { label: 'DI Yogyakarta',        perKg: 15000 },
  'jabar':   { label: 'Jawa Barat',           perKg: 20000 },
  'dki':     { label: 'DKI Jakarta',          perKg: 20000 },
  'banten':  { label: 'Banten',               perKg: 21000 }
};
const BOOK_WEIGHT_G = 400; // perkiraan berat 1 buku (gram)

// Kunci penyimpanan di localStorage
const STORAGE = { cart: 'bukulawas_cart', zone: 'bukulawas_zone', last: 'bukulawas_last' };

/* ---------- 3) FUNGSI BANTU ---------- */
function $(selector, root) { return (root || document).querySelector(selector); }
function $$(selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); }

function rupiah(n) { return 'Rp ' + Number(n).toLocaleString('id-ID'); }
function getProduct(id) { return PRODUCTS.find(function (p) { return p.id === id; }); }

// Mengamankan teks agar tidak dianggap kode HTML
function esc(text) {
  return String(text).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

// Huruf kecil dan tanpa aksen, untuk pencarian
function normalize(text) {
  return String(text || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
}

function readStore(key, fallback) {
  try {
    var raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) { return fallback; }
}
function writeStore(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* abaikan */ }
}

function getCategories() {
  var map = {};
  PRODUCTS.forEach(function (p) { map[p.category] = (map[p.category] || 0) + 1; });
  return Object.keys(map).map(function (name) { return { name: name, count: map[name] }; });
}

/* ---------- 4) KERANJANG ---------- */
// Setiap item: { id, qty, checked }  (checked = dipilih untuk checkout)
var storedCart = readStore(STORAGE.cart, []);
var cart = Array.isArray(storedCart)
  ? storedCart.filter(function (item) { return item && item.id && item.qty > 0; })
  : [];

function saveCart() {
  writeStore(STORAGE.cart, cart);
  updateBadge(true);
}
function cartCount() {
  return cart.reduce(function (n, item) { return n + item.qty; }, 0);
}
function addToCart(id, qty) {
  var item = cart.find(function (i) { return i.id === id; });
  if (item) { item.qty += (qty || 1); item.checked = true; }
  else { cart.push({ id: id, qty: qty || 1, checked: true }); }
  saveCart();
}
function changeQty(id, delta) {
  var item = cart.find(function (i) { return i.id === id; });
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(function (i) { return i.id !== id; });
  saveCart();
}
function removeFromCart(id) {
  cart = cart.filter(function (i) { return i.id !== id; });
  saveCart();
}
function selectedItems() {
  return cart.filter(function (i) { return i.checked; });
}

// Hitung ongkir: tarif per kg x berat (dibulatkan ke atas, minimal 1 kg)
function calcShipping(bookCount, zoneKey) {
  var zone = SHIPPING_ZONES[zoneKey] || null;
  var kg = bookCount > 0 ? Math.max(1, Math.ceil((bookCount * BOOK_WEIGHT_G) / 1000)) : 0;
  return { zone: zone, kg: kg, cost: zone ? zone.perKg * kg : 0 };
}
// Hitung subtotal, ongkir, dan total untuk item yang dicentang
function orderTotals(zoneKey) {
  var items = selectedItems();
  var count = items.reduce(function (n, i) { return n + i.qty; }, 0);
  var subtotal = items.reduce(function (n, i) { return n + getProduct(i.id).price * i.qty; }, 0);
  var ship = calcShipping(count, zoneKey);
  return { items: items, count: count, subtotal: subtotal, ship: ship, total: subtotal + ship.cost };
}

/* ---------- 5) TAMPILAN UMUM ---------- */
// Angka kecil di menu Keranjang
function updateBadge(animate) {
  $$('.cart-badge').forEach(function (el) {
    el.textContent = cartCount();
    if (animate) {
      el.classList.remove('bump');
      void el.offsetWidth; // memulai ulang animasi
      el.classList.add('bump');
    }
  });
}

// Menu "Detail" membuka buku yang terakhir dilihat
function updateNavDetail() {
  var link = $('#navDetail');
  if (!link) return;
  var last = readStore(STORAGE.last, PRODUCTS[0].id);
  link.href = 'detail.html?id=' + encodeURIComponent(getProduct(last) ? last : PRODUCTS[0].id);
}

// Pemberitahuan kecil di bawah layar
var toastTimer;
function showToast(message, withLink) {
  var toast = $('#toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.setAttribute('role', 'status');
    document.body.appendChild(toast);
  }
  toast.innerHTML = '<span class="toast-text"></span>' + (withLink === false ? '' : '<a href="cart.html">Lihat Keranjang</a>');
  $('.toast-text', toast).textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 3200);
}

// Kartu produk (dipakai di Beranda, Produk, dan Detail)
function cardHTML(p) {
  return '' +
    '<article class="card">' +
      '<a class="card-link" href="detail.html?id=' + p.id + '" aria-label="Lihat detail ' + esc(p.title) + '">' +
        '<div class="card-img"><img src="' + p.image + '" alt="' + esc(p.title) + '" decoding="async"></div>' +
        '<p class="card-author">' + esc(p.author) + '</p>' +
        '<h3 class="card-title">' + esc(p.title) + '</h3>' +
        '<div class="card-price"><strong>' + rupiah(p.price) + '</strong></div>' +
      '</a>' +
      '<button class="btn btn-primary btn-sm btn-block" type="button" data-add="' + p.id + '">+ Keranjang</button>' +
    '</article>';
}

// Layar loading: hilang setelah gambar utama halaman termuat (maksimal 1,8 detik)
/* Klik link ke halaman lain: kalau halaman tujuan belum terbuka dalam 1,5 detik, tampilkan layar loading di halaman ini. */
var NAV_LOADING_MS = 1500;
function initNavLoading() {
  var timer = 0;
  function clear() {
    clearTimeout(timer);
    var old = document.getElementById('pageLoader');
    if (old && old.classList.contains('nav') && old.parentNode) old.parentNode.removeChild(old);
  }
  function arm() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (document.getElementById('pageLoader')) return;
      var el = document.createElement('div');
      el.id = 'pageLoader';
      el.className = 'on nav';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-label', 'Memuat halaman');
      el.innerHTML = '<div class="ld-logo">B</div><div class="ld-name">BukuLawas</div><div class="ld-bar"></div>';
      document.body.appendChild(el);
    }, NAV_LOADING_MS);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== '_self') return;
    if (a.hasAttribute('download')) return;
    var u;
    try { u = new URL(a.href, location.href); } catch (err) { return; }
    if (u.origin !== location.origin) return;
    if (u.pathname === location.pathname && u.search === location.search) return;   // link ke bagian halaman yang sama
    arm();
  });
  document.addEventListener('submit', function (e) {
    if (!e.defaultPrevented) arm();
  });
  window.addEventListener('pageshow', clear);   // kembali lewat tombol Back: buang layar loading
}

function initLoader() {
  var loader = $('#pageLoader');
  initNavLoading();
  if (!loader) return;
  // Pindah halaman di situs yang sama: cukup transisi geser+blur (tanpa layar loading).
  // Kalau halaman tujuan lambat (> 1,5 detik), layar loading muncul dari initNavLoading() di bawah.
  try {
    if (document.referrer && new URL(document.referrer).origin === location.origin) {
      if (loader.parentNode) loader.parentNode.removeChild(loader);
      return;
    }
  } catch (e) {}
  loader.classList.add('on');   // kunjungan pertama / buka langsung: layar loading ditampilkan
  var started = Date.now();
  var hidden = false;

  function hide() {
    if (hidden) return;
    hidden = true;
    var wait = Math.max(0, 350 - (Date.now() - started));
    setTimeout(function () {
      loader.classList.add('done');
      setTimeout(function () { if (loader.parentNode) loader.parentNode.removeChild(loader); }, 700);
    }, wait);
  }

  var pending = $$('.card-img img, .gallery-main img, .hero-covers img, .cart-thumb img').filter(function (img) { return !img.complete; });
  if (!pending.length) { hide(); }
  else {
    var left = pending.length;
    var done = function () { left -= 1; if (left <= 0) hide(); };
    pending.forEach(function (img) { img.addEventListener('load', done); img.addEventListener('error', done); });
  }
  setTimeout(hide, 1800);
}

// Klik tombol "+ Keranjang" di mana pun (memakai atribut data-add)
document.addEventListener('click', function (e) {
  var btn = e.target.closest('[data-add]');
  if (!btn) return;
  var p = getProduct(btn.dataset.add);
  if (!p) return;
  addToCart(p.id);
  flyToCart(btn, p);
  dropCard(btn.closest('.card'));
  showToast('"' + p.title + '" ditambahkan ke keranjang');
});

/* ---------- 6) LOGIKA TIAP HALAMAN ---------- */

/* --- Halaman Beranda (index.html) --- */
function initHome() {
  // Hiasan sampul buku di hero
  var covers = $('#heroCovers');
  if (covers) {
    covers.innerHTML = ['laskar', 'ronggeng', 'maxhavelaar'].map(getProduct).filter(Boolean).map(function (p) {
      return '<img src="' + p.image + '" alt="" decoding="async">';
    }).join('');
  }

  // Angka ringkas
  $('#statJudul').textContent = PRODUCTS.length;
  $('#statKategori').textContent = getCategories().length;

  // Kategori (klik membuka halaman produk yang sudah terfilter)
  $('#kategoriGrid').innerHTML = getCategories().map(function (c) {
    return '<a class="cat-card" href="produk.html?kategori=' + encodeURIComponent(c.name) + '">' +
      '<span class="cat-count">' + c.count + '</span>' +
      '<span><span class="cat-name">' + esc(c.name) + '</span><span class="cat-more">Lihat buku &rsaquo;</span></span>' +
      '</a>';
  }).join('');

  // Buku terbaru: 4 buku yang paling akhir ditambahkan di database
  var featured = PRODUCTS.slice(-4).reverse();
  $('#unggulanGrid').innerHTML = featured.map(cardHTML).join('');
  enhanceCards($('#unggulanGrid'));

  // Etalase animasi (carousel 3D berulang)
  initShowcase();
}

/* --- Etalase animasi di Beranda ---
   Carousel 3D yang berputar terus (berulang), dengan:
   - pindah otomatis tiap beberapa detik + garis kemajuan seperti pemutar video
   - bereaksi pada kursor: miring mengikuti kursor, kilau di sampul, partikel menjauh
   - bisa digeser/ditarik, diklik, tombol sebelumnya/berikutnya, titik, dan panah keyboard
   - jeda saat kursor di atasnya, berhenti saat tidak terlihat (hemat baterai), dan tidak
     berputar sendiri bila pengguna mengaktifkan "kurangi animasi" di sistemnya */
function initShowcase() {
  var stage = $('#stage');
  if (!stage || !PRODUCTS.length) return;

  var SLIDE_MS = 4500;   // lama tiap buku tampil sebelum pindah otomatis
  var DRAG_MIN = 40;     // jarak geser (px) agar dihitung sebagai ganti buku
  var PLAY_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
  var PAUSE_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z" fill="currentColor"/></svg>';

  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var books = PRODUCTS.slice(0, 8);
  var n = books.length;
  var track = $('#stageTrack');
  var info = $('#stageInfo');
  var bar = $('#stageBar');
  var playBtn = $('#stagePlay');
  var canvas = $('#stageFx');

  // active: buku di tengah | elapsed: waktu berjalan (ms) | steps: sisa langkah saat lompat ke titik tertentu
  var st = { active: 0, elapsed: 0, playing: !reduce && n > 1, hover: false, focus: false, drag: null, moved: false, steps: 0, onScreen: true };
  var tx = 0, ty = 0, cx = 0, cy = 0;          // kemiringan: target dan nilai yang sedang berjalan
  var pointer = { x: -999, y: -999 };          // posisi kursor di dalam etalase (untuk partikel)
  var raf = 0, last = 0, lastBar = '', lastTf = '';

  /* ---- Susun elemen ---- */
  track.innerHTML = books.map(function (p, i) {
    return '<a class="stage-book" href="detail.html?id=' + encodeURIComponent(p.id) + '" data-i="' + i + '" draggable="false" tabindex="-1">' +
      '<span class="cover"><img src="' + esc(p.image) + '" alt="" draggable="false" decoding="async"><span class="shine"></span></span></a>';
  }).join('');
  var els = $$('.stage-book', track);

  $('#stageDots').innerHTML = books.map(function (p, i) {
    return '<button type="button" class="stage-dot" data-go="' + i + '" aria-label="Tampilkan ' + esc(p.title) + '"></button>';
  }).join('');
  var dots = $$('.stage-dot', stage);
  if (n < 2) $('#stageControls').hidden = true;

  /* ---- Posisi tiap buku di lingkaran (berulang tanpa ujung) ---- */
  var prevOff = [];
  function layout() {
    var half = Math.floor(n / 2);
    els.forEach(function (el, i) {
      var off = ((i - st.active + n + half) % n) - half;   // ... -2, -1, 0, 1, 2 ...
      var abs = Math.abs(off);
      var opacity = abs === 0 ? 1 : abs === 1 ? 0.92 : abs === 2 ? 0.5 : 0;
      var jump = prevOff[i] !== undefined && Math.abs(off - prevOff[i]) > 1;   // buku yang "menyeberang" ke sisi lain

      if (jump) el.style.transitionProperty = 'none';     // pindah posisi tanpa meluncur melewati yang lain
      el.style.setProperty('--off', off);
      el.style.setProperty('--abs', abs);
      el.style.zIndex = 10 - abs;
      el.style.pointerEvents = abs > 2 ? 'none' : '';
      el.classList.toggle('on', abs === 0);
      if (jump) {
        el.style.opacity = 0;
        void el.offsetWidth;                               // terapkan sekarang juga
        el.style.transitionProperty = '';                  // lalu muncul pelan-pelan
      }
      el.style.opacity = opacity;
      prevOff[i] = off;
    });
  }

  function pad(x) { return ('0' + x).slice(-2); }

  function renderInfo() {
    var p = books[st.active];
    $('#stageCat').textContent = p.category || '';
    $('#stageTitle').textContent = p.title;
    $('#stageAuthor').textContent = p.author ? 'Oleh ' + p.author : '';
    $('#stagePrice').textContent = rupiah(p.price);
    $('#stageLink').href = 'detail.html?id=' + encodeURIComponent(p.id);
    $('#stageAdd').dataset.add = p.id;          // tombol "+ Keranjang" memakai penangan klik umum di atas
    info.classList.remove('swap');
    void info.offsetWidth;                      // mulai ulang animasi teks
    info.classList.add('swap');
  }

  function sync() {
    dots.forEach(function (d, i) { d.classList.toggle('on', i === st.active); });
    $('#stageCount').textContent = pad(st.active + 1) + ' / ' + pad(n);
  }

  /* ---- Pindah buku ---- */
  function move(dir) {
    st.active = (st.active + dir + n) % n;
    st.elapsed = 0;
    layout();
    sync();
    if (!st.steps) renderInfo();
  }
  // Lompat ke buku tertentu dengan memutar lewat jalur terpendek (seperti menggeser garis waktu video)
  function goTo(i) {
    if (i === st.active || st.steps) return;
    var d = (i - st.active + n) % n;
    var dir = d <= n / 2 ? 1 : -1;
    st.steps = dir === 1 ? d : n - d;
    stage.classList.add('fast');
    (function run() {
      if (st.steps <= 0) { stage.classList.remove('fast'); return; }
      st.steps -= 1;
      move(dir);
      setTimeout(run, 170);
    })();
  }

  function setPlaying(on) {
    st.playing = on;
    playBtn.innerHTML = on ? PAUSE_ICON : PLAY_ICON;
    playBtn.setAttribute('aria-label', on ? 'Jeda perputaran' : 'Putar otomatis');
    stage.classList.toggle('paused', !on);
    updateRun();
  }

  /* ---- Partikel melayang (serpihan kertas dan debu) ---- */
  var ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
  var W = 0, H = 0, parts = [];
  var cs = getComputedStyle(document.documentElement);
  var colors = ['--gold', '--primary-2', '--primary'].map(function (v) { return cs.getPropertyValue(v).trim() || '#8c3e26'; });

  function newPart(anywhere) {
    return {
      x: Math.random() * W, y: anywhere ? Math.random() * H : H + 12,
      r: 2 + Math.random() * 3.5, vy: 12 + Math.random() * 22,
      ph: Math.random() * 6.28, sw: 10 + Math.random() * 16,
      rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 1.6,
      c: colors[(Math.random() * colors.length) | 0], page: Math.random() < 0.55, a: 0.25 + Math.random() * 0.35
    };
  }
  function resize() {
    if (!ctx) return;
    var r = stage.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);   // dibatasi agar ringan di laptop lama
    W = Math.max(1, Math.round(r.width));
    H = Math.max(1, Math.round(r.height));
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var want = Math.min(34, Math.round(W / 26));
    while (parts.length < want) parts.push(newPart(true));
    parts.length = Math.min(parts.length, want);
  }
  function drawParticles(dt) {
    if (!ctx) return;
    var s = dt / 1000;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      p.y -= p.vy * s;
      p.ph += s * 1.3;
      p.rot += p.vr * s;
      var x = p.x + Math.sin(p.ph) * p.sw;
      // menjauh dari kursor
      var dx = x - pointer.x, dy = p.y - pointer.y, d2 = dx * dx + dy * dy;
      if (d2 < 8100 && d2 > 0.01) {
        var d = Math.sqrt(d2), f = ((90 - d) / 90) * 140 * s;
        p.x += (dx / d) * f;
        p.y += (dy / d) * f;
      }
      if (p.y < -14) { parts[i] = p = newPart(false); x = p.x; }
      ctx.globalAlpha = p.a;
      ctx.fillStyle = p.c;
      if (p.page) {
        ctx.save();
        ctx.translate(x, p.y);
        ctx.rotate(p.rot);
        ctx.fillRect(-p.r, -p.r * 1.4, p.r * 2, p.r * 2.8);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(x, p.y, p.r * 0.6, 0, 6.2832);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  /* ---- Satu putaran animasi untuk semuanya ---- */
  function frame(t) {
    raf = requestAnimationFrame(frame);
    var dt = last ? Math.min(t - last, 80) : 16;
    last = t;

    // waktu berjalan -> pindah ke buku berikutnya (berulang terus)
    if (st.playing && !st.hover && !st.focus && !st.drag && !st.steps) {
      st.elapsed += dt;
      if (st.elapsed >= SLIDE_MS) move(1);
    }
    var b = 'scaleX(' + Math.min(1, st.elapsed / SLIDE_MS).toFixed(3) + ')';
    if (b !== lastBar) { bar.style.transform = b; lastBar = b; }

    if (!reduce) {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      var tf = 'rotateX(' + (cy * -6).toFixed(2) + 'deg) rotateY(' + (cx * 9).toFixed(2) + 'deg)';
      if (tf !== lastTf) { track.style.transform = tf; lastTf = tf; }
      drawParticles(dt);
    }
  }
  // Berhenti saat etalase tidak terlihat atau tab disembunyikan; mulai lagi saat terlihat
  function updateRun() {
    var run = st.onScreen && !document.hidden && (!reduce || st.playing);
    if (run && !raf) { last = 0; raf = requestAnimationFrame(frame); }
    else if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
  }

  /* ---- Interaksi ---- */
  $('#stagePrev').addEventListener('click', function () { if (!st.steps) move(-1); });
  $('#stageNext').addEventListener('click', function () { if (!st.steps) move(1); });
  playBtn.addEventListener('click', function () { setPlaying(!st.playing); });

  stage.addEventListener('click', function (e) {
    var dot = e.target.closest('[data-go]');
    if (dot) { goTo(Number(dot.dataset.go)); return; }
    var book = e.target.closest('.stage-book');
    if (!book) return;
    if (st.moved) { e.preventDefault(); return; }             // baru selesai menggeser, bukan klik
    var i = Number(book.dataset.i);
    if (i !== st.active) { e.preventDefault(); goTo(i); }     // klik buku di samping: bawa ke tengah
  });                                                         // klik buku di tengah: buka halaman detail

  stage.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { if (!st.steps) move(1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { if (!st.steps) move(-1); e.preventDefault(); }
    else if (e.key === ' ' && e.target === stage) { setPlaying(!st.playing); e.preventDefault(); }
  });

  // Geser dengan mouse atau jari
  $('.stage-3d', stage).addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    st.drag = { x: e.clientX };
    st.moved = false;
    stage.classList.add('drag');
  });
  window.addEventListener('pointermove', function (e) {
    if (st.drag && Math.abs(e.clientX - st.drag.x) > 6) st.moved = true;
  });
  window.addEventListener('pointerup', function (e) {
    if (!st.drag) return;
    var dx = e.clientX - st.drag.x;
    st.drag = null;
    stage.classList.remove('drag');
    if (Math.abs(dx) >= DRAG_MIN && !st.steps) move(dx < 0 ? 1 : -1);
    setTimeout(function () { st.moved = false; }, 0);
  });
  window.addEventListener('pointercancel', function () { st.drag = null; stage.classList.remove('drag'); });

  // Kursor: jeda perputaran, miring mengikuti kursor, kilau di sampul, partikel menjauh
  stage.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') st.hover = true; });
  stage.addEventListener('pointerleave', function () {
    st.hover = false;
    tx = 0; ty = 0;
    pointer.x = -999; pointer.y = -999;
  });
  stage.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    var r = stage.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    ty = ((e.clientY - r.top) / r.height) * 2 - 1;
    pointer.x = e.clientX - r.left;
    pointer.y = e.clientY - r.top;
    var cur = els[st.active].getBoundingClientRect();
    els[st.active].style.setProperty('--sx', ((e.clientX - cur.left) / cur.width * 100).toFixed(1) + '%');
    els[st.active].style.setProperty('--sy', ((e.clientY - cur.top) / cur.height * 100).toFixed(1) + '%');
  });

  // Jeda juga saat fokus keyboard ada di dalam etalase (bukan fokus karena klik mouse)
  stage.addEventListener('focusin', function (e) {
    try { st.focus = e.target.matches(':focus-visible'); } catch (err) { st.focus = false; }
  });
  stage.addEventListener('focusout', function () { st.focus = false; });

  var resizeTimer;
  window.addEventListener('resize', function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 150); });
  document.addEventListener('visibilitychange', updateRun);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      st.onScreen = entries[entries.length - 1].isIntersecting;
      updateRun();
    }, { threshold: 0.05 }).observe(stage);
  }

  /* ---- Mulai ---- */
  layout();
  sync();
  renderInfo();
  resize();
  setPlaying(st.playing);
}

/* --- Halaman Produk (produk.html) --- */
function initProduk() {
  var params = new URLSearchParams(location.search);
  var categories = getCategories();
  var state = {
    q: params.get('q') || '',
    kategori: params.get('kategori') || 'Semua',
    sort: 'az'
  };
  if (state.kategori !== 'Semua' && !categories.some(function (c) { return c.name === state.kategori; })) {
    state.kategori = 'Semua';
  }

  var grid = $('#produkGrid');
  var empty = $('#produkEmpty');
  var count = $('#produkCount');
  var search = $('#cariInput');
  var sortSel = $('#urutSelect');
  var chipBox = $('#kategoriChips');

  search.value = state.q;

  function renderChips() {
    var all = [{ name: 'Semua', count: PRODUCTS.length }].concat(categories);
    chipBox.innerHTML = all.map(function (c) {
      return '<button type="button" class="chip' + (c.name === state.kategori ? ' active' : '') +
        '" data-kat="' + esc(c.name) + '">' + esc(c.name) + ' (' + c.count + ')</button>';
    }).join('');
  }

  function apply() {
    var terms = normalize(state.q).split(' ').filter(Boolean);
    var list = PRODUCTS.filter(function (p) {
      if (state.kategori !== 'Semua' && p.category !== state.kategori) return false;
      var text = normalize([p.title, p.author, p.category].join(' '));
      return terms.every(function (t) { return text.indexOf(t) !== -1; });
    });

    list.sort(function (a, b) {
      if (state.sort === 'termurah') return a.price - b.price || a.title.localeCompare(b.title, 'id');
      if (state.sort === 'termahal') return b.price - a.price || a.title.localeCompare(b.title, 'id');
      return a.title.localeCompare(b.title, 'id');
    });

    grid.innerHTML = list.map(cardHTML).join('');
    enhanceCards(grid);
    count.innerHTML = 'Menampilkan <strong>' + list.length + ' buku</strong>';
    empty.hidden = list.length !== 0;
    grid.hidden = list.length === 0;
  }

  chipBox.addEventListener('click', function (e) {
    var chip = e.target.closest('[data-kat]');
    if (!chip) return;
    state.kategori = chip.dataset.kat;
    renderChips();
    apply();
  });
  search.addEventListener('input', function () { state.q = search.value; apply(); });
  sortSel.addEventListener('change', function () { state.sort = sortSel.value; apply(); });
  $('#resetFilter').addEventListener('click', function () {
    state.q = ''; state.kategori = 'Semua'; search.value = '';
    renderChips(); apply();
  });

  renderChips();
  apply();
}

/* --- Halaman Detail (detail.html) --- */
function initDetail() {
  var id = new URLSearchParams(location.search).get('id');
  var p = getProduct(id) || getProduct(readStore(STORAGE.last, '')) || PRODUCTS[0];
  writeStore(STORAGE.last, p.id);
  updateNavDetail();
  document.title = p.title + ' - BukuLawas';

  // Teks
  $('#crumbTitle').textContent = p.title;
  $('#dKategori').textContent = p.category;
  $('#dTitle').textContent = p.title;
  $('#dAuthor').textContent = p.author;
  $('#dPrice').textContent = rupiah(p.price);
  $('#dSynopsis').textContent = p.synopsis;
  $('#dKategori2').textContent = p.category;
  $('#dBerat').textContent = '± ' + BOOK_WEIGHT_G + ' gram';

  // Galeri: klik gambar kecil untuk mengganti gambar utama
  var main = $('#mainImg');
  main.src = p.gallery[0].src;
  main.alt = p.title + ' - ' + p.gallery[0].alt;
  var thumbs = $('#thumbs');
  thumbs.hidden = !SHOW_THUMBS;
  thumbs.innerHTML = p.gallery.map(function (g, i) {
    return '<button type="button" class="thumb' + (i === 0 ? ' active' : '') + '" data-i="' + i + '" aria-label="' + esc(g.alt) + '">' +
      '<img src="' + g.src + '" alt="' + esc(g.alt) + '" decoding="async"></button>';
  }).join('');
  thumbs.addEventListener('click', function (e) {
    var btn = e.target.closest('.thumb');
    if (!btn) return;
    var g = p.gallery[Number(btn.dataset.i)];
    main.src = g.src;
    main.alt = p.title + ' - ' + g.alt;
    $$('.thumb', thumbs).forEach(function (t) { t.classList.toggle('active', t === btn); });
  });

  // Tombol
  $('#btnAdd').dataset.add = p.id;
  $('#btnBuy').addEventListener('click', function () {
    addToCart(p.id);
    location.href = 'cart.html';
  });

  // Buku lainnya
  $('#relatedGrid').innerHTML = PRODUCTS.filter(function (x) { return x.id !== p.id; }).slice(0, 4).map(cardHTML).join('');
  enhanceCards($('#relatedGrid'));
}

/* --- Halaman Keranjang (cart.html) --- */
function initCart() {
  var zoneSel = $('#zoneSelect');
  var form = $('#checkoutForm');
  var modal = $('#confirmModal');
  var modalBody = $('#confirmBody');
  var modalFoot = $('#confirmFoot');
  var modalTitle = $('#confirmTitle');
  var lastOrder = null;

  // Isi pilihan wilayah
  zoneSel.innerHTML = '<option value="">Pilih wilayah tujuan...</option>' + Object.keys(SHIPPING_ZONES).map(function (k) {
    return '<option value="' + k + '">' + esc(SHIPPING_ZONES[k].label) + '</option>';
  }).join('');
  var savedZone = readStore(STORAGE.zone, '');
  if (SHIPPING_ZONES[savedZone]) zoneSel.value = savedZone;
  initPeta(zoneSel);   // peta latar: zoom ke wilayah yang dipilih

  /* Tampilkan daftar keranjang */
  function render() {
    var layout = $('#cartLayout');
    var emptyBox = $('#cartEmpty');
    if (!cart.length) { layout.hidden = true; emptyBox.hidden = false; return; }
    layout.hidden = false; emptyBox.hidden = true;

    $('#selectAll').checked = cart.every(function (i) { return i.checked; });
    $('#selCount').textContent = selectedItems().length + ' dari ' + cart.length + ' dipilih';

    $('#cartList').innerHTML = cart.map(function (item) {
      var p = getProduct(item.id);
      return '' +
        '<div class="cart-item' + (item.checked ? ' checked' : '') + '">' +
          '<input type="checkbox" data-check="' + p.id + '" aria-label="Pilih ' + esc(p.title) + '"' + (item.checked ? ' checked' : '') + '>' +
          '<a class="cart-thumb" href="detail.html?id=' + p.id + '"><img src="' + p.image + '" alt="' + esc(p.title) + '"></a>' +
          '<div class="cart-info">' +
            '<a class="cart-title" href="detail.html?id=' + p.id + '">' + esc(p.title) + '</a>' +
            '<div class="cart-row">' +
              '<strong class="cart-price">' + rupiah(p.price * item.qty) + '</strong>' +
              '<div class="qty">' +
                '<button type="button" data-qty="' + p.id + '" data-d="-1" aria-label="Kurangi jumlah">&minus;</button>' +
                '<span>' + item.qty + '</span>' +
                '<button type="button" data-qty="' + p.id + '" data-d="1" aria-label="Tambah jumlah">+</button>' +
              '</div>' +
              '<button type="button" class="link-danger" data-remove="' + p.id + '">Hapus</button>' +
            '</div>' +
          '</div>' +
        '</div>';
    }).join('');

    renderSummary();
  }

  /* Ringkasan: subtotal, ongkir, total (hanya item yang dicentang) */
  function renderSummary() {
    var t = orderTotals(zoneSel.value);
    $('#sumSubtotal').textContent = rupiah(t.subtotal);
    $('#sumShip').textContent = (t.count > 0 && !t.ship.zone) ? 'Pilih wilayah' : rupiah(t.ship.cost);
    $('#sumWeight').textContent = t.count > 0 ? '(~' + t.ship.kg + ' kg)' : '';
    $('#sumTotal').textContent = rupiah(t.total);
    var btn = $('#checkoutBtn');
    btn.disabled = t.count === 0;
    btn.textContent = t.count === 0 ? 'Pilih buku untuk checkout' : 'Checkout (' + t.count + ' buku)';
  }

  /* Klik di daftar keranjang */
  $('#cartList').addEventListener('click', function (e) {
    var q = e.target.closest('[data-qty]');
    var r = e.target.closest('[data-remove]');
    if (q) { changeQty(q.dataset.qty, Number(q.dataset.d)); render(); }
    else if (r) { removeFromCart(r.dataset.remove); render(); }
  });
  $('#cartList').addEventListener('change', function (e) {
    var c = e.target.closest('[data-check]');
    if (!c) return;
    var item = cart.find(function (i) { return i.id === c.dataset.check; });
    if (item) { item.checked = c.checked; saveCart(); render(); }
  });
  $('#selectAll').addEventListener('change', function (e) {
    cart.forEach(function (i) { i.checked = e.target.checked; });
    saveCart(); render();
  });
  zoneSel.addEventListener('change', function () {
    writeStore(STORAGE.zone, zoneSel.value);
    setError('zoneSelect', '');
    renderSummary();
  });

  /* Validasi form */
  function setError(fieldId, message) {
    var field = $('#' + fieldId).closest('.field');
    field.classList.toggle('invalid', !!message);
    $('.err', field).textContent = message || '';
  }
  function validate() {
    var nama = $('#fNama').value.trim();
    var hp = $('#fHp').value.replace(/[\s-]/g, '');
    var alamat = $('#fAlamat').value.trim();
    var ok = true;

    var errNama = nama.length < 3 ? 'Nama minimal 3 huruf.' : '';
    var errHp = /^(\+62|62|0)8\d{8,12}$/.test(hp) ? '' : 'Masukkan nomor HP yang benar, contoh 081234567890.';
    var errAlamat = alamat.length < 10 ? 'Alamat minimal 10 karakter (jalan, kecamatan, kota, kode pos).' : '';
    var errZona = SHIPPING_ZONES[zoneSel.value] ? '' : 'Pilih wilayah tujuan pengiriman.';

    setError('fNama', errNama); setError('fHp', errHp); setError('fAlamat', errAlamat); setError('zoneSelect', errZona);
    if (errNama || errHp || errAlamat || errZona) {
      ok = false;
      var firstBad = $('.field.invalid input, .field.invalid select, .field.invalid textarea', form);
      if (firstBad) firstBad.focus();
    }
    return ok;
  }
  ['fNama', 'fHp', 'fAlamat'].forEach(function (id) {
    $('#' + id).addEventListener('input', function () { setError(id, ''); });
  });

  /* Pesan WhatsApp */
  function buildMessage(order) {
    var lines = order.items.map(function (item, i) {
      var p = getProduct(item.id);
      return (i + 1) + '. ' + p.title + '\n   ' + item.qty + ' x ' + rupiah(p.price) + ' = ' + rupiah(p.price * item.qty);
    });
    return 'Halo BukuLawas, saya ingin memesan buku berikut:\n\n' + lines.join('\n') +
      '\n\nJumlah: ' + order.count + ' buku' +
      '\nSubtotal: ' + rupiah(order.subtotal) +
      '\nTujuan: ' + order.ship.zone.label + ' (dikirim dari Sidoarjo)' +
      '\nEstimasi ongkir (~' + order.ship.kg + ' kg): ' + rupiah(order.ship.cost) +
      '\nTotal: ' + rupiah(order.total) +
      '\n\nData pemesan:' +
      '\nNama: ' + order.nama +
      '\nNo. WhatsApp: ' + order.hp +
      '\nAlamat: ' + order.alamat +
      (order.catatan ? '\nCatatan: ' + order.catatan : '') +
      '\n\nMohon info ketersediaan dan cara pembayarannya. Terima kasih.';
  }

  /* Jendela konfirmasi pesanan */
  function openModal() { modal.classList.add('open'); document.body.classList.add('no-scroll'); }
  function closeModal() { modal.classList.remove('open'); document.body.classList.remove('no-scroll'); }

  function showConfirm(order) {
    modalTitle.textContent = 'Konfirmasi Pesanan';
    modalBody.innerHTML =
      '<ul class="order-list">' + order.items.map(function (item) {
        var p = getProduct(item.id);
        return '<li><span>' + esc(p.title) + '<small>' + item.qty + ' x ' + rupiah(p.price) + '</small></span><strong>' + rupiah(p.price * item.qty) + '</strong></li>';
      }).join('') + '</ul>' +
      '<div class="sum-rows">' +
        '<div class="sum-row"><span>Subtotal</span><strong>' + rupiah(order.subtotal) + '</strong></div>' +
        '<div class="sum-row"><span>Ongkir ke ' + esc(order.ship.zone.label) + ' (~' + order.ship.kg + ' kg)</span><strong>' + rupiah(order.ship.cost) + '</strong></div>' +
        '<div class="sum-row sum-total"><span>Total Pembayaran</span><strong>' + rupiah(order.total) + '</strong></div>' +
      '</div>' +
      '<div class="recipient">' +
        '<p><b>Nama</b>' + esc(order.nama) + '</p>' +
        '<p><b>No. WhatsApp</b>' + esc(order.hp) + '</p>' +
        '<p><b>Alamat</b>' + esc(order.alamat) + '</p>' +
        (order.catatan ? '<p><b>Catatan</b>' + esc(order.catatan) + '</p>' : '') +
      '</div>';
    modalFoot.innerHTML =
      '<button type="button" class="btn btn-outline" data-close>Ubah Pesanan</button>' +
      '<a class="btn btn-wa" id="kirimWA" target="_blank" rel="noopener" href="' + order.waLink + '">Kirim ke WhatsApp</a>';
    openModal();
  }

  function showSuccess(order) {
    modalTitle.textContent = 'Pesanan Terkirim';
    modalBody.innerHTML =
      '<div class="success"><div class="tick">&#10003;</div>' +
      '<h3>Terima kasih, ' + esc(order.nama) + '!</h3>' +
      '<p>Pesanan Anda sudah dibuka di WhatsApp. Kirim pesannya di sana, lalu kami konfirmasi stok, pembayaran, dan pengiriman.</p></div>';
    modalFoot.innerHTML =
      '<a class="btn btn-outline" target="_blank" rel="noopener" href="' + order.waLink + '">Buka WhatsApp Lagi</a>' +
      '<a class="btn btn-primary" href="produk.html">Belanja Lagi</a>';
  }

  /* Tombol Checkout */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (selectedItems().length === 0) { showToast('Centang minimal satu buku untuk di-checkout.', false); return; }
    if (!validate()) return;

    var t = orderTotals(zoneSel.value);
    lastOrder = {
      items: t.items.map(function (i) { return { id: i.id, qty: i.qty }; }),
      count: t.count, subtotal: t.subtotal, ship: t.ship, total: t.total,
      nama: $('#fNama').value.trim(),
      hp: $('#fHp').value.trim(),
      alamat: $('#fAlamat').value.trim(),
      catatan: $('#fCatatan').value.trim()
    };
    lastOrder.waLink = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(buildMessage(lastOrder));
    showConfirm(lastOrder);
  });

  modal.addEventListener('click', function (e) {
    if (e.target === modal || e.target.closest('[data-close]')) { closeModal(); return; }
    // Setelah menekan "Kirim ke WhatsApp": hapus buku yang dipesan dari keranjang
    if (e.target.closest('#kirimWA') && lastOrder) {
      var order = lastOrder;
      setTimeout(function () {
        order.items.forEach(function (i) { cart = cart.filter(function (c) { return c.id !== i.id; }); });
        saveCart();
        form.reset();
        zoneSel.value = '';
        writeStore(STORAGE.zone, '');
        showSuccess(order);
        render();
      }, 400);
    }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

  render();
}

/* ---------- 7) EFEK TAMBAHAN ---------- */
// Ubah ke false untuk mematikan satu efek (misalnya kalau terasa berat di laptop lama)
var FX = {
  backdrop: true,     // latar bergerak di semua halaman
  cardReveal: true,   // kartu muncul bergantian
  cardTilt: true,     // kartu miring 3D + kilau mengikuti kursor
  flyToCart: true,    // sampul buku terbang ke keranjang
  cardDrop: true,     // kartu "mati" ala Mario saat ditambahkan ke keranjang: lompat lalu jatuh
  peta: true,         // peta kuno di latar halaman keranjang, zoom ke wilayah yang dipilih
  cardRespawn: true,  // kartu muncul lagi setelah jatuh (false = tetap hilang sampai halaman dimuat ulang)
  kertas: true        // kertas jatuh di halaman Produk
};
// Pengguna yang mengaktifkan "kurangi animasi" di sistemnya tidak diberi gerakan
var REDUCE_MOTION = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

/* --- Latar belakang bergerak (semua halaman) ---
   Serpihan kertas dan debu halus yang melayang, ikut bergeser saat scroll (efek kedalaman),
   dan menjauh dari kursor. Ditambah dua cahaya hangat yang bergerak pelan (lewat CSS). */
/* Kertas jatuh di halaman Produk: beberapa lembar kertas jatuh pelan sambil berputar (hanya CSS animation, ringan). */
function initKertas() {
  if (!FX.kertas || REDUCE_MOTION || document.body.getAttribute('data-page') !== 'produk') return;
  var wrap = document.createElement('div');
  wrap.className = 'kertas-wrap';
  wrap.setAttribute('aria-hidden', 'true');
  var n = Math.max(6, Math.min(14, Math.round(window.innerWidth / 120)));
  function rnd(a, b) { return a + Math.random() * (b - a); }
  for (var i = 0; i < n; i++) {
    var w = rnd(26, 62), k = document.createElement('div');
    k.className = 'kertas';
    k.style.cssText = '--x:' + rnd(-2, 98).toFixed(1) + '%;--w:' + w.toFixed(0) + 'px;--o:' + rnd(0.55, 0.95).toFixed(2) +
      ';--d:' + rnd(14, 28).toFixed(1) + 's;--dl:-' + rnd(0, 26).toFixed(1) + 's;--dx:' + rnd(-160, 160).toFixed(0) +
      'px;--r:' + rnd(3, 6).toFixed(1) + 's;--b:' + (w < 36 ? rnd(1, 1.8) : 0).toFixed(1) + 'px';
    k.innerHTML = '<div class="kertas-in"></div>';
    wrap.appendChild(k);
  }
  document.body.appendChild(wrap);
}

function initBackdrop() {
  if (!FX.backdrop) return;

  ['g1', 'g2'].forEach(function (name) {
    var glow = document.createElement('div');
    glow.className = 'bg-glow ' + name;
    glow.setAttribute('aria-hidden', 'true');
    document.body.appendChild(glow);
  });
  if (REDUCE_MOTION) return;

  var canvas = document.createElement('canvas');
  canvas.className = 'bg-fx';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  var ctx = canvas.getContext && canvas.getContext('2d');
  if (!ctx) return;

  var cs = getComputedStyle(document.documentElement);
  var colors = ['--gold', '--primary-2', '--primary'].map(function (v) { return cs.getPropertyValue(v).trim() || '#8c3e26'; });
  var W = 0, H = 0, parts = [];
  var pointer = { x: -999, y: -999 };
  var lastScroll = window.pageYOffset || 0, scrollDy = 0;
  var raf = 0, last = 0;

  function make(anywhere) {
    var z = 0.3 + Math.random() * 0.7;                       // kedalaman: kecil = jauh (lebih pelan dan kecil)
    return {
      x: Math.random() * W, y: anywhere ? Math.random() * H : H + 16, z: z,
      r: (1.5 + Math.random() * 3.2) * (0.6 + z * 0.6),
      vy: (8 + Math.random() * 16) * z,
      ph: Math.random() * 6.28, sw: 8 + Math.random() * 18,
      rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 1.4,
      c: colors[(Math.random() * colors.length) | 0], page: Math.random() < 0.5,
      a: 0.1 + Math.random() * 0.18
    };
  }
  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.25);  // dibatasi agar ringan
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var want = Math.min(30, Math.round((W * H) / 52000));    // layar kecil = lebih sedikit
    while (parts.length < want) parts.push(make(true));
    parts.length = Math.min(parts.length, want);
  }
  function draw(dt) {
    var s = dt / 1000;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      p.y -= p.vy * s + scrollDy * 0.3 * p.z;                // naik pelan + ikut scroll
      p.ph += s * 1.2;
      p.rot += p.vr * s;
      var x = p.x + Math.sin(p.ph) * p.sw;
      var dx = x - pointer.x, dy = p.y - pointer.y, d2 = dx * dx + dy * dy;
      if (d2 < 12100 && d2 > 0.01) {                         // menjauh dari kursor (radius 110px)
        var d = Math.sqrt(d2), f = ((110 - d) / 110) * 150 * s;
        p.x += (dx / d) * f;
        p.y += (dy / d) * f;
      }
      if (p.y < -18) { parts[i] = p = make(false); x = p.x; }
      else if (p.y > H + 24) { p.y = -12; p.x = Math.random() * W; }
      ctx.globalAlpha = p.a;
      ctx.fillStyle = p.c;
      if (p.page) {
        ctx.save();
        ctx.translate(x, p.y);
        ctx.rotate(p.rot);
        ctx.fillRect(-p.r, -p.r * 1.4, p.r * 2, p.r * 2.8);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(x, p.y, p.r * 0.6, 0, 6.2832);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    scrollDy = 0;
  }
  function frame(t) {
    raf = requestAnimationFrame(frame);
    var dt = t - last;
    if (dt < 32) return;                                     // sekitar 30 gambar per detik: cukup untuk gerak pelan, lebih ringan
    last = t;
    draw(Math.min(dt, 100));
  }
  function updateRun() {
    if (!document.hidden && !raf) { last = 0; raf = requestAnimationFrame(frame); }
    else if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; }
  }

  window.addEventListener('scroll', function () {
    var y = window.pageYOffset || 0;
    scrollDy += y - lastScroll;
    lastScroll = y;
  }, { passive: true });
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'mouse') { pointer.x = e.clientX; pointer.y = e.clientY; }
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', function () { pointer.x = -999; pointer.y = -999; });
  var resizeTimer;
  window.addEventListener('resize', function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 150); });
  document.addEventListener('visibilitychange', updateRun);

  resize();
  updateRun();
}

/* --- Kartu produk: muncul bergantian + miring 3D --- */
function enhanceCards(root) {
  if (!root || REDUCE_MOTION) return;
  var cards = $$('.card', root);

  // Miring mengikuti kursor, dengan kilau di sampul (hanya untuk mouse)
  if (FX.cardTilt) {
    cards.forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.transform = 'perspective(800px) rotateX(' + ((0.5 - py) * 8).toFixed(2) + 'deg) rotateY(' + ((px - 0.5) * 10).toFixed(2) + 'deg) translateY(-4px)';
        card.style.setProperty('--sx', (px * 100).toFixed(0) + '%');
        card.style.setProperty('--sy', (py * 100).toFixed(0) + '%');
        card.classList.add('tilting');
      });
      card.addEventListener('pointerleave', function () {
        card.style.transform = '';
        card.classList.remove('tilting');
      });
    });
  }

  // Muncul bergantian saat masuk layar (juga setiap kali daftar diganti oleh filter atau pencarian)
  if (FX.cardReveal && 'IntersectionObserver' in window) {
    if (root._revealIO) root._revealIO.disconnect();
    var base = document.getElementById('pageLoader') ? 420 : 0;   // tunggu layar loading selesai
    var first = true;
    cards.forEach(function (c) { c.classList.add('rv-wait'); });
    var io = new IntersectionObserver(function (entries) {
      var seen = entries.filter(function (e) { return e.isIntersecting; });
      seen.forEach(function (e, i) {
        var c = e.target;
        io.unobserve(c);
        c.style.animationDelay = ((first ? base : 0) + i * 70) + 'ms';
        c.classList.remove('rv-wait');
        c.classList.add('rv-go');
        c.addEventListener('animationend', function done(ev) {
          if (ev.target !== c) return;
          c.classList.remove('rv-go');
          c.style.animationDelay = '';
          c.removeEventListener('animationend', done);
        });
      });
      if (seen.length) first = false;
    }, { threshold: 0.12 });
    root._revealIO = io;
    cards.forEach(function (c) { io.observe(c); });
  }
}

/* --- Peta kuno di latar halaman keranjang ---
   Gambarnya peta.svg (statis). Saat wilayah pengiriman dipilih, peta digeser dan diperbesar ke wilayah itu,
   dengan garis putus-putus dari Sidoarjo. Hanya memakai transisi CSS, tanpa animasi yang berjalan terus. */
var PETA_ASAL = [112.72, -7.45];   // Sidoarjo (bujur, lintang)
var PETA_WILAYAH = {
  'sby-sda': { pin: [112.72, -7.45], pad: 0.5 },
  'jatim':   { key: 'jatim',  pin: [112.2, -7.9] },
  'jateng':  { key: 'jateng', pin: [110.1, -7.25] },
  'diy':     { key: 'diy',    pin: [110.42, -7.88] },
  'jabar':   { key: 'jabar',  pin: [107.6, -6.95] },
  'dki':     { key: 'dki',    pin: [106.83, -6.2] },
  'banten':  { key: 'banten', pin: [106.2, -6.45] }
};

function initPeta(zoneSel) {
  if (!FX.peta || !window.fetch || !zoneSel) return;
  var box = document.createElement('div');
  box.className = 'peta';
  box.setAttribute('aria-hidden', 'true');
  var fade = document.createElement('div');
  fade.className = 'peta-fade';
  fade.setAttribute('aria-hidden', 'true');
  var rose = document.createElement('div');
  rose.className = 'peta-kompas';
  rose.setAttribute('aria-hidden', 'true');
  rose.innerHTML = '<svg viewBox="-50 -50 100 100"><circle r="44" fill="none" stroke="currentColor" stroke-width="1.2"/><circle r="36" fill="none" stroke="currentColor" stroke-width="0.6"/>' +
    '<path d="M0-46L7-7L46 0L7 7L0 46L-7 7L-46 0L-7-7Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1"/>' +
    '<path d="M0-46L7-7L0 0Z M0 46L-7 7L0 0Z M46 0L7 7L0 0Z M-46 0L-7-7L0 0Z" fill="currentColor"/>' +
    '<text y="-50" font-size="13" text-anchor="middle" fill="currentColor" font-family="Georgia,serif">U</text></svg>';

  var svg = null, W = 0, H = 0, lon0 = 0, lat0 = 0, kx = 0, ky = 0, k = 1;
  var current = zoneSel.value;
  var firstDraw = true;

  function proj(lon, lat) { return [(lon - lon0) * kx, (lat0 - lat) * ky]; }

  function boxOf(key) {
    var el = svg.getElementById ? svg.getElementById('p-' + key) : null;
    var b = el && el.getAttribute('data-box');
    return b ? b.split(' ').map(Number) : null;
  }
  function union(a, b) { return a ? [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])] : b; }

  // kotak yang harus terlihat: wilayah tujuan + Sidoarjo (supaya garis rute terlihat utuh)
  function targetBox(zone) {
    var o = proj(PETA_ASAL[0], PETA_ASAL[1]);
    var b = [o[0], o[1], o[0], o[1]];
    var z = PETA_WILAYAH[zone];
    if (!z) {   // belum memilih: seluruh Pulau Jawa
      Object.keys(PETA_WILAYAH).forEach(function (n) { var kb = PETA_WILAYAH[n].key && boxOf(PETA_WILAYAH[n].key); if (kb) b = union(b, kb); });
      return b;
    }
    if (z.key) return union(b, boxOf(z.key) || b);
    return [o[0] - z.pad * kx, o[1] - z.pad * ky, o[0] + z.pad * kx, o[1] + z.pad * ky];
  }

  function place(zone, animate) {
    var vw = window.innerWidth, vh = window.innerHeight;
    k = Math.max(vw / W, vh / H);
    box.style.width = (W * k) + 'px';
    box.style.height = (H * k) + 'px';

    var b = targetBox(zone);
    var bw = Math.max(b[2] - b[0], 20), bh = Math.max(b[3] - b[1], 20);
    // titik tengah wilayah diletakkan di ruang kosong (kiri-bawah di layar lebar, tengah di HP), bukan di bawah formulir
    var wide = vw >= 900;
    var ax = vw * (wide ? 0.3 : 0.5), ay = vh * (wide ? 0.72 : 0.5);
    var fitW = vw * (wide ? 0.44 : 0.8), fitH = vh * (wide ? 0.42 : 0.45);
    var s = Math.min(fitW / (k * bw), fitH / (k * bh));
    s = Math.max(1.25, Math.min(9, s));
    var cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
    var tx = ax - s * k * cx, ty = ay - s * k * cy;
    tx = Math.min(0, Math.max(vw - s * W * k, tx));      // peta tidak pernah menampakkan tepi kosong
    ty = Math.min(0, Math.max(vh - s * H * k, ty));

    var u = 1 / (k * s);                                 // satu piksel layar = u satuan peta
    box.style.setProperty('--u', u.toFixed(5));
    draw(zone, u);

    if (animate && !REDUCE_MOTION) {
      box.classList.add('anim');
    } else {
      box.classList.remove('anim');
    }
    box.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + s.toFixed(3) + ')';
  }

  // sorotan wilayah, rute, dan penanda
  function draw(zone, u) {
    var dyn = svg.getElementById('peta-dyn');
    if (!dyn) return;
    var NS = 'http://www.w3.org/2000/svg';
    dyn.textContent = '';
    function add(tag, attrs, text) {
      var el = document.createElementNS(NS, tag);
      Object.keys(attrs).forEach(function (n) { el.setAttribute(n, attrs[n]); });
      if (text) el.textContent = text;
      dyn.appendChild(el);
      return el;
    }
    var o = proj(PETA_ASAL[0], PETA_ASAL[1]);
    var z = PETA_WILAYAH[zone];
    if (z && z.key) add('use', { href: '#p-' + z.key, 'class': 'peta-sorot' });
    if (z) {
      var d = proj(z.pin[0], z.pin[1]);
      var dist = Math.hypot(d[0] - o[0], d[1] - o[1]);
      if (dist > 8) {
        var mx = (o[0] + d[0]) / 2 - (d[1] - o[1]) * 0.18, my = (o[1] + d[1]) / 2 + (d[0] - o[0]) * 0.18;
        add('path', { 'class': 'peta-rute', pathLength: '1', d: 'M' + o[0].toFixed(1) + ' ' + o[1].toFixed(1) + 'Q' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + d[0].toFixed(1) + ' ' + d[1].toFixed(1) });
        add('circle', { 'class': 'peta-pin tujuan', cx: d[0].toFixed(1), cy: d[1].toFixed(1), r: (7 * u).toFixed(3) });
        add('text', { 'class': 'peta-pin-teks', x: (d[0] + 11 * u).toFixed(1), y: (d[1] + 4 * u).toFixed(1), 'font-size': (14 * u).toFixed(3) }, SHIPPING_ZONES[zone].label);
      }
    }
    add('circle', { 'class': 'peta-pin asal', cx: o[0].toFixed(1), cy: o[1].toFixed(1), r: (6 * u).toFixed(3) });
    add('text', { 'class': 'peta-pin-teks', x: (o[0] + 10 * u).toFixed(1), y: (o[1] + 4 * u).toFixed(1), 'font-size': (13 * u).toFixed(3) }, 'Sidoarjo');
  }

  fetch('peta.svg').then(function (r) { if (!r.ok) throw new Error('peta'); return r.text(); }).then(function (txt) {
    box.innerHTML = txt;
    svg = box.querySelector('svg');
    if (!svg) return;
    var vb = svg.viewBox.baseVal;
    W = vb.width; H = vb.height;
    lon0 = parseFloat(svg.getAttribute('data-lon0')); lat0 = parseFloat(svg.getAttribute('data-lat0'));
    kx = parseFloat(svg.getAttribute('data-kx')); ky = parseFloat(svg.getAttribute('data-ky'));
    svg.removeAttribute('width'); svg.removeAttribute('height');
    document.body.insertBefore(box, document.body.firstChild);
    document.body.insertBefore(fade, box.nextSibling);
    document.body.insertBefore(rose, fade.nextSibling);
    place(current, false);
    firstDraw = false;
    box.classList.add('ready');
    box.addEventListener('transitionend', function () { box.classList.remove('anim'); });   // lepas will-change agar gambar dirender ulang tajam
  }).catch(function () { /* peta gagal dimuat: halaman tetap normal */ });

  zoneSel.addEventListener('change', function () {
    current = zoneSel.value;
    if (svg) place(current, true);
  });
  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () { if (svg) place(current, false); }, 150);
  });
}

/* --- Sampul buku terbang ke ikon keranjang saat "+ Keranjang" ditekan --- */
function flyToCart(btn, p) {
  if (!FX.flyToCart || REDUCE_MOTION || !Element.prototype.animate) return;
  var card = btn.closest('.card');
  var srcEl = card ? $('img', card) : (btn.id === 'stageAdd' ? $('.stage-book.on img') : $('#mainImg'));
  var badge = $('.cart-badge');
  if (!srcEl || !badge || !p.image) return;

  var a = srcEl.getBoundingClientRect(), t = badge.getBoundingClientRect();
  if (!a.width || !a.height) return;
  var w = Math.min(a.width, 110), h = a.height * (w / a.width);
  var left = a.left + (a.width - w) / 2, top = a.top + (a.height - h) / 2;
  var dx = t.left + t.width / 2 - (left + w / 2);
  var dy = t.top + t.height / 2 - (top + h / 2);

  var fly = document.createElement('img');
  fly.src = p.image;
  fly.alt = '';
  fly.className = 'fly-cover';
  fly.style.cssText = 'left:' + left + 'px;top:' + top + 'px;width:' + w + 'px;height:' + h + 'px';
  document.body.appendChild(fly);

  // Lintasan melengkung (kurva Bezier): naik dulu, lalu berbelok ke keranjang.
  // Titik kendalinya berada di antara buku dan keranjang, jadi sampul tidak pernah keluar dari layar.
  var cx = dx * 0.1, cy = dy * 0.85;
  var frames = [];
  for (var i = 0; i <= 10; i++) {
    var k = i / 10, m = 1 - k;
    frames.push({
      offset: k,
      transform: 'translate(' + (2 * m * k * cx + k * k * dx).toFixed(1) + 'px,' + (2 * m * k * cy + k * k * dy).toFixed(1) + 'px) ' +
                 'scale(' + (1 - k * 0.9).toFixed(3) + ') rotate(' + (k * 14 - 6).toFixed(1) + 'deg)',
      opacity: k > 0.85 ? 1 - (k - 0.85) / 0.15 * 0.6 : 1
    });
  }
  var anim = fly.animate(frames, { duration: 800, easing: 'cubic-bezier(0.45, 0, 0.35, 1)' });
  anim.onfinish = function () {
    if (fly.parentNode) fly.parentNode.removeChild(fly);
    updateBadge(true);                                       // angka keranjang memantul saat sampul mendarat
  };
}

/* --- Kartu "mati" ala Mario saat buku ditambahkan ke keranjang ---
   Kartu membeku sebentar, melompat ke atas, lalu jatuh keluar layar.
   Yang dianimasikan adalah salinan kartu yang melayang di atas halaman, jadi tata letak dan
   panjang halaman tidak terganggu. Sesudahnya kartu asli muncul lagi di tempatnya (FX.cardRespawn). */
function dropCard(card) {
  if (!FX.cardDrop || REDUCE_MOTION || !card || card._dropping || !Element.prototype.animate) return;
  var w = card.offsetWidth, h = card.offsetHeight;
  if (!w || !h) return;
  var r = card.getBoundingClientRect();
  var left = r.left + r.width / 2 - w / 2;
  var top = r.top + r.height / 2 - h / 2;
  card._dropping = true;

  var ghost = card.cloneNode(true);
  ghost.className = card.className.replace(/\b(rv-wait|rv-go|tilting|card-back)\b/g, '') + ' card-ghost';   // bentuk kartu tetap sama
  ghost.removeAttribute('style');
  ghost.setAttribute('aria-hidden', 'true');
  $$('[data-add]', ghost).forEach(function (el) { el.removeAttribute('data-add'); });
  ghost.style.cssText = 'left:' + left + 'px;top:' + top + 'px;width:' + w + 'px;height:' + h + 'px';
  card.style.visibility = 'hidden';
  document.body.appendChild(ghost);

  var fall = window.innerHeight - top + 160;  // cukup jauh sampai benar-benar keluar dari layar (kartu ikut berputar)
  var anim = ghost.animate([
    { offset: 0,    transform: 'translateY(0) scale(1) rotate(0deg)', easing: 'ease-out' },
    { offset: 0.1,  transform: 'translateY(0) scale(1.06) rotate(0deg)', easing: 'cubic-bezier(0.2, 0.8, 0.4, 1)' },      // membeku sebentar (terkena)
    { offset: 0.38, transform: 'translateY(-120px) scale(1.06) rotate(-5deg)', easing: 'cubic-bezier(0.55, 0, 1, 0.7)' },  // lompat ke atas
    { offset: 1,    transform: 'translateY(' + fall + 'px) scale(0.98) rotate(12deg)' }                                    // jatuh makin cepat
  ], { duration: 1300, fill: 'forwards' });

  anim.onfinish = function () {
    if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
    setTimeout(function () {
      card._dropping = false;
      if (FX.cardRespawn) {
        card.style.visibility = '';
        card.classList.add('card-back');                 // muncul lagi dengan memantul
        setTimeout(function () { card.classList.remove('card-back'); }, 700);
      } else {
        card.style.display = 'none';                     // tetap hilang sampai halaman dimuat ulang
      }
    }, 350);
  };
}

/* ---------- MULAI: jalankan sesuai halaman ---------- */
// Pesan kalau data buku gagal diambil dari database
function showLoadError(detail) {
  var box = document.createElement('div');
  box.setAttribute('role', 'alert');
  box.style.cssText = 'max-width:640px;margin:48px auto;padding:20px 24px;border:1px solid #c9b8a4;border-radius:12px;background:#fff8ee;text-align:center;line-height:1.6';
  box.innerHTML = '<strong>Katalog gagal dimuat.</strong><br>' +
    'Pastikan Apache dan MySQL di XAMPP sudah menyala, dan buka website lewat <b>http://localhost/bukulawas/</b>.' +
    '<br><small></small>';
  $('small', box).textContent = detail || '';
  (document.querySelector('main') || document.body).prepend(box);
}

document.addEventListener('DOMContentLoaded', async function () {
  var page = document.body.dataset.page;
  updateBadge(false);
  initBackdrop();
  initKertas();

  // Ambil data buku dari database dulu, baru tampilkan halaman
  try {
    await loadProducts();
    if (!PRODUCTS.length) throw new Error('Belum ada buku di database (atau semua stoknya 0).');
  } catch (err) {
    console.error('BukuLawas:', err);
    showLoadError(err.message);
    initLoader();
    return;
  }

  // Buang item keranjang yang bukunya sudah tidak ada atau stoknya habis
  var before = cart.length;
  cart = cart.filter(function (item) { return getProduct(item.id); });
  if (cart.length !== before) saveCart();
  updateBadge(false);
  updateNavDetail();

  if (page === 'home') initHome();
  else if (page === 'produk') initProduk();
  else if (page === 'detail') initDetail();
  else if (page === 'cart') initCart();

  initLoader();
});