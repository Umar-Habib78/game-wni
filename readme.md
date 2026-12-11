# WNI: Far From Sejahtera

Game 2D *endless runner* satir bertema bertahan hidup dan realita sosial di Indonesia, dibangun menggunakan HTML5 Canvas dan Vanilla JavaScript (ES Modules).

## Fitur Utama
- **7 Karakter Avatar & Kasta Awal (Desil 1–10):** Setiap avatar memiliki HP, Mental Health, aturan pekerjaan, dan mekanik unik (Pejuang Receh, Mahasiswa Rantau, Pengangguran Santuy, Mahasiswa Abadi, Petugas Damkar, Aparat Kepolisian, dan Ketua Partai Politik).
- **4 Zona Lokasi Dinamis (Parallax):** Jalan Berlubang & Banjir Musiman, Kemacetan Kawasan Perkantoran, Kebakaran Hutan & Kabut Asap Pekat, serta Jalan Tol Trans-Jawa/Sumatera.
- **Sistem Parry & Pengejaran:** Tangkis serangan verbal dan semprotan Water Cannon dengan timing tepat. Melompati Dirjen Pajak atau Kang Parkir akan memicu pengejaran, dan mencapai **Bintang 5 (Wanted Level)** akan memicu pengejaran Polisi.
- **Ekonomi Dinamis, 12 Musibah & 11 Takdir:** Progres kalender bulanan dengan sistem gajian, KIP-K, tagihan UKT/Pinjol, hingga efek permanen dari musibah dan berkah takdir.
- **3 Secret Ending:** Eksodus Oligarki, Back to Nature, dan Jalur LPDP (*Brain Drain*).
- **Audio Procedural:** BGM dan efek suara (SFX) otomatis menggunakan Web Audio API tanpa ketergantungan file eksternal.

## Kontrol Permainan
| Aksi | Keyboard | Gamepad |
| :--- | :--- | :--- |
| Lompat / Double Jump | `W` / `Space` / `↑` | Tombol `A` / D-Pad Up |
| Menunduk / Guling Cepat | `S` / `↓` | Tombol `B` / D-Pad Down |
| Parry (Tangkis Verbal & Air) | `F` / `Shift Kiri` | Tombol `X` |
| Menyerah (Pasrah) | `P` | - |
| Main Lagi / Kembali ke Menu | `R` / `M` (saat Game Over) | `A` (Main Lagi) |

## Teknologi yang Digunakan
- HTML5 Canvas & CSS3
- Vanilla JavaScript (ES Modules)
- Web Audio API & Gamepad API
- Vite (Development Server)

## Cara Menjalankan Secara Lokal
1. Clone repository atau ekstrak file ZIP project.
2. Pastikan Node.js sudah terinstall, lalu buka terminal di folder project.
3. Install dependency:
   ```bash
   npm install
Jalankan development server:

Bash
npm run dev
Buka link http://localhost:5173 yang muncul di terminal.

(Alternatif: project ini juga dapat langsung dijalankan menggunakan ekstensi Live Server di VS Code tanpa perlu proses build.)

Demo Online
Link: (isi dengan link Vercel setelah deploy)