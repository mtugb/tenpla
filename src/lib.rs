use std::f32::consts::PI;

use ndarray::*;
use wasm_bindgen::prelude::*;

fn cross(a: &[f32], b: &[f32]) -> [f32; 3] {
    [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    ]
}

fn normalize(x: [f32; 3]) -> [f32; 3] {
    let norm = (x[0].powi(2) + x[1].powi(2) + x[2].powi(2)).sqrt();
    if norm < f32::EPSILON {
        return [0.0, 0.0, 0.0];
    }
    [x[0] / norm, x[1] / norm, x[2] / norm]
}

fn nearby_zero(x: f32) -> bool {
    x.abs() < f32::EPSILON
}

// JavaScriptから呼び出せるように公開
#[wasm_bindgen]
pub fn to_screen(
    mut dots: Vec<f32>,
    mut yaw: f32,
    mut pitch: f32,
    camera_x: f32,
    camera_y: f32,
    camera_z: f32,
    focal_length: f32,
) -> Vec<f32> {
    // 入力については：-PI<yaw<PI, -PI/2<pitch<PI/2
    if yaw.abs() > PI || pitch.abs() > PI / 2.0 {
        panic!();
    }
    // 初期値(fowardを向かせる)のために調整
    yaw += PI / 2.0;
    pitch += PI / 2.0;
    // 原点を除外
    dots = dots
        .windows(3)
        .step_by(3)
        .filter(|w| !(nearby_zero(w[0]) && nearby_zero(w[1]) && nearby_zero(w[2])))
        .flat_map(|w| [w[0] - camera_x, w[1] - camera_y, w[2] - camera_z])
        .collect::<Vec<_>>();
    // 扱いやすいように配列にする
    let dot_sets = Array2::from_shape_vec((dots.len() / 3, 3), dots).expect("illegal shape");
    // 世界の鉛直上方向。外積の計算にこの後用いる。
    let world_z: [f32; 3] = [0.0, 0.0, 1.0];
    // カメラの３つの基底
    let forward: [f32; 3] =
        normalize([yaw.sin() * pitch.cos(), yaw.sin() * pitch.sin(), yaw.cos()]);
    let right = normalize(cross(&forward, &world_z));
    let up = normalize(cross(&forward, &right));
    // 基底変換のための表現行列
    let f = arr2(&[right, forward, up]);
    // 基底変換後の行列
    let converted = dot_sets.dot(&f);
    // カメラより後ろの座標を除外 & zをつぶし、2Dにする。
    let mut screen_dots_flatten: Vec<f32> = Vec::new();
    converted
        .axis_iter(Axis(0))
        .filter(|row| row[1] > 0.1) // カメラに近すぎるものは除外
        .for_each(|row| {
            // let focal_length: f32 = 500.0;
            let distance = row[1];
            let magnification = focal_length / distance;
            screen_dots_flatten.push(row[0] * magnification); // right
            screen_dots_flatten.push(row[2] * magnification); // up
        });
    // let result = Array2::from_shape_vec((screen_dots_flatten.len(), 2), screen_dots_flatten);
    screen_dots_flatten
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_to_screen_verify() {
        // 正面(Y=50)から、少し右(X=5)・少し上(Z=5)にズラした点を置く
        let dots = vec![5.0, 50.0, 5.0];
        let result = to_screen(dots, 0.0, 0.0, 0.0, 0.0, 0.0);

        panic!("ズレた結果を確認: {:?}", result);
    }
}
