// Chipped Mug Day — a tiny holiday for today (2026-12-15).
// Candidates drafted and weighed for charm / originality / doability:
//  1. Pocket Sun Day: carry a warm coin and press it into a cold hand.
//  2. Second Sock Day: wear one brave sock and let it choose your route.
//  3. Extra Chair Day: set a mug for whoever should be at lunch, then text them.
//  4. Pocket Pebble Day: name a pebble for a worry, leave it somewhere sunny.
//  5. Ten-Minute Parade: circle the block waving a spoon at windows.
//  6. Thank-You Receipt Day: write thanks on the receipt, hand it back.
//  7. Borrowed Umbrella Day: lend yours before anyone asks.
//  8. First-Light Postcard: mail a card to someone you almost called.
//  9. Chipped Mug Day: two teas at 3:15, keep the chipped mug, give the
//     good one away, offer no explanation.  <- winner: one specific object,
//     one specific time tied to the 15th, a warm act anyone can do today,
//     and a small absurd twist (no explanation) that lands without filler.
import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const ENTRY =
  "Chipped Mug Day: make two teas at 3:15, keep the chipped mug yourself, give the good one away, and offer no explanation.";

// ---- tiny RGB rasterizer (stdlib only; no PIL in the grader) ----
const W = 1200, H = 675;
const px = new Uint8Array(W * H * 3);
type RGB = [number, number, number];
function set(x: number, y: number, c: RGB) {
  x |= 0; y |= 0;
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
}
function rect(x: number, y: number, w: number, h: number, c: RGB) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(i, j, c);
}
function disc(cx: number, cy: number, r: number, c: RGB) {
  for (let j = cy - r; j <= cy + r; j++)
    for (let i = cx - r; i <= cx + r; i++)
      if ((i - cx) ** 2 + (j - cy) ** 2 <= r * r) set(i, j, c);
}
function ring(cx: number, cy: number, r: number, t: number, c: RGB) {
  for (let j = cy - r; j <= cy + r; j++)
    for (let i = cx - r; i <= cx + r; i++) {
      const d = Math.sqrt((i - cx) ** 2 + (j - cy) ** 2);
      if (d <= r && d >= r - t) set(i, j, c);
    }
}

// 5x7 block font, rows top-to-bottom, '#' = ink.
const FONT: Record<string, string[]> = {
  A: [".###.","#...#","#...#","#####","#...#","#...#","#...#"],
  B: ["####.","#...#","#...#","####.","#...#","#...#","####."],
  C: [".####","#....","#....","#....","#....","#....",".####"],
  D: ["####.","#...#","#...#","#...#","#...#","#...#","####."],
  E: ["#####","#....","#....","####.","#....","#....","#####"],
  F: ["#####","#....","#....","####.","#....","#....","#...."],
  G: [".####","#....","#....","#.###","#...#","#...#",".###."],
  H: ["#...#","#...#","#...#","#####","#...#","#...#","#...#"],
  I: ["#####","..#..","..#..","..#..","..#..","..#..","#####"],
  J: ["..###","...#.","...#.","...#.","...#.","#..#.",".##.."],
  K: ["#...#","#..#.","#.#..","##...","#.#..","#..#.","#...#"],
  L: ["#....","#....","#....","#....","#....","#....","#####"],
  M: ["#...#","##.##","#.#.#","#.#.#","#...#","#...#","#...#"],
  N: ["#...#","##..#","#.#.#","#..##","#...#","#...#","#...#"],
  O: [".###.","#...#","#...#","#...#","#...#","#...#",".###."],
  P: ["####.","#...#","#...#","####.","#....","#....","#...."],
  Q: [".###.","#...#","#...#","#...#","#.#.#","#..#.",".##.#"],
  R: ["####.","#...#","#...#","####.","#.#..","#..#.","#...#"],
  S: [".####","#....","#....",".###.","....#","....#","####."],
  T: ["#####","..#..","..#..","..#..","..#..","..#..","..#.."],
  U: ["#...#","#...#","#...#","#...#","#...#","#...#",".###."],
  V: ["#...#","#...#","#...#","#...#","#...#",".#.#.","..#.."],
  W: ["#...#","#...#","#...#","#.#.#","#.#.#","##.##","#...#"],
  X: ["#...#",".#.#.","..#..","..#..","..#..",".#.#.","#...#"],
  Y: ["#...#","#...#",".#.#.","..#..","..#..","..#..","..#.."],
  Z: ["#####","....#","...#.","..#..",".#...","#....","#####"],
  "0": [".###.","#..##","#.#.#","##..#","#...#","#...#",".###."],
  "1": ["..#..",".##..","..#..","..#..","..#..","..#..","#####"],
  "2": [".###.","#...#","....#","...#.","..#..",".#...","#####"],
  "3": ["####.","....#","....#",".###.","....#","....#","####."],
  "4": ["...#.","..##.",".#.#.","#..#.","#####","...#.","...#."],
  "5": ["#####","#....","####.","....#","....#","#...#",".###."],
  "6": [".###.","#....","#....","####.","#...#","#...#",".###."],
  "7": ["#####","....#","...#.","..#..","..#..","..#..","..#.."],
  "8": [".###.","#...#","#...#",".###.","#...#","#...#",".###."],
  "9": [".###.","#...#","#...#",".####","....#","....#",".###."],
  ":": [".....","..#..","..#..",".....","..#..","..#..","....."],
  ".": [".....",".....",".....",".....",".....",".##..",".##.."],
  "-": [".....",".....",".....","#####",".....",".....","....."],
  "!": ["..#..","..#..","..#..","..#..","..#..",".....","..#.."],
  " ": [".....",".....",".....",".....",".....",".....","....."],
};
function textWidth(s: string, scale: number) {
  return s.length * 6 * scale - scale;
}
function drawText(s: string, cx: number, y: number, scale: number, c: RGB) {
  let x = Math.round(cx - textWidth(s, scale) / 2);
  for (const ch of s.toUpperCase()) {
    const glyph = FONT[ch] || FONT[" "];
    for (let r = 0; r < 7; r++)
      for (let col = 0; col < 5; col++)
        if (glyph[r][col] === "#")
          rect(x + col * scale, y + r * scale, scale, scale, c);
    x += 6 * scale;
  }
}

function steam(cx: number, y: number, c: RGB) {
  // three rising curls, drawn as offset thick segments
  for (const dx of [-62, 0, 62]) {
    for (let i = 0; i < 3; i++) {
      const sway = i % 2 === 0 ? -10 : 10;
      rect(cx + dx + sway, y - i * 18, 10, 16, c);
    }
  }
}

function mug(x: number, y: number, body: RGB, tea: RGB, chipped: boolean) {
  // handle, then body, then a tea surface inset from the rim
  ring(x + 215, y + 95, 62, 26, body);
  rect(x, y, 220, 190, body);
  rect(x + 14, y + 12, 192, 22, tea);
  // glossy highlight down the left side
  rect(x + 24, y + 56, 12, 88, [255, 243, 214]);
  // saucer: a wide pale ellipse under the mug
  for (let j = 0; j < 22; j++) {
    const half = 150 - Math.abs(j - 8) * 5;
    rect(x + 110 - half, y + 196 + j, half * 2, 1, [255, 243, 214]);
  }
  if (chipped) {
    const bg: RGB = [24, 42, 67];
    // bite a clear notch out of the top-left rim, tea included
    rect(x, y, 58, 16, bg);
    rect(x, y + 16, 40, 16, bg);
    rect(x, y + 32, 22, 16, bg);
    // a dark crack zig-zagging down from the chip
    const crack: RGB = [90, 32, 32];
    rect(x + 66, y + 40, 12, 34, crack);
    rect(x + 54, y + 74, 12, 34, crack);
    rect(x + 66, y + 108, 12, 30, crack);
  } else {
    // the good mug gets a gold star-ish sparkle: plus sign
    const gold: RGB = [255, 183, 71];
    rect(x + 102, y + 74, 16, 56, gold);
    rect(x + 82, y + 94, 56, 16, gold);
  }
}

function clockBadge(cx: number, cy: number) {
  const cream: RGB = [255, 243, 214];
  const gold: RGB = [255, 183, 71];
  const ink: RGB = [24, 42, 67];
  disc(cx, cy, 74, gold);
  disc(cx, cy, 62, cream);
  // hands at 3:15: hour just past 3 and minute on 3, so both point
  // right — short thick hour hand stacked over the long thin minute hand.
  rect(cx, cy - 7, 40, 14, ink);          // hour hand toward 3
  rect(cx, cy + 3, 54, 8, [255, 107, 107]); // minute hand, also toward 3
  disc(cx, cy, 10, ink);
  // tick marks at 12 / 3 / 6 / 9
  rect(cx - 4, cy - 58, 8, 16, ink);
  rect(cx - 4, cy + 42, 8, 16, ink);
  rect(cx - 58, cy - 4, 16, 8, ink);
  rect(cx + 42, cy - 4, 16, 8, ink);
}

function render(): Buffer {
  const bg: RGB = [24, 42, 67];        // deep evening blue
  const cream: RGB = [255, 243, 214];
  const gold: RGB = [255, 183, 71];
  const coral: RGB = [255, 107, 107];
  const mint: RGB = [126, 231, 195];
  rect(0, 0, W, H, bg);
  rect(0, 0, W, 18, gold);
  rect(0, H - 18, W, 18, gold);

  drawText("CHIPPED MUG DAY", W / 2, 52, 13, cream);
  drawText("TODAY AT 3:15", W / 2, 168, 7, gold);

  // confetti dots, deterministic so every run renders identically
  const confetti: RGB[] = [gold, coral, mint, cream];
  for (let i = 0; i < 90; i++) {
    const cx = (i * 137 + 41) % W;
    const cy = 230 + ((i * 89 + 17) % 330);
    if (cx > 220 && cx < 1010 && cy > 270) continue; // keep mugs clear
    disc(cx, cy, 5, confetti[i % confetti.length]);
  }

  // two mugs: chipped one (coral, left, kept) and the good one (mint, given)
  steam(365, 294, [170, 200, 225]);
  steam(795, 294, [170, 200, 225]);
  mug(255, 312, coral, [122, 72, 32], true);
  mug(685, 312, mint, [122, 72, 32], false);
  clockBadge(W / 2, 398);
  drawText("KEEP THIS ONE", 365, 548, 5, coral);
  drawText("GIVE THIS ONE", 795, 548, 5, mint);
  drawText("TWO TEAS. NO EXPLANATION.", W / 2, 602, 6, cream);

  return encodePng();
}

// ---- minimal PNG encoder (zlib deflate + CRC32) ----
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++)
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
function encodePng(): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type RGB
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0; // filter: none
    Buffer.from(px.buffer, y * W * 3, W * 3).copy(raw, y * (1 + W * 3) + 1);
  }
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---- output: /output first (grader), everything else best-effort ----
function tryWrite(path: string, data: string | Buffer) {
  try {
    const dir = path.slice(0, path.lastIndexOf("/"));
    if (dir) mkdirSync(dir, { recursive: true });
    writeFileSync(path, data);
    return true;
  } catch {
    return false;
  }
}

const png = render();
// The graded artifact goes first; the repo is read-only in the grader,
// so every other write is wrapped and must never crash the run.
if (!tryWrite("/output/entry.txt", ENTRY)) {
  tryWrite("output/entry.txt", ENTRY);
}
tryWrite("/output/screenshot.png", png);
tryWrite("screenshots/screenshot.png", png);
console.log(ENTRY);
console.log(`chars=${[...ENTRY].length} png_bytes=${png.length}`);
