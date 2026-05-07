# Dashboard SMG Davy Primatehnik

Proyek ini telah dimodernisasi untuk pengembangan lokal menggunakan **Vite**.

## Struktur Proyek
- `index.html`: Struktur utama dashboard.
- `src/style.css`: Semua styling (CSS).
- `src/main.js`: Logika aplikasi dan data (JavaScript).
- `package.json`: Konfigurasi project dan library.

## Cara Menjalankan di Localhost

1. **Instalasi Dependency**
   Buka terminal/CMD di folder project ini, lalu jalankan:
   ```bash
   npm install
   ```

2. **Menjalankan Server Lokal**
   Setelah instalasi selesai, jalankan:
   ```bash
   npm run dev
   ```

3. **Buka di Browser**
   Server akan berjalan di: `http://localhost:5173`
   (Atau cek alamat yang muncul di terminal).

## Keunggulan Setup Ini
- **Hot Module Replacement (HMR)**: Setiap kali Anda mengedit file CSS atau JS, perubahan akan langsung muncul di browser tanpa perlu refresh manual.
- **Pemisahan Kode**: Kode lebih mudah dibaca dan dikelola karena tidak menumpuk di satu file besar.
- **Siap Produksi**: Jika ingin menghosting aplikasi ini, Anda bisa menjalankan `npm run build`.
