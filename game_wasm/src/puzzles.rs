//! Pembangkit soal dan pemeriksa jawaban untuk Vector Valley.
//! Soal dibuat dari `seed`; kunci jawaban tidak pernah dikirim ke browser.
//! Browser hanya menerima teks soal (`t`, `q`, `h`, `n`) dan memanggil `check_puzzle`.
//! Perhitungan memakai modul yang sudah ada: `matrix_lab` (determinan, rank, silang)
//! dan `tower` (transformasi linear, nilai eigen).

use crate::matrix_lab::{cross_product_3d, Matrix};
use crate::tower::{apply_linear_transform, eigenvalues_2x2};

pub const TOL: f64 = 0.02;

pub struct Rng(u32);

impl Rng {
    pub fn new(seed: u32) -> Self {
        let mut r = Rng(seed.wrapping_mul(2_654_435_761) ^ 0x9E37_79B9);
        if r.0 == 0 {
            r.0 = 1;
        }
        r.next();
        r.next();
        r
    }
    fn next(&mut self) -> u32 {
        let mut x = self.0;
        x ^= x << 13;
        x ^= x >> 17;
        x ^= x << 5;
        self.0 = x;
        x
    }
    /// Bilangan bulat acak pada [a, b].
    pub fn range(&mut self, a: i32, b: i32) -> i32 {
        a + ((self.next() >> 8) % ((b - a + 1) as u32)) as i32
    }
    fn coin(&mut self) -> bool {
        (self.next() >> 12) & 1 == 1
    }
}

pub enum Check {
    /// Semua jawaban harus sama dengan kunci (toleransi TOL).
    Exact(Vec<f64>),
    /// Vektor w tak nol dengan a·w1 + b·w2 = 0.
    Orthogonal(f64, f64),
    /// Dua vektor eigen (x1, y1, x2, y2) untuk matriks s dan nilai eigen l.
    EigenPairs { s: [[f64; 2]; 2], l: [f64; 2] },
}

pub struct Puzzle {
    pub t: String,
    pub q: String,
    pub h: String,
    pub n: usize,
    pub check: Check,
}

fn exact(t: &str, q: String, h: String, a: Vec<f64>) -> Puzzle {
    Puzzle { t: t.to_string(), q, h, n: a.len(), check: Check::Exact(a) }
}

fn f2(x: f64) -> f64 {
    (x * 100.0).round() / 100.0
}

fn det2(a: i32, b: i32, c: i32, d: i32) -> i32 {
    a * d - b * c
}

fn fmt_list(v: &[i32]) -> String {
    v.iter().map(|x| x.to_string()).collect::<Vec<_>>().join(", ")
}

fn t01(r: &mut Rng) -> Puzzle {
    let s = [r.range(2, 9), r.range(2, 9), r.range(1, 5)];
    let h = [r.range(2, 5), r.range(3, 8), r.range(10, 20)];
    let total = s[0] * h[0] + s[1] * h[1] + s[2] * h[2];
    exact(
        "T01 · Lapak Sapi",
        format!("<p>Stok malam ini: biasa {}, jumbo {}, emas {}. Harga pasar (koin): {}.</p><p>Pendapatan = S·hᵀ (matriks 1×3 dikali 3×1). Berapa koin?</p>", s[0], s[1], s[2], fmt_list(&h)),
        format!("Jumlahkan {}·{} + {}·{} + {}·{}.", s[0], h[0], s[1], h[1], s[2], h[2]),
        vec![total as f64],
    )
}

fn t02(r: &mut Rng) -> Puzzle {
    let (a, b, c, d) = loop {
        let v = (r.range(1, 5), r.range(-3, 4), r.range(-2, 4), r.range(1, 5));
        if det2(v.0, v.1, v.2, v.3) != 0 {
            break v;
        }
    };
    let (x, y) = (r.range(1, 4), r.range(-2, 3));
    let (e, f) = (a * x + b * y, c * x + d * y);
    exact(
        "T02 · Brankas Gudang",
        format!("<p>A = [[{a}, {b}], [{c}, {d}]]. Hitung det(A). Gembok: {a}x + {b}y = {e} dan {c}x + {d}y = {f}. Cari x dan y dengan aturan Cramer.</p>"),
        format!("Kofaktor: det = ad − bc = {a}·{d} − ({b})({c}). OBE: ubah ke segitiga lalu kalikan diagonal. Cramer: x = det[[{e}, {b}], [{f}, {d}]] / det(A), y = det[[{a}, {e}], [{c}, {f}]] / det(A)."),
        vec![det2(a, b, c, d) as f64, x as f64, y as f64],
    )
}

fn t03(r: &mut Rng) -> Puzzle {
    let (m, n) = (r.range(1, 3), r.range(1, 3));
    // Invers dihitung dengan Gauss-Jordan milik matrix_lab.
    let k = Matrix::new(2, 2, vec![1.0, m as f64, n as f64, (1 + m * n) as f64]);
    let inv = k.inverse_gauss_jordan().expect("det K = 1");
    exact(
        "T03 · Kode Terenkripsi",
        format!("<p>Kunci K = [[1, {m}], [{n}, {}]], pesan y = K·c. Cari K⁻¹ dengan Gauss-Jordan. Isi entrinya berurutan: baris 1 kolom 1, baris 1 kolom 2, baris 2 kolom 1, baris 2 kolom 2.</p>", 1 + m * n),
        "Bentuk [K | I] lalu OBE hingga [I | K⁻¹]. Syarat: det(K) ≠ 0. Untuk 2×2, K⁻¹ = (1/det)·[[d, −b], [−c, a]].".to_string(),
        inv.data.clone(),
    )
}

fn t04_system(r: &mut Rng) -> (i32, String) {
    let ty = r.range(1, 3);
    let k = r.range(2, 3);
    let (a, b, e) = (r.range(1, 4), r.range(1, 4), r.range(1, 9));
    let (c, d, f);
    if ty == 1 {
        let (cc, dd) = loop {
            let v = (r.range(1, 4), r.range(-3, 4));
            if det2(a, b, v.0, v.1) != 0 {
                break v;
            }
        };
        c = cc;
        d = dd;
        f = r.range(1, 9);
    } else {
        c = k * a;
        d = k * b;
        f = k * e + if ty == 3 { r.range(1, 3) } else { 0 };
    }
    (ty, format!("{a}x + {b}y = {e}; {c}x + {d}y = {f}"))
}

fn t04(r: &mut Rng) -> Puzzle {
    let a = t04_system(r);
    let b = t04_system(r);
    exact(
        "T04 · Sensor Laser",
        format!("<p>Sistem A: {}<br>Sistem B: {}</p><p>Isi tipe solusi tiap sistem: 1 = tunggal, 2 = tak hingga, 3 = tidak ada.</p>", a.1, b.1),
        "Hitung det koefisien. det ≠ 0: tunggal. det = 0: jika persamaan kedua kelipatan penuh dari yang pertama (termasuk konstanta) maka tak hingga, selain itu tidak ada. Grafik: garis berpotongan, berimpit, atau sejajar.".to_string(),
        vec![a.0 as f64, b.0 as f64],
    )
}

fn t05(r: &mut Rng) -> Puzzle {
    let (a, b) = (r.range(1, 4), r.range(1, 4));
    exact(
        "T05 · Lantai Sensor Tekanan",
        format!("<p>Resultan gaya harus nol. Papan 1: x − {a}z = 0. Papan 2: x + y − {}z = 0. Ada solusi non-trivial dengan z = 1. Berapa x dan y?</p>", a + b),
        "Ax = 0 selalu punya solusi trivial. Non-trivial muncul karena ada variabel bebas (z = t). Substitusi z = 1 ke papan 1, lalu papan 2.".to_string(),
        vec![a as f64, b as f64],
    )
}

fn join_exact(t: &str, parts: Vec<Puzzle>, wrap: bool) -> Puzzle {
    let mut q = String::new();
    let mut h = Vec::new();
    let mut a = Vec::new();
    for p in parts {
        if wrap {
            q.push_str(&format!("<div class=\"sub\">{}</div>", p.q));
        } else {
            q.push_str(&p.q);
        }
        h.push(p.h);
        if let Check::Exact(v) = p.check {
            a.extend(v);
        }
    }
    exact(t, q, h.join("<br>"), a)
}

fn t06(r: &mut Rng) -> Puzzle {
    let parts = vec![t01(r), t02(r), t04(r)];
    join_exact("T06 · Misi Penutup Gudang", parts, true)
}

fn t07(r: &mut Rng) -> Puzzle {
    let u = [r.range(-2, 4), r.range(-2, 4), r.range(1, 3)];
    let v = [r.range(1, 4), r.range(-3, 2), r.range(-2, 3)];
    let n = cross_product_3d(
        [u[0] as f64, u[1] as f64, u[2] as f64],
        [v[0] as f64, v[1] as f64, v[2] as f64],
    );
    exact(
        "T07 · Terminal Arah",
        format!("<p>Vektor sisi panel: u = ({}) dan v = ({}). Normal panel n = u × v. Isi komponen n.</p>", fmt_list(&u), fmt_list(&v)),
        "n = (u₂v₃ − u₃v₂, u₃v₁ − u₁v₃, u₁v₂ − u₂v₁). Cek: n·u = 0 dan n·v = 0.".to_string(),
        n.to_vec(),
    )
}

fn t08(r: &mut Rng, title: &str) -> Puzzle {
    let (p, q, rr, s) = loop {
        let v = (r.range(1, 4), r.range(-2, 3), r.range(-2, 3), r.range(1, 4));
        if det2(v.0, v.1, v.2, v.3) != 0 {
            break v;
        }
    };
    let (c1, c2) = (r.range(1, 4), r.range(-2, 3));
    let (x, y) = (c1 * p + c2 * rr, c1 * q + c2 * s);
    exact(
        title,
        format!("<p>Pupuk target w = ({x}, {y}). Bahan v₁ = ({p}, {q}) dan v₂ = ({rr}, {s}). Cari c₁ dan c₂ pada w = c₁v₁ + c₂v₂.</p>"),
        format!("SPL: {p}c₁ + {rr}c₂ = {x} dan {q}c₁ + {s}c₂ = {y}. Selesaikan dengan eliminasi atau Cramer. Karena det ≠ 0, v₁ dan v₂ membentuk basis R²."),
        vec![c1 as f64, c2 as f64],
    )
}

fn t09(r: &mut Rng) -> Puzzle {
    let mut z = vec![
        ("y = 2x", 1), ("x + y = 1", 0), ("x ≥ 0", 0), ("y = 0", 1), ("y = x²", 0), ("x + y = 0", 1),
    ];
    for i in (1..z.len()).rev() {
        let j = (r.range(0, i as i32)) as usize;
        z.swap(i, j);
    }
    z.truncate(4);
    let names: Vec<&str> = z.iter().map(|i| i.0).collect();
    let count: i32 = z.iter().map(|i| i.1).sum();
    exact(
        "T09 · Zona Terowongan",
        format!("<p>Zona kandidat di R²: {}. Berapa zona yang merupakan subruang?</p>", names.join("; ")),
        "Uji: vektor nol ada, u + v anggota, ku anggota. Garis lewat titik asal adalah subruang. Garis yang tidak lewat asal, setengah bidang, dan parabola gagal.".to_string(),
        vec![count as f64],
    )
}

fn t10(r: &mut Rng) -> Puzzle {
    let r1 = [r.range(1, 3), r.range(0, 2), r.range(1, 3)];
    let r2 = [r.range(0, 2), r.range(1, 3), r.range(-1, 2)];
    let r3 = if r.coin() {
        [r1[0] + r2[0], r1[1] + r2[1], r1[2] + r2[2]]
    } else {
        [r.range(-2, 2), r.range(-2, 2), r.range(2, 4)]
    };
    let data: Vec<f64> = [r1, r2, r3].iter().flatten().map(|&x| x as f64).collect();
    let (rank, nullity) = Matrix::new(3, 3, data).rank_and_nullity();
    exact(
        "T10 · Terminal Dimensi",
        format!("<p>Tiga kemampuan kelinci sebagai baris matriks: [{}], [{}], [{}]. Berapa rank dan nulitasnya?</p>", fmt_list(&r1), fmt_list(&r2), fmt_list(&r3)),
        "Reduksi baris: jumlah baris pivot = rank. Nulitas = 3 − rank. Baris yang merupakan jumlah atau kelipatan baris lain bergantung linear dan tidak menambah dimensi.".to_string(),
        vec![rank as f64, nullity as f64],
    )
}

fn t11(r: &mut Rng) -> Puzzle {
    let v1 = [[3, 4], [5, 12], [8, 6]][r.range(0, 2) as usize];
    let v2 = loop {
        let v = [r.range(1, 3), r.range(2, 5)];
        if v1[0] * v[1] - v1[1] * v[0] != 0 {
            break v;
        }
    };
    let n = ((v1[0] * v1[0] + v1[1] * v1[1]) as f64).sqrt();
    let e1 = [v1[0] as f64 / n, v1[1] as f64 / n];
    let d = v2[0] as f64 * e1[0] + v2[1] as f64 * e1[1];
    let u = [v2[0] as f64 - d * e1[0], v2[1] as f64 - d * e1[1]];
    let m = (u[0] * u[0] + u[1] * u[1]).sqrt();
    let e2 = [u[0] / m, u[1] / m];
    exact(
        "T11 · Terowongan Sunyi",
        format!("<p>Dua terowongan miring v₁ = ({}) dan v₂ = ({}). Dengan Gram-Schmidt, cari e₁ (komponen x) dan e₂ (komponen x dan y). Jawab dengan dua desimal.</p>", fmt_list(&v1), fmt_list(&v2)),
        "e₁ = v₁/‖v₁‖. u₂ = v₂ − (v₂·e₁)e₁, lalu e₂ = u₂/‖u₂‖. Periksa QᵀQ ≈ I: e₁·e₂ = 0 dan ‖e₂‖ = 1.".to_string(),
        vec![f2(e1[0]), f2(e2[0]), f2(e2[1])],
    )
}

fn t12(r: &mut Rng) -> Puzzle {
    let list: [(&str, [[i32; 2]; 2]); 4] = [
        ("rotasi 90°", [[0, -1], [1, 0]]),
        ("refleksi sumbu x", [[1, 0], [0, -1]]),
        ("skala (2, 3)", [[2, 0], [0, 3]]),
        ("geser horizontal", [[1, 2], [0, 1]]),
    ];
    let (name, m) = list[r.range(0, 3) as usize];
    let v = [r.range(1, 4), r.range(1, 4)];
    let out = apply_linear_transform(
        [m[0][0] as f64, m[1][0] as f64],
        [m[0][1] as f64, m[1][1] as f64],
        [v[0] as f64, v[1] as f64],
    );
    exact(
        "T12 · Ruang Cermin",
        format!("<p>Hologram umpan v = ({}) dilempar lewat {name}, A = [[{}, {}], [{}, {}]]. Hitung T(v) = Av.</p>", fmt_list(&v), m[0][0], m[0][1], m[1][0], m[1][1]),
        "Av = v₁·(kolom 1) + v₂·(kolom 2). T linear karena T(u + v) = T(u) + T(v) dan T(kv) = kT(v).".to_string(),
        out.to_vec(),
    )
}

fn t13(r: &mut Rng) -> Puzzle {
    let a = r.range(1, 4) as f64 / 10.0;
    let b = r.range(1, 4) as f64 / 10.0;
    exact(
        "T13 · Bos Ogre Penjaga Ladang",
        format!("<p>Ogre berpindah antara Berjaga dan Istirahat dengan P = [[{}, {}], [{}, {}]] (tiap kolom berjumlah 1). Nilai eigen terbesarnya 1. Berapa nilai eigen kedua, dan berapa fraksi waktu jangka panjang ogre Berjaga (vektor eigen λ = 1 yang jumlah komponennya 1)? Dua desimal.</p>", f2(1.0 - a), b, a, f2(1.0 - b)),
        "tr(P) = λ₁ + λ₂, jadi λ₂ = tr(P) − 1. Selesaikan (P − I)x = 0 lalu normalkan jumlah komponen menjadi 1: π₁ = b/(a+b).".to_string(),
        vec![f2(1.0 - a - b), f2(b / (a + b))],
    )
}

fn pb2(r: &mut Rng) -> Puzzle {
    let mut pair = |dependent: bool| -> [[i32; 2]; 2] {
        let (a, b) = (r.range(1, 3), r.range(1, 3));
        if dependent {
            let k = r.range(2, 3);
            [[a, b], [a * k, b * k]]
        } else {
            loop {
                let (c, e) = (r.range(1, 4), r.range(1, 4));
                if a * e - b * c != 0 {
                    break [[a, b], [c, e]];
                }
            }
        }
    };
    let (da, db) = (pair(true), pair(false));
    let swap = r.coin();
    let (p1, p2) = if swap { (db, da) } else { (da, db) };
    let dim = |p: [[i32; 2]; 2]| if p[0][0] * p[1][1] - p[0][1] * p[1][0] != 0 { 2.0 } else { 1.0 };
    exact(
        "Kristal B: Bebas linear",
        format!("<p>Pasangan 1: ({}, {}) dan ({}, {}). Pasangan 2: ({}, {}) dan ({}, {}). Berapa dimensi ruang yang dibentang (span) tiap pasangan?</p>", p1[0][0], p1[0][1], p1[1][0], p1[1][1], p2[0][0], p2[0][1], p2[1][0], p2[1][1]),
        "Dua vektor bebas linear jika det ≠ 0 (span berdimensi 2). Jika searah (det = 0), spannya hanya satu garis (dimensi 1).".to_string(),
        vec![dim(p1), dim(p2)],
    )
}

fn ps(r: &mut Rng) -> Puzzle {
    let parts = vec![t04(r), t05(r)];
    // Terminal Persamaan: bagian pertama dibungkus, bagian kedua tidak (sama seperti tampilan lama).
    let (mut a, mut q, mut h) = (Vec::new(), String::new(), Vec::new());
    for (i, p) in parts.into_iter().enumerate() {
        if i == 0 {
            q.push_str(&format!("<div class=\"sub\">{}</div>", p.q));
        } else {
            q.push_str(&p.q);
        }
        h.push(p.h);
        if let Check::Exact(v) = p.check {
            a.extend(v);
        }
    }
    exact("Terminal Persamaan", q, h.join("<br>"), a)
}

// ---- Pertarungan: Kapten Rubah (B1) dan Guardian Eigen (B2) ----

const SHIELD: [[f64; 2]; 2] = [[6.0, 2.0], [2.0, 3.0]];

fn b1_1(r: &mut Rng) -> Puzzle {
    let (a, b) = (r.range(1, 4) as f64, r.range(1, 4) as f64);
    Puzzle {
        t: "Fase 1: Terkaman lurus".into(),
        q: format!("<p>Rubah menerkam ke arah d = ({a}, {b}). Lari ke arah tegak lurus. Isi vektor w ≠ 0 dengan d·w = 0.</p>"),
        h: "d·w = d₁w₁ + d₂w₂ = 0. Contoh: w = (−b, a).".into(),
        n: 2,
        check: Check::Orthogonal(a, b),
    }
}

fn b1_2(r: &mut Rng) -> Puzzle {
    let u = [r.range(1, 5) as f64, r.range(1, 5) as f64];
    let a = [r.range(1, 3) as f64, r.range(1, 3) as f64];
    let p = crate::engine::project_onto(u, a);
    exact(
        "Fase 2: Titik lemah",
        format!("<p>Rubah mengelak. Titik lemahnya searah a = ({}, {}). Serangan u = ({}, {}). Hitung proyeksi u pada a (dua desimal).</p>", a[0], a[1], u[0], u[1]),
        "proj_a(u) = (u·a / a·a)·a.".to_string(),
        vec![f2(p[0]), f2(p[1])],
    )
}

fn b1_3(r: &mut Rng) -> Puzzle {
    let v1 = [r.range(1, 3), r.range(0, 2), r.range(1, 3)];
    let v2 = [r.range(0, 2), r.range(1, 3), r.range(1, 2)];
    let v3 = if r.coin() {
        [v1[0] + v2[0], v1[1] + v2[1], v1[2] + v2[2]]
    } else {
        [r.range(1, 3), r.range(0, 3), r.range(1, 3)]
    };
    let data: Vec<f64> = [v1, v2, v3].iter().flatten().map(|&x| x as f64).collect();
    let d = Matrix::new(3, 3, data).det_obe().unwrap_or(0.0).round();
    exact(
        "Fase 3: Bayangan",
        format!("<p>Rubah memanggil bayangan. Jebakan: v₁ = ({}), v₂ = ({}), v₃ = ({}). Hitung det matriks berbaris v₁, v₂, v₃, lalu isi 1 jika bebas linear (membentuk ruang 3D), 0 jika tidak.</p>", fmt_list(&v1), fmt_list(&v2), fmt_list(&v3)),
        "det ≠ 0 berarti bebas linear. Jika v₃ = v₁ + v₂, det = 0.".to_string(),
        vec![d, if d != 0.0 { 1.0 } else { 0.0 }],
    )
}

fn b2_2() -> Puzzle {
    let (l1, l2) = eigenvalues_2x2(SHIELD).unwrap_or((2.0, 7.0));
    exact(
        "Fase 2: Nilai eigen",
        "<p>Perisai berpola S = [[6, 2], [2, 3]]. Hitung kedua nilai eigennya, dari yang kecil ke besar.</p>".to_string(),
        "det(S − λI) = (6−λ)(3−λ) − 4 = λ² − 9λ + 14 = 0.".to_string(),
        vec![l1, l2],
    )
}

fn b2_3() -> Puzzle {
    let (l1, l2) = eigenvalues_2x2(SHIELD).unwrap_or((2.0, 7.0));
    Puzzle {
        t: "Fase 3: Vektor eigen".into(),
        q: "<p>Untuk λ = 2 isi vektor eigen (v₁, v₂), lalu untuk λ = 7 isi vektor eigennya. Skala bebas, asal Sv = λv dan v ≠ 0.</p>".into(),
        h: "(S − 2I)v = 0 → (1, −2). (S − 7I)v = 0 → (2, 1). Kelipatannya juga benar.".into(),
        n: 4,
        check: Check::EigenPairs { s: SHIELD, l: [l1, l2] },
    }
}

fn b2_4() -> Puzzle {
    let v = [2.0, 1.0];
    let sv = [
        SHIELD[0][0] * v[0] + SHIELD[0][1] * v[1],
        SHIELD[1][0] * v[0] + SHIELD[1][1] * v[1],
    ];
    exact(
        "Fase 4: Verifikasi",
        "<p>Serangan penentu. Hitung S·v untuk v = (2, 1). Isi kedua komponen hasilnya.</p>".to_string(),
        "S·(2,1) = (6·2 + 2·1, 2·2 + 3·1) = 7·(2,1), jadi λ = 7.".to_string(),
        sv.to_vec(),
    )
}

/// Bangun soal untuk `id` dan `seed`. `None` bila id tidak dikenal.
pub fn build(id: &str, seed: u32) -> Option<Puzzle> {
    let mut r = Rng::new(seed);
    let r = &mut r;
    Some(match id {
        "T01" => t01(r),
        "T02" => t02(r),
        "T03" => t03(r),
        "T04" => t04(r),
        "T05" => t05(r),
        "T06" => t06(r),
        "T07" => t07(r),
        "T08" => t08(r, "T08 · Ladang Alkimia"),
        "PB1" => t08(r, "Kristal A: Kombinasi linear"),
        "PB2" => pb2(r),
        "PS" => ps(r),
        "T09" => t09(r),
        "T10" => t10(r),
        "T11" => t11(r),
        "T12" => t12(r),
        "T13" => t13(r),
        "B1_1" => b1_1(r),
        "B1_2" => b1_2(r),
        "B1_3" => b1_3(r),
        "B2_2" => b2_2(),
        "B2_3" => b2_3(),
        "B2_4" => b2_4(),
        _ => return None,
    })
}

/// Periksa jawaban. Panjang jawaban harus sama dengan `n`.
pub fn check(p: &Puzzle, ans: &[f64]) -> bool {
    if ans.len() != p.n || ans.iter().any(|x| !x.is_finite()) {
        return false;
    }
    match &p.check {
        Check::Exact(k) => k.iter().zip(ans).all(|(a, b)| (a - b).abs() <= TOL),
        Check::Orthogonal(a, b) => {
            (ans[0] != 0.0 || ans[1] != 0.0) && (a * ans[0] + b * ans[1]).abs() < TOL
        }
        Check::EigenPairs { s, l } => {
            let ok = |x: f64, y: f64, lam: f64| {
                (x != 0.0 || y != 0.0)
                    && (s[0][0] * x + s[0][1] * y - lam * x).abs() < TOL
                    && (s[1][0] * x + s[1][1] * y - lam * y).abs() < TOL
            };
            ok(ans[0], ans[1], l[0]) && ok(ans[2], ans[3], l[1])
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const IDS: [&str; 22] = [
        "T01", "T02", "T03", "T04", "T05", "T06", "T07", "T08", "T09", "T10", "T11", "T12", "T13", "PB1", "PB2", "PS",
        "B1_1", "B1_2", "B1_3", "B2_2", "B2_3", "B2_4",
    ];

    /// Jawaban benar untuk uji: kunci Exact, atau jawaban contoh pada tipe lain.
    fn solution(p: &Puzzle) -> Vec<f64> {
        match &p.check {
            Check::Exact(k) => k.clone(),
            Check::Orthogonal(a, b) => vec![-b, *a],
            Check::EigenPairs { .. } => vec![1.0, -2.0, 2.0, 1.0],
        }
    }

    #[test]
    fn every_puzzle_accepts_its_solution_and_rejects_a_wrong_one() {
        for id in IDS {
            for seed in 0..300u32 {
                let p = build(id, seed).unwrap_or_else(|| panic!("{id}"));
                assert!(p.n > 0 && !p.t.is_empty() && !p.q.is_empty() && !p.h.is_empty(), "{id}");
                let s = solution(&p);
                assert_eq!(s.len(), p.n, "{id} seed {seed}");
                assert!(check(&p, &s), "{id} seed {seed} jawaban benar ditolak");
                let mut bad = s.clone();
                bad[0] += 1.0;
                if matches!(p.check, Check::Exact(_)) {
                    assert!(!check(&p, &bad), "{id} seed {seed} jawaban salah diterima");
                }
                assert!(!check(&p, &s[..s.len() - 1]), "{id} panjang salah");
            }
        }
    }

    #[test]
    fn same_seed_same_puzzle() {
        for id in IDS {
            let (a, b) = (build(id, 42).unwrap(), build(id, 42).unwrap());
            assert_eq!(a.q, b.q);
        }
    }

    #[test]
    fn seeds_vary_the_puzzle() {
        let qs: std::collections::HashSet<String> = (0..50).map(|s| build("T08", s).unwrap().q).collect();
        assert!(qs.len() > 10);
    }

    #[test]
    fn unknown_id_is_none() {
        assert!(build("NOPE", 1).is_none());
    }

    #[test]
    fn t03_inverse_matches_formula() {
        for seed in 0..100 {
            let mut r = Rng::new(seed);
            let (m, n) = (r.range(1, 3) as f64, r.range(1, 3) as f64);
            let Check::Exact(k) = build("T03", seed).unwrap().check else { panic!() };
            let want = [1.0 + m * n, -m, -n, 1.0];
            for (a, b) in k.iter().zip(want) {
                assert!((a - b).abs() < 1e-9);
            }
        }
    }

    #[test]
    fn eigen_values_are_two_and_seven() {
        let Check::Exact(k) = build("B2_2", 0).unwrap().check else { panic!() };
        assert!((k[0] - 2.0).abs() < 1e-6 && (k[1] - 7.0).abs() < 1e-6);
        let Check::Exact(v) = build("B2_4", 0).unwrap().check else { panic!() };
        assert_eq!(v, vec![14.0, 7.0]);
    }

    #[test]
    fn boss_checks_behave_like_the_old_rules() {
        let p = build("B1_1", 3).unwrap();
        assert!(!check(&p, &[0.0, 0.0]));
        assert!(!check(&p, &[1.0, 1.0]));
        let p = build("B2_3", 0).unwrap();
        assert!(check(&p, &[3.0, -6.0, -4.0, -2.0]));
        assert!(!check(&p, &[1.0, -2.0, 1.0, -2.0]));
        assert!(!check(&p, &[0.0, 0.0, 2.0, 1.0]));
    }

    #[test]
    fn non_finite_answers_rejected() {
        let p = build("T01", 1).unwrap();
        assert!(!check(&p, &[f64::NAN]));
        assert!(!check(&p, &[f64::INFINITY]));
    }
}
