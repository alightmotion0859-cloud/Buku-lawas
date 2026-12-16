/* =========================================================
   BukuLawas - style.css
   Isi: 1) Variabel warna  2) Dasar  3) Navbar  4) Loading
        5) Tombol & form  6) Beranda  7) Kartu produk
        8) Halaman produk  9) Halaman detail  10) Keranjang
        11) Modal & toast  12) Footer  13) Responsif
        14) Etalase animasi  15) Latar bergerak
        16) Kartu interaktif  17) Kartu jatuh  18) View transition
        19) Rak buku lainnya  20) Peta keranjang
   ========================================================= */

/* ---------- 1) Variabel warna & ukuran ---------- */
:root {
  --primary: #6e2812;
  --primary-2: #8c3e26;
  --bg: #fff8f6;
  --white: #ffffff;
  --panel: #fff1ec;
  --panel-2: #fdeae3;
  --panel-3: #f7e4de;
  --border: #dbc1ba;
  --line: #f1dfd8;
  --text: #231916;
  --muted: #55433e;
  --outline: #88726c;
  --gold: #ffb958;
  --gold-soft: #ffddb6;
  --on-gold: #2a1800;
  --gold-dark: #845400;
  --green: #4a5a3e;
  --green-soft: #bed1ae;
  --error: #ba1a1a;
  --error-soft: #ffdad6;
  --font-head: 'Newsreader', Georgia, 'Times New Roman', serif;
  --font-body: 'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif;
  --radius: 12px;
  --shadow: 0 1px 4px rgba(44, 34, 30, 0.08);
  --shadow-lg: 0 8px 24px rgba(44, 34, 30, 0.16);
}

/* ---------- 2) Dasar ---------- */
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font: 400 14px/22px var(--font-body);
  -webkit-font-smoothing: antialiased;
  overflow-x: hidden;
  /* footer selalu menempel di dasar layar walau isi halaman pendek */
  display: flex; flex-direction: column; min-height: 100vh;
}
main { flex: 1 0 auto; }
body.no-scroll { overflow: hidden; }
img { max-width: 100%; display: block; }
a { color: inherit; text-decoration: none; }
button { font: inherit; cursor: pointer; }
h1, h2, h3, h4 { font-family: var(--font-head); margin: 0; line-height: 1.2; }
p { margin: 0; }
[hidden] { display: none !important; }
.sr-only { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
:focus-visible { outline: 3px solid var(--gold); outline-offset: 2px; }

.container { width: 100%; max-width: 1120px; margin: 0 auto; padding-left: 16px; padding-right: 16px; }
.section { margin-top: 40px; }
.section-head {
  display: flex; align-items: flex-end; justify-content: space-between;
  gap: 12px; margin-bottom: 16px;
}
.section-head h2, .page-title { font-size: 26px; font-weight: 600; letter-spacing: -0.01em; }
.section-head p, .page-sub { color: var(--muted); font-size: 13px; margin-top: 4px; }
.link-more { font-weight: 700; font-size: 13px; color: var(--primary); white-space: nowrap; }
.link-more:hover { text-decoration: underline; }
main { padding-bottom: 48px; }
.page-head { padding-top: 24px; }

/* ---------- 3) Navbar (sama di semua halaman) ---------- */
.navbar {
  position: sticky; top: 0; z-index: 50;
  background: rgba(255, 248, 246, 0.92);
  -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--line);
  box-shadow: 0 1px 8px rgba(44, 34, 30, 0.05);
}
.nav-inner {
  display: flex; align-items: center; justify-content: space-between;
  flex-wrap: wrap; gap: 4px 16px; min-height: 64px;
}
.brand { display: flex; align-items: center; gap: 10px; }
.brand-logo {
  width: 36px; height: 36px; border-radius: 9px; background: var(--primary); color: #fff;
  display: grid; place-items: center; font: 700 20px/1 var(--font-head);
}
.brand-text strong { display: block; font: 700 20px/1 var(--font-head); color: var(--primary); letter-spacing: -0.01em; }
.brand-text span {
  display: block; margin-top: 3px; font-size: 10px; font-weight: 500;
  letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted);
}
.nav-links { display: flex; gap: 4px; }
.nav-links a {
  display: flex; align-items: center; gap: 6px; height: 64px; padding: 0 14px;
  font-size: 13px; font-weight: 600; color: var(--muted);
  border-bottom: 2px solid transparent; transition: color 0.2s;
}
.nav-links a:hover { color: var(--primary); }
.nav-links a.active { color: var(--primary); font-weight: 700; border-bottom-color: var(--primary); }
.cart-badge {
  min-width: 18px; height: 18px; padding: 0 5px; border-radius: 9px;
  background: var(--primary); color: #fff; font-size: 10px; font-weight: 700;
  display: inline-flex; align-items: center; justify-content: center;
}
.cart-badge.bump { animation: bump 0.35s ease; }
@keyframes bump { 50% { transform: scale(1.45); } }

/* ---------- 4) Layar loading ---------- */
#pageLoader {
  position: fixed; inset: 0; z-index: 100; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 18px; background: var(--bg);
  transition: transform 0.6s cubic-bezier(0.7, 0, 0.2, 1), visibility 0s linear 0.6s;
  /* cadangan: tetap hilang sendiri setelah 4 detik walau JavaScript gagal */
  animation: loaderAutoHide 0.3s ease 4s forwards;
}
#pageLoader.done { transform: translateX(-100%); visibility: hidden; pointer-events: none; }
#pageLoader .ld-logo {
  width: 48px; height: 48px; border-radius: 12px; background: var(--primary); color: #fff;
  display: grid; place-items: center; font: 700 26px/1 var(--font-head);
}
#pageLoader .ld-name { font: 700 22px/1 var(--font-head); color: var(--primary); }
#pageLoader .ld-bar { width: 132px; height: 3px; border-radius: 3px; background: var(--line); overflow: hidden; }
#pageLoader .ld-bar::after {
  content: ""; display: block; width: 40%; height: 100%; border-radius: 3px;
  background: var(--primary); animation: ldMove 1s ease-in-out infinite;
}
@keyframes ldMove { 0% { transform: translateX(-100%); } 100% { transform: translateX(350%); } }
@keyframes loaderAutoHide { to { transform: translateX(-100%); visibility: hidden; pointer-events: none; } }

/* ---------- 5) Tombol & form ---------- */
.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  padding: 12px 20px; border-radius: 10px; border: 1px solid transparent;
  font-size: 13px; font-weight: 700; text-align: center; line-height: 1.2;
  transition: transform 0.15s, background 0.2s, box-shadow 0.2s;
}
.btn:active { transform: scale(0.97); }
.btn-primary { background: var(--primary); color: #fff; box-shadow: var(--shadow); }
.btn-primary:hover { background: var(--primary-2); }
.btn-outline { background: var(--white); color: var(--primary); border-color: var(--border); }
.btn-outline:hover { background: var(--panel-2); }
.btn-sm { padding: 9px 12px; }
.btn-block { width: 100%; }
.btn[disabled] { opacity: 0.5; cursor: not-allowed; }
.btn-wa { background: #1f7a3a; color: #fff; }
.btn-wa:hover { background: #17642e; }

.field { margin-bottom: 12px; }
.field label { display: block; margin-bottom: 4px; font-size: 12px; font-weight: 700; }
.field input, .field select, .field textarea, .input {
  width: 100%; padding: 10px 12px; border: 1px solid var(--border); border-radius: 8px;
  background: var(--white); color: var(--text); font: inherit;
}
.field textarea { resize: vertical; min-height: 64px; }
.field input:focus, .field select:focus, .field textarea:focus, .input:focus {
  outline: 2px solid var(--primary); outline-offset: 0; border-color: var(--primary);
}
.field .err { display: none; margin-top: 4px; font-size: 12px; color: var(--error); }
.field.invalid .err { display: block; }
.field.invalid input, .field.invalid select, .field.invalid textarea { border-color: var(--error); background: #fffafa; }

.badge {
  display: inline-block; padding: 3px 10px; border-radius: 999px;
  font-size: 11px; font-weight: 700; letter-spacing: 0.02em;
}
.badge-grade { background: var(--green); color: var(--green-soft); }
.badge-gold { background: var(--gold-soft); color: var(--on-gold); }
.badge-stock { background: var(--panel-3); color: var(--muted); }

/* ---------- 6) Beranda ---------- */
.hero {
  position: relative; overflow: hidden; margin-top: 20px; padding: 28px 20px;
  background: var(--panel); border-radius: var(--radius); box-shadow: var(--shadow);
}
.hero::after {
  content: ""; position: absolute; right: -50px; bottom: -50px; width: 240px; height: 240px;
  border-radius: 50%; background: rgba(255, 185, 88, 0.3); filter: blur(30px); pointer-events: none;
}
.hero-inner { position: relative; z-index: 1; max-width: 540px; }
.eyebrow { display: inline-block; margin-bottom: 10px; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--primary); }
.hero h1 { font-size: 34px; line-height: 42px; font-weight: 600; letter-spacing: -0.015em; }
.hero p.lead { margin-top: 14px; font-size: 15px; line-height: 25px; color: var(--muted); }
.hero-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 22px; }
.hero-search { display: flex; gap: 8px; max-width: 460px; margin-top: 18px; }
.hero-search .input { flex: 1; min-width: 0; }
.hero-covers { display: none; }

.stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 20px; text-align: center; }
.stat { padding: 16px 8px; background: var(--white); border: 1px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow); }
.stat strong { display: block; font: 600 24px/1.1 var(--font-head); color: var(--primary); }
.stat span { display: block; margin-top: 4px; font-size: 12px; color: var(--muted); }

.cat-grid { display: grid; grid-template-columns: 1fr; gap: 12px; }
.cat-card {
  display: flex; align-items: center; gap: 14px; padding: 16px 18px;
  background: var(--panel); border: 1px solid var(--line); border-radius: var(--radius);
  transition: transform 0.2s, box-shadow 0.2s, border-color 0.2s;
}
.cat-card:hover { transform: translateY(-3px); box-shadow: var(--shadow-lg); border-color: var(--primary); }
.cat-count {
  flex: 0 0 auto; width: 44px; height: 44px; border-radius: 50%;
  background: var(--primary); color: #fff; display: grid; place-items: center; font: 600 20px/1 var(--font-head);
}
.cat-name { display: block; font: 600 20px/1.2 var(--font-head); }
.cat-more { display: block; margin-top: 2px; font-size: 12px; font-weight: 700; color: var(--primary); }

.info-grid { display: grid; grid-template-columns: 1fr; gap: 16px; }
.info-card { padding: 20px; background: var(--white); border: 1px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow); }
.info-card h3 { margin-bottom: 6px; font-size: 20px; font-weight: 700; color: var(--primary); }
.info-card p { color: var(--muted); }
.store-info { display: grid; grid-template-columns: 1fr; gap: 0; background: var(--panel); border-radius: var(--radius); overflow: hidden; border: 1px solid var(--line); }
.store-info div { padding: 14px 18px; border-bottom: 1px solid var(--line); }
.store-info div:last-child { border-bottom: 0; }
.store-info dt { font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); }
.store-info dd { margin: 2px 0 0; font-weight: 600; }
.store-info dd a { color: var(--primary); text-decoration: underline; }

.steps { display: grid; grid-template-columns: 1fr; gap: 12px; }
.step { display: flex; gap: 14px; padding: 18px; background: var(--panel); border-radius: var(--radius); }
.step-no { flex: 0 0 auto; width: 36px; height: 36px; border-radius: 50%; background: var(--primary); color: #fff; display: grid; place-items: center; font-weight: 700; }
.step h3 { font: 700 16px/1.3 var(--font-body); }
.step p { margin-top: 2px; color: var(--muted); }
.step a { color: var(--primary); font-weight: 700; }

.cta {
  display: flex; flex-direction: column; gap: 18px; padding: 28px 22px;
  background: var(--primary); color: #fff; border-radius: var(--radius);
}
.cta h2 { font-size: 26px; font-weight: 600; }
.cta p { margin-top: 4px; color: var(--gold-soft); }
.cta .btn { background: #fff; color: var(--primary); }

/* ---------- 7) Kartu produk ---------- */
.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.card {
  display: flex; flex-direction: column; justify-content: space-between; gap: 10px; padding: 12px;
  background: var(--white); border: 2px solid var(--border); border-radius: var(--radius);
  box-shadow: var(--shadow); transition: box-shadow 0.2s, transform 0.2s;
}
.card:hover { box-shadow: var(--shadow-lg); transform: translateY(-2px); }
.card-link { display: flex; flex-direction: column; flex: 1; min-width: 0; }
.card-img {
  display: flex; align-items: center; justify-content: center; margin-bottom: 10px; padding: 6px 14px;
  background: var(--panel-3); border: 2px solid rgba(241, 223, 216, 0.6); border-radius: 8px; overflow: hidden;
}
.card-img img {
  width: 100%; height: auto; max-height: 340px; object-fit: contain; border-radius: 4px;
  box-shadow: var(--shadow); transition: transform 0.3s;
}
.card:hover .card-img img { transform: scale(1.04); }
.card-author { font-size: 11px; font-weight: 700; letter-spacing: 0.03em; color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.card-title {
  margin: 2px 0 4px; font-size: 19px; font-weight: 700; line-height: 1.25;
  display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: anywhere;
}
.card-pub { margin-bottom: 8px; font-size: 12px; color: var(--muted); }
.card-price { margin-top: auto; display: flex; align-items: baseline; flex-wrap: wrap; gap: 6px; }
.card-price strong { font-size: 16px; font-weight: 700; color: var(--primary); }
.card-price s { font-size: 11px; color: var(--outline); }

/* ---------- 8) Halaman produk ---------- */
.toolbar { display: grid; gap: 12px; margin: 18px 0 8px; padding: 14px; background: var(--panel); border-radius: var(--radius); }
.toolbar-row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; }
.search-box { flex: 1 1 260px; }
.sort-box { display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 700; color: var(--muted); }
.sort-box select { width: auto; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; }
.chip {
  padding: 7px 14px; border-radius: 999px; border: 1px solid var(--border);
  background: var(--white); color: var(--text); font-size: 13px; font-weight: 600;
}
.chip:hover { background: var(--panel-2); }
.chip.active { background: var(--primary); border-color: var(--primary); color: #fff; }
.result-count { margin: 14px 0; font-size: 13px; color: var(--muted); }
.result-count strong { color: var(--text); }
.empty { padding: 48px 16px; text-align: center; color: var(--muted); }
.empty h3 { margin-bottom: 6px; font-size: 22px; color: var(--text); }
.empty .btn { margin-top: 16px; }

/* ---------- 9) Halaman detail ---------- */
.breadcrumb { padding-top: 20px; font-size: 12px; color: var(--muted); }
.breadcrumb a { font-weight: 700; color: var(--primary); }
.breadcrumb a:hover { text-decoration: underline; }
.detail { display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px; margin-top: 16px; }
.gallery-main {
  display: grid; place-items: center; padding: 14px; background: var(--panel-3);
  border: 1px solid var(--border); border-radius: var(--radius);
}
.gallery-main img { width: auto; max-width: 100%; max-height: 390px; object-fit: contain; border-radius: 6px; box-shadow: var(--shadow-lg); }
.thumbs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 10px; }
.thumb {
  aspect-ratio: 1; padding: 3px; overflow: hidden; background: var(--panel-2);
  border: 2px solid transparent; border-radius: 8px; opacity: 0.85;
}
.thumb:hover { opacity: 1; border-color: rgba(110, 40, 18, 0.5); }
.thumb.active { opacity: 1; border-color: var(--primary); }
.thumb img { width: 100%; height: 100%; object-fit: cover; border-radius: 5px; }

/* teks panjang (judul, sinopsis, dll) turun ke baris berikutnya, tidak meluber keluar kotak */
.d-info { min-width: 0; overflow-wrap: anywhere; }
.d-cat { display: inline-block; margin-bottom: 8px; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--primary); }
.d-title { font-size: 30px; font-weight: 600; letter-spacing: -0.01em; }
.d-by { margin-top: 6px; color: var(--muted); font-size: 14px; }
.d-by strong { color: var(--text); }
.d-price { display: flex; align-items: baseline; flex-wrap: wrap; gap: 12px; margin: 16px 0; }
.d-price strong { font: 600 30px/1 var(--font-head); color: var(--primary); }
.d-price s { color: var(--outline); }
.d-price .badge { background: rgba(110, 40, 18, 0.1); color: var(--primary); border-radius: 6px; }
.panel { padding: 16px; background: rgba(255, 252, 247, 0.9); border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow); }
.panel-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding-bottom: 10px; margin-bottom: 12px; border-bottom: 1px solid var(--line); }
.panel-head h2 { font: 700 16px/1.3 var(--font-body); }
.panel .badge-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
.panel h3 { margin-bottom: 4px; font: 700 13px/1.4 var(--font-body); }
.panel p.synopsis { color: var(--muted); line-height: 1.7; }
.spec { display: grid; grid-template-columns: 110px 1fr; gap: 6px 10px; margin: 14px 0 0; padding-top: 12px; border-top: 1px solid var(--line); font-size: 13px; }
.spec dt { color: var(--muted); }
.spec dd { margin: 0; font-weight: 600; }
.d-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 16px; }
.d-actions .btn { flex: 1 1 160px; }

/* ---------- 10) Keranjang ---------- */
.cart-layout { display: grid; grid-template-columns: minmax(0, 1fr); gap: 20px; margin-top: 18px; }
.select-all { display: flex; align-items: center; gap: 10px; padding: 0 4px 10px; font-weight: 700; cursor: pointer; }
.select-all .count { margin-left: auto; font-size: 12px; font-weight: 500; color: var(--muted); }
input[type="checkbox"] { width: 20px; height: 20px; accent-color: var(--primary); cursor: pointer; flex: 0 0 auto; }
.cart-list { display: grid; gap: 12px; }
.cart-item {
  display: grid; grid-template-columns: auto 64px minmax(0, 1fr); gap: 12px; align-items: center;
  padding: 12px; background: var(--white); border: 1px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow);
}
.cart-item.checked { border-color: rgba(110, 40, 18, 0.6); }
.cart-thumb { width: 64px; height: 88px; border-radius: 6px; overflow: hidden; background: var(--panel-3); }
.cart-thumb img { width: 100%; height: 100%; object-fit: cover; }
.cart-title { display: block; font: 700 15px/1.3 var(--font-head); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cart-title:hover { color: var(--primary); }
.cart-tag { font-size: 12px; color: var(--muted); }
.cart-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 12px; margin-top: 8px; }
.cart-price { font-size: 15px; color: var(--primary); }
.qty { display: inline-flex; align-items: center; border: 1px solid var(--line); border-radius: 8px; background: var(--panel); overflow: hidden; }
.qty button { width: 30px; height: 30px; border: 0; background: transparent; font-size: 16px; font-weight: 700; color: var(--text); }
.qty button:hover { background: var(--line); }
.qty span { min-width: 28px; text-align: center; font-weight: 700; }
.link-danger { border: 0; background: transparent; padding: 4px; font-size: 12px; font-weight: 700; color: var(--error); }
.link-danger:hover { text-decoration: underline; }

.summary { padding: 18px; background: var(--white); border: 1px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow); }
.summary h2 { margin-bottom: 14px; font-size: 22px; font-weight: 600; }
.sum-rows { margin: 4px 0 14px; padding-top: 12px; border-top: 1px solid var(--line); color: var(--muted); }
.sum-row { display: flex; justify-content: space-between; gap: 12px; padding: 3px 0; }
.sum-row strong { color: var(--text); white-space: nowrap; }
.order-list strong { white-space: nowrap; }
.sum-total { margin-top: 8px; padding-top: 10px; border-top: 1px solid var(--line); font-size: 16px; font-weight: 700; color: var(--text); }
.sum-total strong { color: var(--primary); font-size: 18px; }
.hint { margin-top: 10px; font-size: 12px; color: var(--muted); text-align: center; }

/* ---------- 11) Modal & toast ---------- */
.modal {
  position: fixed; inset: 0; z-index: 90; display: none; align-items: center; justify-content: center;
  padding: 16px; background: rgba(57, 46, 42, 0.6); -webkit-backdrop-filter: blur(3px); backdrop-filter: blur(3px);
}
.modal.open { display: flex; }
.modal-box {
  width: 100%; max-width: 520px; max-height: 90vh; overflow-y: auto; background: var(--bg);
  border-radius: 16px; box-shadow: var(--shadow-lg); animation: pop 0.25s ease;
}
@keyframes pop { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
.modal-head { display: flex; align-items: center; justify-content: space-between; padding: 14px 18px; background: var(--panel); border-bottom: 1px solid var(--line); }
.modal-head h2 { font-size: 22px; font-weight: 600; }
.modal-x { width: 32px; height: 32px; border: 0; border-radius: 50%; background: var(--panel-3); font-size: 18px; line-height: 1; }
.modal-x:hover { background: var(--line); }
.modal-body { padding: 18px; }
.modal-foot { display: flex; flex-wrap: wrap; gap: 10px; padding: 14px 18px; background: var(--white); border-top: 1px solid var(--line); }
.modal-foot .btn { flex: 1 1 150px; }
.order-list { margin: 0 0 12px; padding: 0; list-style: none; }
.order-list li { display: flex; justify-content: space-between; gap: 12px; padding: 8px 0; border-bottom: 1px dashed var(--border); }
.order-list small { display: block; color: var(--muted); }
.recipient { margin: 12px 0 0; padding: 12px; background: var(--panel); border-radius: 10px; font-size: 13px; }
.recipient p { display: flex; gap: 10px; margin-bottom: 2px; }
.recipient b { flex: 0 0 96px; }
.success { text-align: center; padding: 12px 4px; }
.success .tick { width: 56px; height: 56px; margin: 0 auto 12px; border-radius: 50%; background: var(--green); color: #fff; display: grid; place-items: center; font-size: 28px; }
.success h3 { font-size: 24px; margin-bottom: 6px; }
.success p { color: var(--muted); }

#toast {
  position: fixed; left: 50%; bottom: 20px; z-index: 80; display: flex; align-items: center; gap: 14px;
  width: calc(100% - 32px); max-width: 440px; padding: 12px 16px; border-radius: 12px;
  background: #392e2a; color: #ffede7; box-shadow: var(--shadow-lg);
  transform: translate(-50%, 140%); opacity: 0; pointer-events: none; transition: transform 0.3s, opacity 0.3s;
}
#toast.show { transform: translate(-50%, 0); opacity: 1; pointer-events: auto; }
#toast .toast-text { flex: 1; min-width: 0; font-weight: 600; }
#toast a { flex: 0 0 auto; padding: 8px 12px; border-radius: 8px; background: var(--gold); color: var(--on-gold); font-weight: 700; font-size: 12px; white-space: nowrap; }

/* ---------- 12) Footer ---------- */
.footer { margin-top: 24px; background: var(--panel); border-top: 1px solid var(--line); }
.footer-inner { display: flex; flex-direction: column; gap: 6px; padding-top: 22px; padding-bottom: 22px; font-size: 12px; color: var(--muted); }
.footer-inner strong { font: 700 18px/1 var(--font-head); color: var(--primary); }
.footer-inner a { color: var(--primary); font-weight: 700; text-decoration: underline; }

/* ---------- 13) Responsif ---------- */
@media (max-width: 719px) {
  .nav-inner { min-height: 0; padding-top: 10px; }
  .nav-links { order: 3; width: 100%; justify-content: space-between; border-top: 1px solid var(--line); }
  .nav-links a { flex: 1; justify-content: center; height: 44px; padding: 0 4px; }
}

@media (min-width: 768px) {
  .container { padding-left: 32px; padding-right: 32px; }
  .grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; }
  .hero { padding: 56px 48px; }
  .hero h1 { font-size: 48px; line-height: 56px; }
  .section-head h2, .page-title { font-size: 32px; }
  .stats { gap: 24px; }
  .stat strong { font-size: 32px; }
  .cat-grid, .info-grid, .steps { grid-template-columns: repeat(3, 1fr); gap: 20px; }
  .store-info { grid-template-columns: repeat(4, 1fr); }
  .store-info div { border-bottom: 0; border-right: 1px solid var(--line); }
  .store-info div:last-child { border-right: 0; }
  .cta { flex-direction: row; align-items: center; justify-content: space-between; padding: 40px; }
  .cta h2 { font-size: 32px; }
  .cart-item { grid-template-columns: auto 72px minmax(0, 1fr); }
  .cart-thumb { width: 72px; height: 100px; }
  .footer-inner { flex-direction: row; align-items: center; justify-content: space-between; }
}

@media (min-width: 900px) {
  .detail { grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: 32px; }
  .cart-layout { grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); align-items: start; gap: 28px; }
  .summary { position: sticky; top: 88px; }
}

@media (min-width: 1000px) {
  .hero-covers { display: block; position: absolute; right: 56px; top: 50%; width: 300px; height: 280px; transform: translateY(-50%); z-index: 1; }
  .hero-covers img {
    position: absolute; width: 150px; height: auto; border-radius: 6px; border: 3px solid #fff;
    box-shadow: var(--shadow-lg); transition: transform 0.3s;
  }
  .hero-covers img:nth-child(1) { left: 0; top: 40px; transform: rotate(-9deg); }
  .hero-covers img:nth-child(2) { left: 75px; top: 0; transform: rotate(2deg); z-index: 2; }
  .hero-covers img:nth-child(3) { left: 150px; top: 50px; transform: rotate(10deg); }
  .hero-covers:hover img:nth-child(1) { transform: rotate(-13deg) translateX(-8px); }
  .hero-covers:hover img:nth-child(3) { transform: rotate(14deg) translateX(8px); }
}

@media (min-width: 1100px) {
  .grid.grid-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }
}

/* ---------- 14) Etalase animasi (beranda) ---------- */
.stage {
  position: relative; overflow: hidden; padding: 20px 16px 0;
  background: var(--panel); border: 1px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow);
}
.stage::before {
  content: ""; position: absolute; right: 8%; top: -70px; width: 260px; height: 260px; border-radius: 50%;
  background: rgba(255, 185, 88, 0.35); filter: blur(36px); pointer-events: none;
  animation: stageGlow 8s ease-in-out infinite alternate;
}
@keyframes stageGlow { to { transform: translate(-70px, 100px) scale(1.25); } }
.stage-fx { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }

.stage-grid { position: relative; z-index: 1; display: grid; grid-template-columns: minmax(0, 1fr); gap: 4px; align-items: center; }
.stage-3d { order: -1; position: relative; height: 290px; perspective: 1000px; touch-action: pan-y; cursor: grab; }
.stage-track {
  --bw: 130px; --bh: 192px; --gap: 86px;
  position: relative; width: 100%; height: 100%;
  transform-style: preserve-3d; will-change: transform;
  pointer-events: none;
}
.stage.drag .stage-3d { cursor: grabbing; }

.stage-book {
  position: absolute; left: 50%; top: 50%; display: block; pointer-events: auto; cursor: pointer;
  width: var(--bw); height: var(--bh); margin: calc(var(--bh) / -2) 0 0 calc(var(--bw) / -2);
  transform: translateX(calc(var(--off, 0) * var(--gap))) translateZ(calc(var(--abs, 0) * -110px))
             rotateY(calc(var(--off, 0) * -26deg)) scale(calc(1 - var(--abs, 0) * 0.05));
  transition: transform 0.7s cubic-bezier(0.22, 0.8, 0.26, 1), opacity 0.5s ease;
  -webkit-user-drag: none; user-select: none;
}
.stage.fast .stage-book { transition-duration: 0.28s, 0.25s; }
.stage-book .cover {
  position: relative; display: block; width: 100%; height: 100%; border-radius: 6px; overflow: hidden;
  background: var(--panel-3); box-shadow: 0 10px 22px rgba(44, 34, 30, 0.28); transition: box-shadow 0.4s;
}
.stage-book .cover::before {
  content: ""; position: absolute; inset: 0; z-index: 1; pointer-events: none;
  background: linear-gradient(90deg, rgba(0, 0, 0, 0.3), rgba(255, 255, 255, 0.14) 4%, rgba(255, 255, 255, 0) 11%);
}
.stage-book.on .cover { box-shadow: 0 24px 38px rgba(44, 34, 30, 0.4); animation: stageBob 3.4s ease-in-out infinite; }
@keyframes stageBob { 50% { transform: translateY(-9px); } }
.stage-book img { width: 100%; height: 100%; object-fit: cover; pointer-events: none; -webkit-user-drag: none; }
.stage-book .shine { display: none; }

.stage-info { padding: 4px 4px 0; text-align: center; }
.stage-cat { display: inline-block; margin-bottom: 6px; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--primary); }
.stage-title { font-size: 26px; font-weight: 600; letter-spacing: -0.01em; overflow-wrap: anywhere; }
.stage-author { margin-top: 4px; color: var(--muted); overflow-wrap: anywhere; }
.stage-price { margin-top: 10px; font: 600 28px/1 var(--font-head); color: var(--primary); }
.stage-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 16px; }
.stage-info.swap > * { animation: stageIn 0.55s cubic-bezier(0.22, 0.8, 0.26, 1) both; }
.stage-info.swap > :nth-child(2) { animation-delay: 0.05s; }
.stage-info.swap > :nth-child(3) { animation-delay: 0.1s; }
.stage-info.swap > :nth-child(4) { animation-delay: 0.15s; }
.stage-info.swap > :nth-child(5) { animation-delay: 0.2s; }
@keyframes stageIn { from { opacity: 0; transform: translateY(12px); } }

.stage-controls { position: relative; z-index: 1; display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 10px 14px; padding: 16px 0 18px; }
.stage-btn {
  width: 38px; height: 38px; padding: 0; display: grid; place-items: center;
  border: 1px solid var(--border); border-radius: 50%; background: var(--white); color: var(--primary);
  font-size: 22px; line-height: 1; transition: background 0.2s, transform 0.15s;
}
.stage-btn:hover { background: var(--panel-2); }
.stage-btn:active { transform: scale(0.92); }
.stage-btn svg { display: block; }
.stage-count { min-width: 56px; text-align: center; font-size: 12px; font-weight: 700; color: var(--muted); font-variant-numeric: tabular-nums; }
.stage-dots { display: flex; align-items: center; gap: 6px; }
.stage-dot { position: relative; width: 8px; height: 8px; padding: 0; border: 0; border-radius: 999px; background: var(--border); transition: width 0.3s, background 0.3s; }
.stage-dot::after { content: ""; position: absolute; inset: -8px -3px; }
.stage-dot.on { width: 24px; background: var(--primary); }
.stage-progress { position: absolute; z-index: 2; left: 0; right: 0; bottom: 0; height: 4px; background: rgba(110, 40, 18, 0.12); }
.stage-progress span { display: block; width: 100%; height: 100%; background: var(--primary); transform-origin: left center; transform: scaleX(0); }
.stage.paused .stage-progress span { opacity: 0.4; }

@media (min-width: 600px) {
  .stage-3d { height: 340px; }
  .stage-track { --bw: 164px; --bh: 242px; --gap: 118px; }
}
@media (min-width: 900px) {
  .stage { padding: 24px 40px 0; }
  .stage-grid { grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: 24px; }
  .stage-3d { order: 0; }
  .stage-info { text-align: left; }
  .stage-actions { justify-content: flex-start; }
  .stage-title { font-size: 34px; }
  .stage-track { --bw: 170px; --bh: 252px; --gap: 96px; }
}

/* ---------- 15) Latar bergerak (semua halaman) ---------- */
.bg-fx { position: fixed; inset: 0; width: 100%; height: 100%; z-index: -1; pointer-events: none; }
.bg-glow { position: fixed; z-index: -1; border-radius: 50%; pointer-events: none; will-change: transform; }
.bg-glow.g1 {
  width: 520px; height: 520px; left: -140px; top: 8vh;
  background: radial-gradient(circle, rgba(255, 185, 88, 0.3), rgba(255, 185, 88, 0) 68%);
  animation: bgGlowA 22s ease-in-out infinite alternate;
}
.bg-glow.g2 {
  width: 620px; height: 620px; right: -180px; bottom: -120px;
  background: radial-gradient(circle, rgba(140, 62, 38, 0.16), rgba(140, 62, 38, 0) 68%);
  animation: bgGlowB 28s ease-in-out infinite alternate;
}
@keyframes bgGlowA { to { transform: translate(38vw, 30vh) scale(1.2); } }
@keyframes bgGlowB { to { transform: translate(-30vw, -34vh) scale(1.15); } }

/* ---------- 16) Kartu produk interaktif ---------- */
.rv-wait { opacity: 0; }
.rv-go { animation: cardIn 0.6s cubic-bezier(0.22, 0.8, 0.26, 1) backwards; }
@keyframes cardIn { from { opacity: 0; transform: translateX(70px); } }
.card-img { position: relative; }
.card-img::after {
  content: ""; position: absolute; inset: 0; opacity: 0; pointer-events: none; transition: opacity 0.25s;
  background: radial-gradient(circle at var(--sx, 50%) var(--sy, 30%), rgba(255, 255, 255, 0.0001), rgba(255, 255, 255, 0) 50%);
}
.card.tilting .card-img::after { opacity: 1; }
.card.tilting { box-shadow: var(--shadow-lg); }
.fly-cover {
  position: fixed; z-index: 120; pointer-events: none; object-fit: cover; border-radius: 6px;
  box-shadow: var(--shadow-lg); will-change: transform, opacity;
}

@media (prefers-reduced-motion: reduce) {
  .bg-glow { animation: none; }
}

/* ---------- 17) Kartu jatuh ala Mario ---------- */
.card-ghost { position: fixed; z-index: 110; margin: 0; pointer-events: none; will-change: transform; }
.card-back { animation: cardBack 0.55s cubic-bezier(0.22, 0.8, 0.26, 1) backwards; }
@keyframes cardBack {
  0%   { opacity: 0; transform: translateY(-34px) scale(0.9); }
  60%  { opacity: 1; transform: translateY(6px) scale(1.03); }
}

/* ---------- 18) Transisi antar halaman: geser + blur ---------- */
@view-transition { navigation: auto; }
.navbar { view-transition-name: navbar; }
::view-transition-old(root) { animation: vtOut 0.45s cubic-bezier(0.65, 0, 0.35, 1) both; }
::view-transition-new(root) { animation: vtIn 0.45s cubic-bezier(0.65, 0, 0.35, 1) both; }
@keyframes vtOut { to { opacity: 0; transform: translateX(-14%); filter: blur(12px); } }
@keyframes vtIn { from { opacity: 0; transform: translateX(14%); filter: blur(12px); } }
@media (prefers-reduced-motion: reduce) {
  ::view-transition-old(root), ::view-transition-new(root) { animation: none; }
}

/* ---------- 19) "Buku Lainnya": pita rak buku yang lebih lembut & rapi ---------- */
main.has-band { padding-bottom: 0; }
main.has-band + .footer { margin-top: 0; }

.rak {
  position: relative;
  margin-top: 36px;
  padding: 28px 0 40px;
  background:
    linear-gradient(180deg, rgba(42, 24, 12, 0.78) 0%, rgba(42, 24, 12, 0.62) 55%, rgba(34, 18, 9, 0.76) 100%),
    #2a180c url("rak-buku.svg") center top / 1120px auto repeat-y;
  border-top: 4px solid var(--border);
  box-shadow: inset 0 10px 20px -12px rgba(0, 0, 0, 0.45);
}
.rak::before { display: none; }
.rak > .container { position: relative; z-index: 1; }
.rak .section-head {
  margin-bottom: 18px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(255, 221, 182, 0.24);
}
.rak .section-head h2 {
  color: #fff8f6;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.45);
}
.rak .link-more { color: var(--gold-soft); }
.rak .card {
  background: #fffaf7;
  border-color: rgba(255, 221, 182, 0.55);
  box-shadow: 0 8px 22px rgba(18, 9, 4, 0.35);
}
.rak .card-img {
  background: var(--panel);
  border-color: var(--line);
}
.rak .card-img img {
  max-height: 240px;
}
@media (min-width: 768px) {
  .rak { padding: 34px 0 46px; }
  .rak .grid { gap: 20px; }
}
@media (min-width: 768px) and (max-width: 1099px) {
  .rak .card:nth-child(n+4) { display: none; }
}

/* ---------- 20) Peta kuno di latar halaman keranjang (peta.svg) ---------- */
.peta {
  position: fixed; left: 0; top: 0; z-index: -1; pointer-events: none; transform-origin: 0 0;
  background: rgba(206, 176, 128, 0.32); opacity: 0; transition: opacity 0.8s ease;
}
.peta.ready { opacity: 0.85; }
.peta.anim { transition: opacity 0.8s ease, transform 1.4s cubic-bezier(0.65, 0, 0.25, 1); will-change: transform; }
.peta svg { display: block; width: 100%; height: 100%; }
.peta-fade {
  position: fixed; inset: 0; z-index: -1; pointer-events: none;
  background: linear-gradient(180deg, var(--bg) 0, rgba(255, 248, 246, 0.7) 12%, rgba(255, 248, 246, 0.12) 40%, rgba(255, 248, 246, 0));
}
.peta-kompas { position: fixed; left: 28px; bottom: 28px; z-index: -1; width: 88px; height: 88px; color: #6b4a2b; opacity: 0.5; pointer-events: none; }
.peta-kompas svg { display: block; width: 100%; height: 100%; overflow: visible; }
@media (max-width: 760px) { .peta-kompas { display: none; } }

.peta .peta-grid path { fill: none; stroke: rgba(120, 90, 55, 0.3); stroke-width: calc(0.8 * var(--u, 1)); }
.peta .peta-air { fill: none; stroke-linejoin: round; stroke: rgba(120, 90, 55, 0.2); }
.peta .peta-air.a1 { stroke-width: calc(5 * var(--u, 1)); }
.peta .peta-air.a2 { stroke-width: calc(12 * var(--u, 1)); stroke: rgba(120, 90, 55, 0.12); }
.peta .peta-air.a3 { stroke-width: calc(22 * var(--u, 1)); stroke: rgba(120, 90, 55, 0.07); }
.peta .peta-darat { fill: #f9f1e0; stroke: #7d5c38; stroke-width: calc(1.1 * var(--u, 1)); stroke-linejoin: round; }
.peta .peta-nama { fill: #6b4a2b; font-family: 'Newsreader', Georgia, serif; font-style: italic; opacity: 0.75; }
.peta .peta-nama.big { font-size: 58px; }
.peta .peta-nama.mid { font-size: 34px; }
.peta .peta-nama.sm { font-size: 17px; }
.peta .peta-nama.air { opacity: 0.55; }
.peta .peta-sorot { fill: rgba(110, 40, 18, 0.3); stroke: #6e2812; stroke-width: calc(2 * var(--u, 1)); stroke-linejoin: round; animation: petaMuncul 0.9s ease both; }
.peta .peta-rute { fill: none; stroke: #6e2812; stroke-width: calc(2.2 * var(--u, 1)); stroke-linecap: round; stroke-dasharray: 0.02 0.014; animation: petaMuncul 0.9s ease 0.5s both; }
.peta .peta-pin { stroke: #fff; stroke-width: calc(2 * var(--u, 1)); }
.peta .peta-pin.asal { fill: #845400; }
.peta .peta-pin.tujuan { fill: #6e2812; animation: petaMuncul 0.6s ease 0.9s both; }
.peta .peta-pin-teks { fill: #3b2216; font-family: 'Plus Jakarta Sans', system-ui, sans-serif; font-weight: 700; paint-order: stroke; stroke: rgba(255, 248, 246, 0.9); stroke-width: calc(3 * var(--u, 1)); }
@keyframes petaMuncul { from { opacity: 0; } }
/* ---------- Vintage Paper Texture ---------- */
body::after {
  content: "";
  position: fixed;
  inset: 0;
  z-index: 9999;
  pointer-events: none;

  opacity: 0.13;
  mix-blend-mode: multiply;

  background-image:
    radial-gradient(
      ellipse at 15% 20%,
      rgba(126, 83, 53, 0.16),
      transparent 35%
    ),
    radial-gradient(
      ellipse at 85% 75%,
      rgba(126, 83, 53, 0.13),
      transparent 40%
    ),
    url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.7' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.8'/%3E%3C/svg%3E");

  background-size:
    100% 100%,
    100% 100%,
    180px 180px;
}