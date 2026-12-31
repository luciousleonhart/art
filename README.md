# For Fourtyia Arteuary 🐸💌

Website pengakuan perasaan (*confession*) bertema **kartun katak (frog) hijau** yang penuh animasi, mobile-first (cocok dibuka lewat scan QR code di HP), lengkap dengan **Frog Photobox Studio** untuk membuat **fotostrip 9:16 portrait (`1080 × 1920` PNG)** yang bisa di-custom, dan siap di-host gratis di **GitHub Pages**.

## Fitur Utama
- **Amplop Katak Bersegel Interaktif**: Karakter katak berkedip & melompat, awan bergerak, gelembung & daun melayang, serta riak air saat diketuk.
- **Surat Bertahap**: Geser slider, tahan tombol hati, dan ketuk akhir untuk memunculkan pertanyaan *"Will you be my girlfriend?"* dengan 2 tombol (`Yes` & `Sure`) yang mengunci tanggal jadian resmi + *live counter*.
- **Frog Photobox Studio (9:16 Portrait)**:
  - Pilihan layout: **`3 Strip`**, **`4 Strip`**, dan **`2×2 Grid`**.
  - Tiap kotak foto bisa diisi lewat **kamera langsung** (dengan mode **`Auto-Shoot`**, timer 3 detik, flip kamera, & overlay `Frog Ears / Blush Hearts / Lily Glow`), atau **pilih dari galeri**, plus tukar posisi foto (`Swap`) dan hapus.
  - Kustomisasi penuh: **5 tema frame** (`Matcha`, `Lily Pond`, `Picnic`, `Butter`, `Berry Frog`), **5 filter foto**, **4 paket stiker**, **teks judul & caption bebas**, serta toggle tanggal & *first date wish*.
  - Download hasil PNG presisi **`1080 × 1920` px (rasio 9:16)**.

## Cara Edit Sebelum Upload

Cukup buka dan edit file **`config.js`**:
1. **`senderName`**: Saat ini berisi `"Dear Putra"` (ubah jika perlu).
2. **`whatsappNumber`** *(opsional)*: Isi nomor WhatsApp format internasional tanpa `+` atau `0` di depan (contoh: `"6281234567890"`) supaya muncul tombol **"Send my answer on WhatsApp ♥"** di layar akhir.
3. **`dateIdeas`**, **`psNote`**, & **`photoboxDefaults`**: Bebas disesuaikan.

## Cara Upload ke GitHub & Aktifkan GitHub Pages

1. Buat repository baru di GitHub (misalnya bernama `for-fourtyia` dan set **Public** agar GitHub Pages gratis aktif).
2. Upload semua file dari folder ini (`index.html`, `styles.css`, `script.js`, `config.js`) ke root repository tersebut. *(File `qr-generator.html` dan `README.md` boleh ikut atau disimpan lokal saja di PC.)*
3. Masuk ke tab **Settings** → **Pages** di repository GitHub kamu.
4. Pada bagian **Build and deployment** → **Source**, pilih **Deploy from a branch**.
5. Pilih branch **`main`** dan folder **`/ (root)`**, lalu klik **Save**.
6. Tunggu 1–2 menit, GitHub akan memberikan link seperti:
   `https://usernamekamu.github.io/for-fourtyia/`

## Cara Buat QR Code

1. Buka file **`qr-generator.html`** langsung di browser (klik 2x dari File Explorer).
2. Tempel link GitHub Pages kamu ke kolom URL.
3. Pilih gaya kartu QR (`Kartu Estetik` atau `QR Polos`), lalu klik **Download QR Card (PNG)**.

## Catatan Penting Saat Testing

Saat kamu mencoba menekan tombol **Yes** atau **Sure**, browser di HP/PC kamu akan menyimpan tanggal percobaan tersebut di `localStorage` supaya counter hubungan tetap berjalan saat halaman di-refresh.

- Untuk mengulang dari amplop tertutup setelah testing, klik **"Reset preview"** di bagian paling bawah layar akhir, atau buka URL dengan tambahan `?reset=1` (contoh: `https://usernamekamu.github.io/for-fourtyia/?reset=1`).
- Di HP Fourtyia nanti (yang belum pernah membuka halaman ini), amplop akan mulai dari awal dan tanggal jadiannya otomatis terkunci sesuai waktu nyata saat dia menekan **Yes** atau **Sure**!
