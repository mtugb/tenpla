import g_init, * as g from "../../../pkg/gnuplot.js";

export default class Tenpla {
    private wasm!: g.InitOutput
    ctx!: CanvasRenderingContext2D
    canvas!: HTMLCanvasElement
    constructor() { }
    async init(canvas: HTMLCanvasElement) {
        this.wasm = await g_init();
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d")!;
    }
    /** plot dots */
    async plot(dots: Float32Array, camera: Camera) {
        this.ctx.save();
        this.ctx.clearRect(
            0, 0, // 
            this.canvas.clientWidth, //
            this.canvas.clientHeight,//
        );

        let screen_dots = TenplaService.to_screen(
            dots, camera
        );

        console.log(screen_dots)


        this.ctx.fillStyle = "#000";

        this.ctx.beginPath();
        //デフォが前向き
        for (let i = 0; i < screen_dots.length; i += 2) {
            const x =
                this.canvas.clientWidth / 2 + screen_dots[i];
            const y =
                this.canvas.clientHeight / 2 - screen_dots[i + 1];
            const r = 2;
            this.ctx.moveTo(x + r, y); // x+rは、円の周上から始めるため
            this.ctx.arc(x, y, r, 0, 2 * Math.PI);
        }
        this.ctx.fill();
        this.ctx.restore();
    }
    // async plotFunc2d(e: (number, number) => number, camera: Camera) { }
}


class TenplaService {
    /**
     * 3D空間の座標群をカメラ視点の2Dスクリーン座標に変換します。
     * * @param dots - [x1, y1, z1, x2, y2, z2, ...] という形式のフラットな配列
     * @param camera - カメラの姿勢と位置情報
     * @returns [x1, y1, x2, y2, ...] という形式のスクリーン座標配列
     */
    static to_screen(dots: Float32Array, camera: Camera): Float32Array {
        let screen_flatten_dots = g.to_screen(
            dots,//
            camera.yaw,//
            camera.pitch,//
            camera.x,//
            camera.y,//
            camera.z,//
            camera.focal_length,//
        );
        return screen_flatten_dots;
    }
    static get_structured_dots(dots: Float32Array) {
        let stack: number[] = [];
        let structured_dots: ScreenDot[] = [];
        dots.forEach((e, i) => {
            if (i % 2 === 0) {
                stack.push(e);
            } else {
                structured_dots.push({
                    x: stack.pop()!,
                    y: e
                });
            }
        })
        return structured_dots;
    }
}

interface Dot {
    x: number, y: number, z: number
}

interface ScreenDot {
    x: number, y: number
}

/**
 *  "yaw" and "pitch" must be radiant value
 *  Ex) { yaw: Math.PI * (1 / 2), pitch: ... }
 */
interface Camera {
    yaw: number, pitch: number, focal_length: number,
    x: number, y: number, z: number
}
