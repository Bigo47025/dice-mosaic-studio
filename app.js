// Dice Mosaic Studio: wires the page to mosaic.js. Everything happens in the browser.
(function () {
  "use strict";
  var M = window.DiceMosaic;
  var $ = function (id) { return document.getElementById(id); };
  var state = { img: null, name: "mosaic", result: null };

  var fmtInt = function (n) { return Math.round(n).toLocaleString("en-US"); };
  var fmtUsd = function (n) { return "$" + Math.round(n).toLocaleString("en-US"); };
  var fmtIn = function (n) { return n.toFixed(1) + " in"; };

  // ---- Drawing a single die face (sprites are cached per code and size) ----
  var spriteCache = {};
  function sprite(code, S) {
    var key = code + S;
    if (spriteCache[key]) return spriteCache[key];
    var c = document.createElement("canvas"); c.width = c.height = S;
    var g = c.getContext("2d"), black = code[0] === "B", face = +code[1];
    var body = black ? "#161618" : "#f5f5f0", pip = black ? "#f5f5f5" : "#141414";
    var r = Math.max(1, S / 6);
    g.fillStyle = body; g.strokeStyle = black ? "#464646" : "#969696"; g.lineWidth = 1;
    g.beginPath();
    if (g.roundRect) g.roundRect(0.5, 0.5, S - 1, S - 1, r); else g.rect(0.5, 0.5, S - 1, S - 1);
    g.fill(); g.stroke();
    g.fillStyle = pip;
    var pr = Math.max(0.8, S / 11);
    M.PIPS[face].forEach(function (p) {
      g.beginPath(); g.arc(S * (0.26 + 0.24 * p[0]), S * (0.26 + 0.24 * p[1]), pr, 0, Math.PI * 2); g.fill();
    });
    return (spriteCache[key] = c);
  }

  // ---- Photo -> one pixel per die ----
  function samplePixels(img, cols, rows) {
    // centre-crop to the grid's aspect ratio
    var target = cols / rows, sw = img.naturalWidth || img.width, sh = img.naturalHeight || img.height;
    var cw = sw, ch = sh;
    if (sw / sh > target) cw = sh * target; else ch = sw / target;
    var cx = (sw - cw) / 2, cy = (sh - ch) / 2;
    // shrink in two steps with a light blur so each die sees the average of its patch
    var big = document.createElement("canvas"); big.width = cols * 4; big.height = rows * 4;
    var bg = big.getContext("2d", { willReadFrequently: true });
    if ("filter" in bg) bg.filter = "blur(2.2px)";
    bg.imageSmoothingQuality = "high";
    bg.drawImage(img, cx, cy, cw, ch, 0, 0, big.width, big.height);
    var small = document.createElement("canvas"); small.width = cols; small.height = rows;
    var sg = small.getContext("2d", { willReadFrequently: true });
    sg.imageSmoothingQuality = "high";
    sg.drawImage(big, 0, 0, cols, rows);
    return sg.getImageData(0, 0, cols, rows).data;
  }

  function gridRows(cols) {
    var img = state.img; if (!img) return 0;
    var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
    return Math.max(8, Math.min(400, Math.round(cols * h / w)));
  }

  function render() {
    if (!state.img) return;
    var cols = +$("cols").value, rows = gridRows(cols), mode = $("mode").value, dieMm = +$("dieMm").value;
    $("colsOut").textContent = cols;
    $("contrastOut").textContent = $("contrast").value;
    $("gridInfo").textContent = cols + " × " + rows + " = " + fmtInt(cols * rows) + " dice (rows follow your photo's shape)";

    var px = samplePixels(state.img, cols, rows);
    var res = M.computeGrid(px, cols, rows, { mode: mode, contrast: +$("contrast").value / 100, invert: $("invert").checked });
    state.result = res;

    var S = Math.max(4, Math.min(16, Math.floor(900 / cols)));
    var cv = $("preview"); cv.width = cols * S; cv.height = rows * S;
    var g = cv.getContext("2d");
    g.fillStyle = "#3c2814"; g.fillRect(0, 0, cv.width, cv.height);
    for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) g.drawImage(sprite(res.grid[y][x], S), x * S, y * S);
    $("preview").parentElement.parentElement.classList.add("has");

    showStats(res, dieMm);
  }

  function showStats(res, dieMm) {
    var st = M.countFaces(res.grid, res.mode), size = M.finishedSize(res.cols, res.rows, dieMm);
    $("results").hidden = false;
    $("sTotal").textContent = fmtInt(st.total);
    $("sSplit").textContent = fmtInt(st.black) + " black · " + fmtInt(st.white) + " white";
    $("sSize").textContent = fmtIn(size.dice.wIn) + " × " + fmtIn(size.dice.hIn);
    $("sSizeCm").textContent = size.dice.wCm.toFixed(0) + " × " + size.dice.hCm.toFixed(0) + " cm";
    $("sGap").textContent = fmtIn(size.withGaps.wIn) + " × " + fmtIn(size.withGaps.hIn);
    $("sGapCm").textContent = size.withGaps.wCm.toFixed(0) + " × " + size.withGaps.hCm.toFixed(0) + " cm";

    var rows = "<tr><th>Face</th><th>Dice</th><th>+3% spares</th></tr>";
    M.LEVELS[res.mode].forEach(function (c) {
      rows += "<tr><td>" + c + "</td><td>" + fmtInt(st.counts[c]) + "</td><td>" + fmtInt(Math.ceil(st.counts[c] * 1.03)) + "</td></tr>";
    });
    rows += "<tr class=\"total\"><td>Total</td><td>" + fmtInt(st.total) + "</td><td>" + fmtInt(Math.ceil(st.black * 1.03) + Math.ceil(st.white * 1.03)) + "</td></tr>";
    $("countTable").innerHTML = rows;

    var opts = M.costOptions(st, dieMm), mat = M.materialsCost(res.cols, res.rows, dieMm), html = "<tr><th>Option (dice only)</th><th>Estimate</th></tr>";
    opts.forEach(function (o) {
      var est = o.low === o.high ? fmtUsd(o.low) : fmtUsd(o.low) + " to " + fmtUsd(o.high);
      html += "<tr><td>" + o.name + "<br><span class=\"sub\">" + o.note + "</span></td><td>" + est + "</td></tr>";
    });
    html += "<tr><td>Board, glue, frame and finish<br><span class=\"sub\">" + mat.sheets + " sheet(s) of 3/4 in plywood, wood glue, and a frame allowance</span></td><td>about " + fmtUsd(mat.total) + "</td></tr>";
    $("costTable").innerHTML = html;
    $("matLine").textContent = "";
  }

  // ---- Loading photos ----
  function loadFromUrl(url, name) {
    var img = new Image();
    img.onload = function () { state.img = img; state.name = name; render(); };
    img.onerror = function () { alert("Could not load that image."); };
    img.src = url;
  }
  function loadFile(file) {
    if (!file) return;
    var url = URL.createObjectURL(file);
    loadFromUrl(url, file.name.replace(/\.[^.]+$/, "") || "mosaic");
  }

  function download(name, blob) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  $("file").addEventListener("change", function (e) { loadFile(e.target.files[0]); });
  var drop = $("drop");
  ["dragenter", "dragover"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("over"); }); });
  ["dragleave", "drop"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("over"); }); });
  drop.addEventListener("drop", function (e) { loadFile(e.dataTransfer.files[0]); });

  $("samples").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-src]"); if (!b) return;
    loadFromUrl(b.dataset.src, b.dataset.src.split("/").pop().replace(/\.[^.]+$/, ""));
  });
  ["cols", "dieMm", "mode", "contrast", "invert"].forEach(function (id) { $(id).addEventListener("input", render); });

  $("dlCsv").addEventListener("click", function () {
    if (!state.result) return alert("Choose a photo first.");
    download(state.name + "_" + state.result.mode + "_grid.csv", new Blob([M.gridToCsv(state.result.grid)], { type: "text/csv" }));
  });
  $("dlPng").addEventListener("click", function () {
    if (!state.result) return alert("Choose a photo first.");
    $("preview").toBlob(function (b) { download(state.name + "_" + state.result.mode + "_preview.png", b); });
  });

  window.__diceStudio = { state: state, render: render };
})();
