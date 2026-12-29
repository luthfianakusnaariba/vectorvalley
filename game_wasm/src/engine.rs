//! Matematika vektor untuk gameplay (Bab 3): dot, norma, normalisasi, proyeksi,
//! meluncur di dinding, kerucut pandang petani, dan arus parit.
//! Semua memakai f64 agar sama dengan perhitungan di panel vektor.
//! Fungsi murni (tanpa wasm_bindgen) ada di sini supaya bisa diuji dengan `cargo test`.

pub type V2 = [f64; 2];

pub fn dot(a: V2, b: V2) -> f64 {
    a[0] * b[0] + a[1] * b[1]
}

pub fn norm(a: V2) -> f64 {
    dot(a, a).sqrt()
}

/// Vektor satuan. Vektor nol (norma < 1e-6) dikembalikan sebagai (0, 0).
pub fn normalize(a: V2) -> V2 {
    let n = norm(a);
    if n < 1e-6 {
        [0.0, 0.0]
    } else {
        [a[0] / n, a[1] / n]
    }
}

/// Proyeksi u pada a. Jika a hampir nol (a·a < 1e-12), hasilnya (0, 0).
pub fn project_onto(u: V2, a: V2) -> V2 {
    let d = dot(a, a);
    if d < 1e-12 {
        [0.0, 0.0]
    } else {
        let k = dot(u, a) / d;
        [a[0] * k, a[1] * k]
    }
}

/// Meluncur di dinding: buang komponen kecepatan yang searah normal dinding.
pub fn slide_along_wall(v: V2, n: V2) -> V2 {
    let p = project_onto(v, n);
    [v[0] - p[0], v[1] - p[1]]
}

/// Uji kerucut pandang (tanpa uji penghalang): jarak <= range dan cos θ >= cos(fov).
/// `face` adalah arah hadap petani, `from` posisi petani, `to` posisi pemain.
pub fn in_view_cone(from: V2, face: V2, to: V2, range: f64, fov_deg: f64) -> bool {
    let d = [to[0] - from[0], to[1] - from[1]];
    if norm(d) > range {
        return false;
    }
    dot(normalize(face), normalize(d)) >= (fov_deg.to_radians()).cos()
}

/// Langkah per frame: kecepatan kehendak pemain ditambah arus w bila berada di parit.
pub fn river_step(v: V2, w: V2, in_water: bool) -> V2 {
    if in_water {
        [v[0] + w[0], v[1] + w[1]]
    } else {
        v
    }
}

/// Arah kejaran petani = normalize(pemain − petani).
pub fn chase_direction(farmer: V2, player: V2) -> V2 {
    normalize([player[0] - farmer[0], player[1] - farmer[1]])
}

#[cfg(test)]
mod tests {
    use super::*;
    const E: f64 = 1e-9;

    #[test]
    fn dot_and_norm() {
        assert_eq!(dot([1.0, 2.0], [3.0, 4.0]), 11.0);
        assert!((norm([3.0, 4.0]) - 5.0).abs() < E);
    }

    #[test]
    fn normalize_guards_zero() {
        assert_eq!(normalize([0.0, 0.0]), [0.0, 0.0]);
        assert_eq!(normalize([1e-9, 0.0]), [0.0, 0.0]);
        let u = normalize([3.0, 4.0]);
        assert!((norm(u) - 1.0).abs() < E);
    }

    #[test]
    fn projection_and_guard() {
        let p = project_onto([2.0, 3.0], [1.0, 0.0]);
        assert!((p[0] - 2.0).abs() < E && p[1].abs() < E);
        assert_eq!(project_onto([2.0, 3.0], [0.0, 0.0]), [0.0, 0.0]);
    }

    #[test]
    fn sliding_removes_normal_component() {
        let v = slide_along_wall([2.0, 3.0], [1.0, 0.0]);
        assert!(v[0].abs() < E && (v[1] - 3.0).abs() < E);
        assert!(dot(v, [1.0, 0.0]).abs() < E);
    }

    #[test]
    fn cone_checks_range_and_angle() {
        // Petani di (0,0) menghadap kanan, fov 30°.
        assert!(in_view_cone([0.0, 0.0], [1.0, 0.0], [100.0, 10.0], 130.0, 30.0));
        assert!(!in_view_cone([0.0, 0.0], [1.0, 0.0], [200.0, 0.0], 130.0, 30.0));
        assert!(!in_view_cone([0.0, 0.0], [1.0, 0.0], [-50.0, 0.0], 130.0, 30.0));
        assert!(!in_view_cone([0.0, 0.0], [1.0, 0.0], [50.0, 80.0], 130.0, 30.0));
    }

    #[test]
    fn river_adds_current_only_in_water() {
        assert_eq!(river_step([1.0, 0.0], [0.6, 0.0], true), [1.6, 0.0]);
        assert_eq!(river_step([1.0, 0.0], [0.6, 0.0], false), [1.0, 0.0]);
    }

    #[test]
    fn chase_points_at_player() {
        let d = chase_direction([0.0, 0.0], [0.0, 10.0]);
        assert!((d[1] - 1.0).abs() < E && d[0].abs() < E);
    }
}
