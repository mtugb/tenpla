import g_init, * as g from "../../pkg/gnuplot.js";
import Tenpla from "./lib/Tenpla.js";


onload = async () => {
    const tenpla = new Tenpla();
    const canvas = document.getElementById("canvas");
    if (!(canvas instanceof HTMLCanvasElement)) return;
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    await tenpla.init(canvas);
    const testDots = new Float32Array(300); // 100点分
    for (let i = 0; i < 100; i++) {
        testDots[i * 3] = (Math.random() - 0.5) * 400; // X: 左右
        testDots[i * 3 + 1] = 800 + (Math.random() * 400); // Y: 前方に配置（重要！）
        testDots[i * 3 + 2] = (Math.random() - 0.5) * 400; // Z: 高さ
    }

    // 2. カメラ設定：少し高い位置(Z=100)から、正の焦点距離で見る
    const camera = {
        x: 0, y: 0, z: 100,
        yaw: 0, pitch: 0,
        focal_length: 500 // 標準的な正の値
    };

    function render() {
        const t = performance.now();
        tenpla.plot(testDots, camera);
        console.log(performance.now() - t); // 重いフレームがあるか確認
        requestAnimationFrame(render);
    }
    render();
    interface Mouse {
        x: number, y: number
    }
    let lastMouse: Mouse | null = null;
    // addEventListener('mousemove', e => {
    //     if (!lastMouse) {
    //         lastMouse = { x: e.x, y: e.y }
    //     } else {
    //         let delta: Mouse = {
    //             x: e.x - lastMouse.x,
    //             y: e.y - lastMouse.y,
    //         }
    //         const PI2 = 2 * Math.PI;
    //
    //         let radian_base = 0.01;
    //
    //         let future_yaw = camera.yaw + radian_base * delta.x;
    //         let normalized_future_yaw = ((future_yaw % PI2) + PI2) % PI2 - Math.PI;
    //         camera.yaw = normalized_future_yaw;
    //
    //         let future_pitch = camera.pitch - radian_base * delta.y;
    //         if (Math.abs(future_pitch) > Math.PI / 2) return;
    //         camera.pitch = future_pitch;
    //
    //         lastMouse = { x: e.x, y: e.y }
    //     }
    //     // camera.yaw = e.x - canvas.getBoundingClientRect().x
    // });
    let walkspeed = 3;

    addEventListener('keypress', e => {
        switch (e.key) {
            case 'w': {
                camera.x -= walkspeed * Math.sin(camera.yaw);
                camera.y += walkspeed * Math.cos(camera.yaw);
                break;
            }
            case 's': {
                camera.x += walkspeed * Math.sin(camera.yaw);
                camera.y -= walkspeed * Math.cos(camera.yaw);
                break;
            }
            case 'd': {
                camera.x += walkspeed * Math.cos(camera.yaw);
                camera.y -= walkspeed * Math.sin(camera.yaw);
                break;
            }
            case 'a': {
                camera.x -= walkspeed * Math.cos(camera.yaw);
                camera.y += walkspeed * Math.sin(camera.yaw);
                break;
            }
        }
    }
    );
}

