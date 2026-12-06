/* Dice Mosaic Studio: core math (no DOM, so it also runs in Node for tests).
 *
 * Input : RGBA pixels already shrunk to cols x rows (one pixel per die).
 * Output: a grid of face codes such as "B3" (black die, 3 pips) or "W5" (white die, 5 pips).
 *
 * Codes, dark to light:
 *   bw12  : B1 B2 B3 B4 B5 B6 W6 W5 W4 W3 W2 W1   (12 tones)
 *   black6: B1 B2 B3 B4 B5 B6                      (black dice only, 6 tones)
 * B# = black die showing # white pips.  W# = white die showing # black pips.
 */
(function (root) {
  "use strict";

  var LEVELS = {
    bw12: ["B1", "B2", "B3", "B4", "B5", "B6", "W6", "W5", "W4", "W3", "W2", "W1"],
    black6: ["B1", "B2", "B3", "B4", "B5", "B6"]
  };

  var PIPS = {
    1: [[1, 1]],
    2: [[0, 0], [2, 2]],
    3: [[0, 0], [1, 1], [2, 2]],
    4: [[0, 0], [2, 0], [0, 2], [2, 2]],
    5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]],
    6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]]
  };

  function percentile(sorted, p) {
    var i = (sorted.length - 1) * p / 100, lo = Math.floor(i), hi = Math.ceil(i);
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo);
  }

  // Separable Gaussian blur on a w x h float grid (edges are clamped).
  function gaussianBlur(src, w, h, sigma) {
    var r = Math.max(1, Math.ceil(sigma * 3)), k = [], sum = 0, i, x, y, j;
    for (i = -r; i <= r; i++) { var v = Math.exp(-(i * i) / (2 * sigma * sigma)); k.push(v); sum += v; }
    for (i = 0; i < k.length; i++) k[i] /= sum;
    var tmp = new Float64Array(w * h), out = new Float64Array(w * h);
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      var a = 0;
      for (j = -r; j <= r; j++) a += src[y * w + Math.min(w - 1, Math.max(0, x + j))] * k[j + r];
      tmp[y * w + x] = a;
    }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      var b = 0;
      for (j = -r; j <= r; j++) b += tmp[Math.min(h - 1, Math.max(0, y + j)) * w + x] * k[j + r];
      out[y * w + x] = b;
    }
    return out;
  }

  /**
   * rgba: Uint8ClampedArray (cols*rows*4).  opts: {mode, contrast (0..1, default .35), invert}
   * returns {grid: string[rows][cols], cols, rows}
   */
  function computeGrid(rgba, cols, rows, opts) {
    opts = opts || {};
    var mode = opts.mode === "black6" ? "black6" : "bw12";
    var boost = opts.contrast == null ? 0.35 : opts.contrast;
    var levels = LEVELS[mode], n = levels.length, N = cols * rows, i;

    var g0 = new Float64Array(N);
    for (i = 0; i < N; i++) {
      g0[i] = (0.299 * rgba[i * 4] + 0.587 * rgba[i * 4 + 1] + 0.114 * rgba[i * 4 + 2]) / 255;
    }
    var sorted = Array.prototype.slice.call(g0).sort(function (a, b) { return a - b; });
    var lo = percentile(sorted, 2), hi = percentile(sorted, 99.7);
    if (hi - lo < 1e-6) hi = lo + 1e-6;
    var gray = new Float64Array(N);
    for (i = 0; i < N; i++) gray[i] = Math.min(1, Math.max(0, (g0[i] - lo) / (hi - lo)));

    // local contrast boost (unsharp mask) so faces and edges survive at die scale
    var blur = gaussianBlur(gray, cols, rows, Math.max(1.5, Math.min(cols, rows) / 14));
    for (i = 0; i < N; i++) gray[i] = Math.min(1, Math.max(0, gray[i] + boost * (gray[i] - blur[i])));
    if (opts.invert) for (i = 0; i < N; i++) gray[i] = 1 - gray[i];

    // blend linear tone with rank (histogram) tone so the mid dice faces all get used
    var order = new Array(N);
    for (i = 0; i < N; i++) order[i] = i;
    order.sort(function (a, b) { return gray[a] - gray[b]; });
    var rank = new Float64Array(N);
    for (i = 0; i < N; i++) rank[order[i]] = N > 1 ? i / (N - 1) : 0;

    var grid = [], y, x;
    for (y = 0; y < rows; y++) {
      var row = [];
      for (x = 0; x < cols; x++) {
        var k = y * cols + x, t = 0.55 * rank[k] + 0.45 * gray[k];
        row.push(levels[Math.round(t * (n - 1))]);
      }
      grid.push(row);
    }
    return { grid: grid, cols: cols, rows: rows, mode: mode };
  }

  function countFaces(grid, mode) {
    var counts = {}, black = 0, white = 0, total = 0;
    LEVELS[mode].forEach(function (c) { counts[c] = 0; });
    grid.forEach(function (row) { row.forEach(function (c) {
      counts[c] = (counts[c] || 0) + 1; total++;
      if (c[0] === "B") black++; else white++;
    }); });
    return { counts: counts, black: black, white: white, total: total };
  }

  function gridToCsv(grid) {
    var cols = grid[0].length, head = ["row\\col"], y, x, lines;
    for (x = 1; x <= cols; x++) head.push(x);
    lines = [head.join(",")];
    for (y = 0; y < grid.length; y++) lines.push([y + 1].concat(grid[y]).join(","));
    return lines.join("\n") + "\n";
  }

  var MM_PER_IN = 25.4, GAP_IN = 1 / 16;

  function finishedSize(cols, rows, dieMm) {
    var dieIn = dieMm / MM_PER_IN;
    var wIn = cols * dieIn, hIn = rows * dieIn;
    var wGap = cols * (dieIn + GAP_IN), hGap = rows * (dieIn + GAP_IN);
    return {
      dice: { wIn: wIn, hIn: hIn, wCm: cols * dieMm / 10, hCm: rows * dieMm / 10 },
      withGaps: { wIn: wGap, hIn: hGap, wCm: wGap * 2.54, hCm: hGap * 2.54 }
    };
  }

  // ---- Rough cost estimates (Dec 2026 listings; prices change; shipping and tax extra) ----
  var SPARE = 1.03;
  function ceilDiv(a, b) { return Math.ceil(a / b); }

  function costOptions(stats, dieMm) {
    var black = Math.ceil(stats.black * SPARE), white = Math.ceil(stats.white * SPARE), total = black + white;
    var opts = [];
    if (dieMm === 12) {
      var unit = total >= 10000 ? 0.02 : 0.03;
      opts.push({
        id: "A", name: "Budget factory 12 mm",
        note: "Bulk factory listing, $0.03 each ($0.02 at 10,000+). Black dice must be requested. Freight is extra and is estimated at $0.015 to $0.025 per die.",
        low: total * unit + total * 0.015, high: total * unit + total * 0.025
      });
      var packs = ceilDiv(black, 100) + ceilDiv(white, 100);
      opts.push({
        id: "C", name: "Nicer 12 mm (US retail packs of 100)",
        note: "$26.24 per 100 dice. White assumed to cost the same as black.",
        low: packs * 26.24, high: packs * 26.24
      });
    } else {
      var bPacks = ceilDiv(black, 500);
      var whiteUnit = white >= 1000 ? 0.12 : 0.15;
      opts.push({
        id: "B", name: "Value 16 mm (US)",
        note: "Black 500-packs at $33.99, white at $0.12 each in lots of 1,000+ ($0.15 assumed below that).",
        low: bPacks * 33.99 + white * whiteUnit, high: bPacks * 33.99 + white * whiteUnit
      });
      var hb = ceilDiv(black, 1000) * 89.95, hw = ceilDiv(white, 1000) * 125.95;
      opts.push({
        id: "B2", name: "Single-vendor 16 mm",
        note: "Black 1,000 for $89.95 and white 1,000 for $125.95.",
        low: hb + hw, high: hb + hw
      });
    }
    return opts;
  }

  function materialsCost(cols, rows, dieMm) {
    var s = finishedSize(cols, rows, dieMm).withGaps;
    var sqft = s.wIn * s.hIn / 144, sheets = Math.max(1, Math.ceil(sqft / 32)); // 4 x 8 ft plywood
    var perimeter = 2 * (s.wIn + s.hIn);
    var frame = 30 + 0.1 * perimeter;
    var glue = 38.99;
    return { sheets: sheets, plywood: sheets * 63.4, glue: glue, frameFinish: frame, total: sheets * 63.4 + glue + frame };
  }

  var api = {
    LEVELS: LEVELS, PIPS: PIPS, computeGrid: computeGrid, countFaces: countFaces, gridToCsv: gridToCsv,
    finishedSize: finishedSize, costOptions: costOptions, materialsCost: materialsCost, gaussianBlur: gaussianBlur
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.DiceMosaic = api;
})(typeof window !== "undefined" ? window : globalThis);
