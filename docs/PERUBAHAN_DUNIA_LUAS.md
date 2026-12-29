# Catatan perubahan: dunia luas (v7.1)

| Berkas | Bagian | Alasan |
|---|---|---|
| `public/index.html` | Kanvas 640×384 menjadi 800×480; tombol Serang di `#pad`; teks Cara main; skrip dipisah ke `atlas.js` dan `game.js` | Ruang pandang lebih luas, kontrol serang di layar sentuh, berkas lebih mudah dibaca |
| `public/atlas.js` (baru) | Atlas sprite base64 dan tabel bingkai `C` | Dipindah dari `index.html` tanpa diubah |
| `public/game.js` (baru) | Seluruh logika game | Gabungan kode v7 yang dipertahankan dan bagian baru di bawah |
| `game.js` | `ZN`, `MW`, `GT` | Sembilan zona digabung ke satu peta 84×54 ubin, dibangkitkan dengan seed tetap, lengkap dengan gerbang dan jalur |
| `game.js` | `FM`, `sees()`, `caught()` | Banyak petani. Kerucut pandang (hasil kali titik), jarak, dan garis pandang tetap; malam dan hujan memperpendek jarak lihat |
| `game.js` | `tryAttack()`, `doHit()` | Serangan ke semak, pohon, kotak, dan peti; menjatuhkan koin atau hati |
| `game.js` | `step()` | Gerak lompat per ubin dipertahankan; ditambah waktu, cuaca Markov, pickup, gerbang, kabut peta |
| `game.js` | `draw()`, `lighting()`, `hudDraw()` | Kamera, urutan kedalaman, bayangan, siang-malam, hujan, kunang-kunang, HUD, minimap, misi |
| `game.js` | `puz()`, `fight()`, `P`, `Q1`, `Q2`, `IN`, `OUT`, `PG` | Tidak diubah (soal dan cerita v6) |
| `game.js` | `trans()` | Parameter `fast` untuk transisi pendek saat area baru dimasuki pertama kali |

Topik aljabar linear yang dipakai tetap sama dengan v7 (T01, T02, T03, T04/T05, T07, T09, T10, T11, T12, T13, T14 lewat rantai Markov untuk cuaca).

Pengujian di Chromium (skrip, tanpa Rust): peta terhubung dari awal ke semua gerbang, stasiun, NPC, dan wortel; seluruh soal menolak jawaban salah lalu menerima yang benar; dua bos dikalahkan sampai layar TAMAT; petani menangkap dan memulihkan Kelly; serangan menjatuhkan koin; simpan dan muat ulang mengembalikan posisi dan koin; tidak ada galat JS.
Belum diuji: `cargo`, `wasm-pack`, dan server Rust; tampilan di perangkat sentuh; rasa mainnya oleh pemain sungguhan.

## Tambahan: layar battle (v7.2)
| Berkas | Bagian | Alasan |
|---|---|---|
| `public/battle.js` (baru) | `battle()`, `fight()`, `sparring()`, `NB` | Layar battle bergaya RPG giliran. Panel musuh kiri atas, Kelly kiri bawah, menu SERANG / TAS / CATATAN / KABUR. Sprite dan gaya orisinal |
| `public/game.js` | `fight()` dihapus; `chat()` | `fight()` pindah ke `battle.js`. Tombol "Tantang battle!" muncul pada NPC yang punya lawan latihan |
| `public/index.html` | tag `<script>` | Memuat `battle.js` setelah `game.js` |

Aturan: SERANG membuka soal. Jawaban benar mengurangi HP musuh satu fase. Jawaban salah mengurangi HP Kelly satu poin (HP battle 3, terpisah dari hati dunia). TAS: Jus Wortel 6 koin memulihkan 1 HP. CATATAN menampilkan langkah manual soal. KABUR hanya untuk latihan, tidak untuk bos. Latihan dengan NPC memberi koin sekali (menang pertama). Soal dan cerita bos tidak diubah.

## Tambahan: UI battle baru dan suara (v7.3)
| Berkas | Bagian | Alasan |
|---|---|---|
| `public/sfx.js` (baru) | `SFX` | Efek suara dan musik latar dibuat lewat Web Audio API, tanpa berkas audio dan tanpa lisensi pihak ketiga. Tombol "Suara" di header, pilihan disimpan di `localStorage` (`vvmute`) |
| `public/battle.js` | seluruh tampilan | Latar berlapis (langit, bukit, awan, partikel), tema siang/senja/badai, banner VS, panel bergradasi dengan ikon hati dan penanda fase, efek tebasan, bintang percikan, angka melayang, getar layar, layar MENANG (confetti, hitung koin) dan KELLY MUNDUR |
| `public/game.js` | hook `SFX` | Suara lompat, wortel, koin, hati, serang, kena hukum, gerbang terbuka, buka obrolan |
| `public/index.html` | tag `<script>` | Memuat `sfx.js` |

Musik: dunia (lembut), latihan (cepat), Kapten Rubah, Guardian Eigen (tiap lagu berbeda), fanfare menang. Audio baru menyala setelah pemain menekan tombol atau tombol keyboard pertama (aturan browser).
