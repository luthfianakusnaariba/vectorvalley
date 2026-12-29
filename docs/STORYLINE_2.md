# Storyline v2: Vector Valley, Wortel Emas dan Sang Arsitek

Status: sudah diterapkan ke public/index.html (v7), dengan Kelly yang melompat.

## 1. Dunia
Vector Valley adalah lembah yang dibangun dari aljabar linear. Jembatan, pintu, cermin, dan sihir semuanya patuh pada aturan ruang. Jantung lembah adalah Wortel Emas, sumber Medan Vektor yang menjaga lembah tetap stabil. Sang Arsitek (Dr. Eigen) menciptakan lembah ini dan mengajarkannya kepada murid-muridnya.

## 2. Tokoh
| Tokoh | Peran | Catatan |
|---|---|---|
| Kelly | Protagonis, kelinci kecil | Ingatan samar, bisa "membaca" arah dan angka |
| Pip | Burung pemandu | Menjelaskan konsep dengan analogi saat tutorial |
| Pak Tani Orthon | Antagonis utama | Murid Sang Arsitek. Ingin membekukan lembah agar tidak pernah berubah |
| Kapten Rubah Gradien | Mini-boss | Pemangsa alami kelinci, penjaga gerbang menara, pasukan Orthon |
| Bayangan Kelly | Rintangan puzzle di lantai Cermin | Tiruan Kelly buatan Orthon |
| Guardian Eigen | Baju tempur Orthon di puncak | Perisainya hanya goyah di arah vektor eigen |
| Sang Arsitek | Tokoh hilang | Disegel Orthon, muncul di akhir |

## 3. Motif antagonis
Orthon takut pada perubahan. Menurutnya lembah hanya aman kalau tidak ada yang berubah, jadi ia mencuri wortel, memecah Wortel Emas, dan menyegel Sang Arsitek. Ia salah paham pada konsep yang justru ia pelajari: vektor eigen adalah arah yang tidak berubah meski ruangnya berubah. Identitas bisa tetap utuh walau dunia bergerak. Inilah pesan tema cerita.

## 4. Struktur tahap
| Tahap | Lokasi | Jenis | Konsep utama |
|---|---|---|---|
| 1-3 | Kebun Wortel 1-3 | Aksi, kabur dari petani | Vektor: gerak, medan pandang, arus, proyeksi dinding |
| 4 | Parit | Puzzle | Kombinasi linear, basis, bebas linear |
| 5 | Gudang bawah tanah | Puzzle 5 terminal | Invers, determinan, SPL, perkalian silang, rank, Cramer |
| 6 | Gerbang Menara | **Pertarungan 1: Kapten Rubah** | Dot product, proyeksi, bebas linear |
| 7 | Menara L1, Altar | Puzzle | Subruang, Gram-Schmidt |
| 8 | Menara L2, Cermin | Puzzle + Bayangan Kelly | Transformasi linear |
| 9 | Puncak | **Pertarungan 2: Orthon dalam Guardian Eigen** | Nilai dan vektor eigen |

## 5. Alur per babak

### Babak 1: Wortel yang Hilang (tahap 1-3)
Kelly bangun dan seluruh wortelnya lenyap. Pak Tani Orthon mengejarnya sambil mengangkat garpu. Pip menampakkan diri dan mengajari Kelly cara menghindari arah pandang petani.

- Pip: "Lihat kerucut pandangnya! Kalau arahmu searah dengannya, kamu terlihat. Itu hasil kali titik!"
- Orthon: "Pencuri kecil! Wortel-wortel itu harus tetap di tempatnya. Tidak ada yang boleh berubah di lembah ini!"
- Akhir tahap 3: Kelly menemukan serpihan Wortel Emas dan catatan bertuliskan "Cari Arsitek di seberang parit."

### Babak 2: Jembatan Basis (tahap 4)
Penjaga Parit hanya mengizinkan orang yang paham ruang. Kelly membangun jembatan dari dua kristal bebas linear.
- Penjaga: "Dua kristal searah itu bohong. Mereka tampak dua, tapi hanya satu arah."
- Pelajaran: kristal dependen tidak bisa menjadi basis.

### Babak 3: Arsip yang Disegel (tahap 5)
Kelly menyusup ke gudang tempat catatan Sang Arsitek disimpan. Lima gerbang terbuka berurutan oleh lima terminal. Setiap panel yang selesai membuka satu halaman catatan Arsitek (lihat bagian 8).
- Pengungkapan: catatan terakhir menyebut Wortel Emas retak karena "dimensi lembah diperkecil", dan nama pelakunya: Orthon.

### Babak 4: Gerbang Menara (tahap 6), Pertarungan 1
Menara menjulang di depan Kelly. Kapten Rubah Gradien menghadang.
- Rubah: "Kelinci kecil. Pemangsa dan mangsa, itu hukum alam. Orthon menyuruhku menjaga gerbang ini."
- Kelly: "Hukum alam? Aku punya hukum yang lebih kuat. Aljabar linear!"
- Detail pertarungan di bagian 6.
- Setelah kalah, Rubah menyerahkan kunci gerbang dan berkata: "Orthon bukan penjaga lembah. Dia takut pada hal yang berubah."

### Babak 5: Tiga Cermin Kebenaran (tahap 7-8)
Lantai 1 (Altar): Kelly mengubah tiga kristal menjadi basis ortonormal dan memeriksa zona subruang.
Lantai 2 (Cermin): laser dibelokkan lewat matriks transformasi. Bayangan Kelly muncul dari pantulan dan menyesatkan jalan. Kelly harus menghitung arah pantulan yang benar, bukan yang palsu.
- Bayangan Kelly: "Aku kamu. Kenapa menuju puncak? Tinggal saja di sini, di tempat yang aman."

### Babak 6: Guardian Eigen (tahap 9), Pertarungan 2
Orthon menunggu di puncak, menunggangi Guardian Eigen, baju tempur yang dibuat dari sihir Arsitek.
- Orthon: "Lembah ini sempurna kalau tidak ada yang berubah. Akan kubekukan selamanya!"
- Kelly: "Kamu salah paham. Ada arah yang tidak berubah meski ruangnya berubah: vektor eigen!"
- Detail pertarungan di bagian 7.

## 6. Pertarungan 1: Kapten Rubah Gradien
Sistem giliran. Kelly punya 3 hati. Rubah punya 3 fase.

| Fase | Serangan Rubah | Pertahanan Kelly | Soal |
|---|---|---|---|
| 1 | Terkaman lurus ke arah d | Lari ke arah tegak lurus dengan d | Cari vektor w dengan d . w = 0 |
| 2 | Rubah mengelak ke segala arah | Serang titik lemah dengan proyeksi | Hitung proyeksi vektor serangan pada arah titik lemah |
| 3 | Rubah memanggil bayangan | Susun jebakan dari tiga vektor | Tentukan apakah tiga vektor bebas linear (membentuk bidang) |

Jawaban benar memberi serangan kritis. Jawaban salah mengurangi satu hati. Jika hati habis, Kelly kembali ke awal tahap (tanpa kehilangan panel yang sudah selesai).

## 7. Pertarungan 2: Orthon dalam Guardian Eigen
Kelly punya 3 hati, ditambah satu hati dari bonus jika sedikit salah di tahap sebelumnya.

| Fase | Peristiwa | Soal |
|---|---|---|
| 1 | Perisai Guardian menolak semua serangan biasa | Pemain mencoba serangan biasa dulu dan gagal (bagian dari alur) |
| 2 | Kelly menyelidiki perisai | Hitung nilai eigen matriks S = [[6,2],[2,3]]: 2 dan 7 |
| 3 | Kelly menyerang arah yang tidak berubah | Tentukan vektor eigen: (1,-2) untuk 2 dan (2,1) untuk 7 |
| 4 | Perisai pecah, Orthon terdesak | Verifikasi S v = lambda v, serangan penentu |

## 8. Buku catatan Sang Arsitek
Tiap panel yang selesai membuka satu halaman di menu. Isinya ringkasan konsep yang berfungsi sebagai bahan belajar.

| Panel | Halaman | Isi |
|---|---|---|
| 1 | Pondasi | Basis, kombinasi linear, bebas linear |
| 2 | Kunci | Determinan dan invers |
| 3 | Persamaan | SPL: solusi unik, tak hingga, tak konsisten |
| 4 | Arah | Perkalian silang |
| 5 | Dimensi | Rank, nullity, transpos |
| 6 | Perhitungan | Cramer dan studi kasus |
| 7 | Keseimbangan | Subruang dan Gram-Schmidt |
| 8 | Cermin | Transformasi linear |
| 9 | Jati diri | Nilai dan vektor eigen |

## 9. Dua akhir cerita
Ditentukan oleh jumlah percobaan salah total (data sudah tersimpan di database).

- **Akhir baik** (percobaan salah di bawah batas): Orthon sadar bahwa perubahan tidak menghapus jati diri. Ia melepas segel, Sang Arsitek bebas, dan Wortel Emas utuh. Orthon pergi dengan menunduk. Lembah pulih penuh.
- **Akhir biasa** (percobaan salah banyak): Orthon kalah dan segel terbuka, tetapi ia kabur dengan serpihan Wortel Emas. Lembah pulih sebagian. Pip: "Kita belum selesai, Kelly."

Batas dan jumlah hati akan disetel saat uji main.

## 10. Peta topik (untuk Tabel 3-1 laporan)
T01 operasi matriks (panel 2, 5, 8), T02 determinan dan Cramer (2, 6), T03 invers (2), T04-T05 SPL (3), T06 studi kasus (6), T07 vektor (kebun 1-3, panel 4, pertarungan 1), T08 kombinasi linear (1), T09 subruang (7), T10-T11 basis dan rank (1, 5), T12 Gram-Schmidt (7), T13 transformasi linear (8), T14 eigen (9 dan pertarungan 2).

## 11. Rencana penerapan ke kode
1. Dialog dan cutscene teks sesuai cerita ini (tahap 1-9).
2. Menyisipkan tahap Gerbang Menara dan menambah tahap menjadi 9.
3. Sistem pertarungan giliran: hati, fase, soal pertarungan diperiksa server.
4. Buku catatan di menu jeda.
5. Penghitung percobaan salah dan dua akhir.
6. Setelah itu: pixel art 32px dan efek.

## 12. Bahan diskusi revisi
- Nama tokoh dan gaya bahasa (lucu, serius, atau epik).
- Jumlah hati dan tingkat kesulitan pertarungan.
- Apakah Bayangan Kelly tetap puzzle atau jadi pertarungan.
- Soal pertarungan: tetap atau diacak per pemain.
