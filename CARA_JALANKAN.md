# Vector Valley: Kelinci Maling Wortel (v8 - logika di Rust, battle hanya melawan penjaga)

## Pembaruan di v8
1. **Logika game pindah ke Rust (WASM).** Di `game_wasm/src/`:
   - `engine.rs`: dot, norma, normalisasi, proyeksi, meluncur di dinding (`v − proj_n(v)`), kerucut pandang petani (jarak dan cos θ), arus parit (`v + w`), arah kejar petani (`normalize(pemain − petani)`).
   - `puzzles.rs`: pembangkit soal T01–T13, Kristal A/B, Terminal Persamaan, dan fase battle Kapten Rubah dan Guardian Eigen, **beserta kunci jawabannya**. Soal memakai `matrix_lab` (determinan, rank, invers, silang) dan `tower` (transformasi linear, nilai eigen). Kunci jawaban tidak lagi ada di JavaScript; browser hanya menerima teks soal lalu memanggil `check_puzzle`.
   - `lib.rs`: fungsi yang dipanggil browser (`make_puzzle`, `check_puzzle`, `vec_*`, `farmer_in_cone`, `river_step`, `chase_dir`).
   JavaScript tinggal menggambar (canvas), mengurus tombol/dialog, dan memanggil Rust lewat `window.VV`.
2. **Battle hanya melawan penjaga.** Tombol "Tantang battle!" di Pip, Mbok Sapi, Kucing Jingga, Kambing Gembul, Domba Wolly, dan Penjaga Parit dihapus. Battle giliran dipakai untuk **Kapten Rubah** (Gerbang Menara) dan **Guardian Eigen / Pak Tani Orthon** (Puncak Menara).

## Build Rust sekali sebelum main (wajib)
Syarat: Rust, target wasm32 (`rustup target add wasm32-unknown-unknown`), dan `wasm-pack`.
```powershell
cd VectorValley_Final_v8
.\build_wasm.ps1        # Linux/Mac: ./build_wasm.sh
```
Skrip ini membuat `public/pkg/` (di-ignore git). Setelah itu buka `public/index.html` atau jalankan `cd server; cargo run`.
Tes logika Rust: `cd game_wasm; cargo test` (44 tes).

# Catatan v7 (sebelumnya)

## Pembaruan di v7
1. **Kelly melompat.** Gerak tidak lagi meluncur halus. Tiap lompatan memindahkan Kelly satu langkah (28 px) dengan busur, bayangan yang mengecil, dan squash saat mendarat. Tahan WASD atau panah untuk lompat berurutan. Tahan **Shift** untuk lompatan kecil (16 px) agar lebih sulit terdengar petani. Arah hadap mengikuti sudut pandang: ke kiri/kanan tampak samping, ke atas (utara) tampak punggung dengan ekor kapas, ke bawah (selatan) tampak depan dengan wajah. Sprite depan dan belakang digambar lewat kode (`RB` di `index.html`) karena `bunny-Sheet.png` hanya berisi tampilan samping. Saat lompat ke atas kelinci mengecil sedikit di puncak lompatan, ke bawah membesar, supaya terasa maju ke depan. Panel vektor tetap menampilkan p, v, dan norma v, sedangkan arus parit dan tabrakan dinding (proyeksi) tetap bekerja.
2. **Transisi berbeda untuk tiap lokasi.** Kebun 1-3: sinar matahari. Parit: riak air. Gudang: pintu kayu. Gerbang Menara: gerbang besi. Menara L1: naik ke atas. Menara L2: pecahan cermin. Puncak: kilat. Judul dan keterangan lokasi tampil di tengah transisi, termasuk saat kembali lewat tangga (tile B).
3. **`server/game.db` dikeluarkan dari ZIP.** Berkas itu berisi akun uji kelompok. Server membuatnya lagi saat dijalankan (`.gitignore` sudah mengecualikannya). `docs/STORYLINE_2.md` kini ikut disertakan, sesuai yang dijanjikan README v6.
4. **Layar TAMAT.** Setelah Guardian Eigen kalah dan dialog ending selesai, tampil transisi emas lalu layar TAMAT (Akhir Baik atau Akhir Biasa) berisi ringkasan salah total, ketahuan, halaman catatan, dan koin. Tombol: Main lagi dari awal, Buku catatan, Kembali ke puncak. Layar ini muncul lagi saat halaman dimuat ulang.
5. **Yang tidak berubah:** semua soal, pertarungan, buku catatan, dua akhir cerita, `server/`, `game_wasm/`, dan `migrations/`.

Catatan: `index.html` menyimpan progres di `localStorage` browser. Login Argon2 dan SQLite dipakai oleh halaman `starter_legacy.html` (lihat README_LOGIN.md).

## Pembaruan di v6

## Pembaruan di v6
1. **Storyline v2 lengkap (9 tahap)** langsung dipasang ke `public/index.html`:
   - Tahap 1–3: Kebun Wortel 1–3 (stealth kerucut pandang *dot product* dari Pak Tani Orthon).
   - Tahap 4: Parit (puzzle Kristal A & B: kombinasi linear & bebas linear untuk membangun jembatan).
   - Tahap 5: Gudang Bawah Tanah (5 terminal: invers, SPL, perkalian silang, rank/nulitas, Cramer).
   - Tahap 6: Gerbang Menara (**Pertarungan 1: Kapten Rubah Gradien** — sistem giliran, 3 hati, 3 fase).
   - Tahap 7: Menara L1: Altar (subruang & Gram-Schmidt).
   - Tahap 8: Menara L2: Cermin (transformasi linear & Bayangan Kelly).
   - Tahap 9: Puncak Menara (**Pertarungan 2: Pak Tani Orthon dalam Guardian Eigen** — nilai & vektor eigen).
2. **Buku Catatan Sang Arsitek**: Setiap panel selesai membuka ringkasan konsep (Pondasi sampai Jati Diri).
3. **2 Akhir Cerita**: Akhir Baik (salah <= 15) dan Akhir Biasa.
4. **Dokumen Storyline**: `docs/STORYLINE_2.md` ikut disertakan.

## Cara Menjalankan
1. Ekstrak **`VectorValley_Final_v8.zip`**.
2. Jalankan langsung di browser: klik dua kali `VectorValley_Final_v8\public\index.html`.
   Atau lewat server Rust (PowerShell):
   ```powershell
   cd VectorValley_Final_v8\server
   cargo run
   ```

## Pembaruan tampilan (UI)
- Latar, bingkai area game, panel samping, panel soal, tombol, dan ikon status memakai aset **Garden Cozy Kit** (folder `public/ui/`). Kredit ada di `public/ui/CREDITS.txt` dan di kaki halaman.
- Area game otomatis menyesuaikan tinggi layar, jadi seluruh game terlihat tanpa scroll.
- Status di atas game: tahap, wortel, ketahuan, salah, dan koin. Nomor tahap yang sedang dimainkan menyala dan bergoyang.
- Kupu-kupu di latar mati otomatis jika sistem memakai pengaturan "kurangi animasi".
- Font judul Gluten dimuat dari Google Fonts (perlu internet). Tanpa internet font berganti otomatis, game tetap jalan.

## Pembaruan dunia luas (v7.1)
Sembilan tahap kini menjadi **satu dunia luas** (84 × 54 ubin) yang dijelajahi bebas dengan kamera mengikuti Kelly. Tetap tidak perlu Rust: buka `public/index.html`, atau jalankan `python -m http.server` dari folder `public`.

**Kontrol:** WASD atau panah = lompat (Shift = lompatan kecil), E = bicara atau buka panel soal, **Spasi atau J = serang**, **M = peta besar**, Esc = tutup.

**Yang baru:**
- Peta dunia dengan sembilan area (tiga kebun, parit, gudang, gerbang menara, menara L1, L2, puncak) yang dihubungkan gerbang. Gerbang terbuka saat misi areanya selesai.
- Hati (3), koin, dan wortel di HUD. Ketahuan petani = kehilangan satu hati dan kembali ke awal area. Hati habis = pulih di awal area.
- Serang semak, pohon, kotak, dan peti untuk mendapat koin atau hati. Peti dan kotak sekarang berfungsi.
- Minimap dengan kabut penjelajahan, daftar misi aktif, panah penunjuk tujuan, dan peta besar (M).
- Jam dan hari. Siang, senja, malam, dengan kunang-kunang. Cuaca (Cerah, Berawan, Hujan) berganti lewat rantai Markov (Sprint 3); peluang dan distribusi stasioner tampil di panel samping.
- Efek kedalaman: bayangan objek, pohon bergoyang dan menjadi transparan saat Kelly di belakangnya, awan, kabut, dan vinyet.
- Soal aljabar linear ditempel ke objek dunia (kristal, terminal, panel cermin, dua bos). Isi soal dan ceritanya tidak diubah.

**Progres** disimpan di `localStorage` dengan kunci `vv3` (posisi, hati, koin, soal selesai, area terlihat, kabut peta). Progres lama (`vv2`) tidak dipindahkan.

**Catatan:** versi ini murni JavaScript di browser. `game_wasm` dan `server` tidak diubah dan belum dibangun ulang.
