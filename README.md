# Romeo Foodbake Website

Website statis responsif dengan katalog produk, formulir cake custom yang menyiapkan pesan WhatsApp, dan halaman admin berbasis Supabase.

## File
- `index.html`, `styles.css`, `app.js`: website publik.
- `admin.html`, `admin.js`: halaman admin login dan pengelolaan katalog.
- `supabase-schema.sql`: skema database + Row Level Security.
- `netlify.toml`: konfigurasi publish Netlify.

## Preview lokal
Buka `index.html` di browser. Katalog contoh ditampilkan sebagai placeholder sampai produk asli dimasukkan. Foto katalog bawaan adalah foto ilustrasi, bukan foto produk Romeo Foodbake.

## Konfigurasi admin (wajib sebelum digunakan)
1. Buat project di Supabase.
2. Buka SQL Editor, jalankan seluruh isi `supabase-schema.sql`.
3. Di Authentication > Users, buat user admin secara manual. Nonaktifkan sign-up publik jika tersedia.
4. Salin UUID user admin, lalu jalankan SQL `insert into public.admins(user_id) values ('UUID-ADMIN');`.
5. Buka Project Settings > API. Salin Project URL dan anon/public key.
6. Masukkan URL dan anon/public key ke variabel `SUPABASE_URL` dan `SUPABASE_ANON_KEY` di `admin.js`, serta `supabaseUrl` dan `supabaseAnonKey` di `app.js`.
7. Jangan pernah memasukkan `service_role` key ke file website atau membagikannya. Akses admin dibatasi lewat tabel `admins` dan RLS.
8. Masuk melalui `admin.html`. Tambah produk dengan foto menggunakan URL gambar publik. Upload storage belum diaktifkan pada versi awal ini.

## Status kesiapan
Paket ini adalah fondasi website yang dapat dipreview dan di-deploy sebagai situs statis. **Belum siap menerima pengelolaan admin secara langsung sebelum Supabase dikonfigurasi.** Katalog admin saat ini mendukung login dan CRUD produk; upload gambar, pengelolaan pesanan tersimpan, testimoni, galeri, dan pengaturan sosial belum diimplementasikan. Form pemesanan saat ini menyiapkan pesan untuk WhatsApp; tidak menyimpan order ke database dan tidak mengonfirmasi pesanan.

Sebelum promosi publik:
- Ganti seluruh foto ilustrasi dengan foto produk Romeo Foodbake atau tandai jelas sebagai contoh.
- Tambahkan URL sosial resmi jika sudah dipastikan.
- Jalankan SQL dan konfigurasi Supabase seperti langkah di atas.
- Uji login admin, tambah/edit/hapus produk, tampilan ponsel, dan alur WhatsApp.
- Periksa kembali teks, harga, kategori, dan tanggal pesanan.

## Deploy ke Netlify
1. Unggah folder ini ke repository GitHub.
2. Di Netlify pilih Add new site > Import an existing project, hubungkan repository GitHub yang berisi folder website ini.
3. Build command kosong; publish directory `romeo-foodbake-site` jika folder ini berada di root repository, atau `.` jika isi folder website berada langsung di root repository.
4. Deploy. Setelah website aktif, atur custom domain dari Site configuration > Domain management jika sudah memiliki domain.

## Catatan penting
- Link WhatsApp yang dipakai: `https://wa.link/2c9u1z`.
- Form cake menyusun rincian pesan lalu membuka WhatsApp. Membuka WhatsApp tidak berarti pesanan otomatis terkonfirmasi.
- Harga awal tidak dibuat-buat; tampil sebagai “Hubungi untuk harga”.
- Testimoni tidak diisi dengan ulasan fiktif.
- Katalog awal memakai foto ilustrasi dari Unsplash. Ganti dengan foto produk asli sebelum promosi publik.
- Halaman admin versi awal mendukung login dan CRUD katalog produk. Manajemen pesanan tersimpan, galeri, testimoni, dan pengaturan kontak lanjutan perlu disambungkan pada tahap berikutnya.
