declare namespace wasm_bindgen {
    /* tslint:disable */
    /* eslint-disable */

    export function chase_dir(fx: number, fy: number, px: number, py: number): Float64Array;

    /**
     * Periksa jawaban (JSON array angka) untuk soal yang dibuat dari `id` dan `seed`.
     */
    export function check_puzzle(id: string, seed: number, answers_json: string): boolean;

    /**
     * Kerucut pandang petani: jarak <= range dan cos θ >= cos(fov). Uji penghalang dilakukan di JS (grid tile).
     */
    export function farmer_in_cone(fx: number, fy: number, dx: number, dy: number, px: number, py: number, range: number, fov_deg: number): boolean;

    /**
     * Soal untuk `id` dan `seed`: JSON {t, q, h, n}. Kunci jawaban tidak ikut dikirim.
     */
    export function make_puzzle(id: string, seed: number): string;

    export function river_step(vx: number, vy: number, wx: number, wy: number, in_water: boolean): Float64Array;

    /**
     * Arah laser untuk ditampilkan setelah server memverifikasi lantai 2.
     */
    export function tower_beam(): string;

    export function tower_check(floor: number, answers_json: string): boolean;

    export function tower_problem(floor: number): string;

    export function vec_dot(ax: number, ay: number, bx: number, by: number): number;

    export function vec_norm(x: number, y: number): number;

    export function vec_project(ux: number, uy: number, ax: number, ay: number): Float64Array;

    export function vec_slide(vx: number, vy: number, nx: number, ny: number): Float64Array;

    export function vec_unit(x: number, y: number): Float64Array;

}
declare type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

declare interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly chase_dir: (a: number, b: number, c: number, d: number) => [number, number];
    readonly check_puzzle: (a: number, b: number, c: number, d: number, e: number) => number;
    readonly farmer_in_cone: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number) => number;
    readonly make_puzzle: (a: number, b: number, c: number) => [number, number];
    readonly river_step: (a: number, b: number, c: number, d: number, e: number) => [number, number];
    readonly tower_beam: () => [number, number];
    readonly tower_check: (a: number, b: number, c: number) => number;
    readonly tower_problem: (a: number) => [number, number];
    readonly vec_dot: (a: number, b: number, c: number, d: number) => number;
    readonly vec_norm: (a: number, b: number) => number;
    readonly vec_project: (a: number, b: number, c: number, d: number) => [number, number];
    readonly vec_slide: (a: number, b: number, c: number, d: number) => [number, number];
    readonly vec_unit: (a: number, b: number) => [number, number];
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_start: () => void;
}

declare type SyncInitInput = BufferSource | WebAssembly.Module;

declare namespace wasm_bindgen {
    /**
     * Instantiates the given `module`, which can either be bytes or
     * a precompiled `WebAssembly.Module`.
     *
     * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
     *
     * @returns {InitOutput}
     */
    export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;
}

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
declare function wasm_bindgen (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
