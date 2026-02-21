import g_init, * as g from "../../pkg/gnuplot.js";
import Tenpla from "./lib/Tenpla.js";


onload = async () => {
    const tenpla = new Tenpla();
    const canvas = document.getElementById("canvas");
    if (!(canvas instanceof HTMLCanvasElement)) return;
    await tenpla.init(canvas);
    // テスト用に100個くらいランダムに遠くに撒く
    const testDots = new Float32Array(300);
    for (let i = 0; i < 300; i++) {
        testDots[i] = (Math.random() - 0.5) * 1000;
    }

    // カメラを原点、角度0
    const camera = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, focal_length: -2000 };

    tenpla.plot(testDots, camera);
}

























async function test() {
    await g_init();
    const dots = new Float32Array([1.0, 2.0, 3.0, 4.0, 5.0, 6.0]); // [x,y,z, x,y,z...]
    const yaw = 0.5;
    const pitch = 0.1;
    const camera = { x: 0, y: -10, z: 0 };

    // WASM関数の実行
    const result = g.to_screen(
        dots,
        yaw,
        pitch,
        camera.x,
        camera.y,
        camera.z
    );

    // result は Float32Array で [x,y, x,y, ...] という形で返ってくる
    console.log(result);
}




