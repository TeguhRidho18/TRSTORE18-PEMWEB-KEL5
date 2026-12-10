# TRSTORE18 - GitHub Pages

Paket ini disiapkan untuk menampilkan website statis TRSTORE18 di GitHub Pages.

## Cara publish
1. Buat repository GitHub bernama `trstore18` dan pilih **Public**.
2. Upload seluruh isi folder ini ke **root** repository (pastikan `index.html` berada sejajar dengan folder `assets`, `admin`, `auth`, `customer`, dan `uploads`).
3. Buka **Settings > Pages**.
4. Pada **Build and deployment**, pilih **Deploy from a branch**.
5. Pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
6. Tunggu proses deployment selesai. Alamat situs: `https://USERNAME.github.io/trstore18/`.

## Batasan versi GitHub Pages
GitHub Pages hanya meng-host file statis (HTML, CSS, JavaScript, gambar). Paket ini memakai `localStorage` dan `IndexedDB` di browser sebagai penyimpanan demo lokal. Data tidak dibagikan antarperangkat/pengunjung dan dapat hilang jika data browser dibersihkan.

Jangan gunakan login demo, dashboard admin, checkout, atau unggah bukti pembayaran untuk transaksi sungguhan. Tidak ada backend/database/server-side authentication pada GitHub Pages. Jangan memasukkan data pribadi atau data pembayaran pelanggan.
