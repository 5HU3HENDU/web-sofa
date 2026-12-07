// View: draws the city on a canvas. All site data comes from ../data/sites.json via setData().
export let SITES = [];
export let DISTRICTS = [];
export function setData(data) {
  DISTRICTS = data.categories.map((c) => ({ name: c.name, col: c.layout.col, row: c.layout.row, tint: c.tint }));
  SITES = data.categories.flatMap((c) => c.sites.map((s) => ({
    id: s.id, name: s.name, cat: c.name, domain: s.domain, desc: s.description, shape: s.shape,
    brand: s.colors.brand, wall: s.colors.wall, trim: s.colors.trim, path: s.logo.path, mono: s.logo.text || s.name.trim()[0].toUpperCase()
  })));
  COLS = Math.max(...DISTRICTS.map((d) => d.col)) + 1;
  ROWS = Math.max(...DISTRICTS.map((d) => d.row)) + 1;
  MAPX = COLS * CW + (COLS + 1) * R3;
  MAPY = ROWS * CH + (ROWS + 1) * R3;
}

  
  export function logoSrc(s, color) {
    const fill = color || s.brand;
    const inner = s.path ? `<path d="${s.path}"/>` : `<text x="12" y="18.5" font-size="19" font-weight="700" text-anchor="middle" font-family="Arial,Helvetica,sans-serif">${(s.mono || "?").replace(/[<>&]/g, "")}</text>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${fill}">${inner}</svg>`;
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  }

  var CW = 17.4;
  var CH = 11.6;
  var R3 = 5;
  var LOT = 5.8;
  var COLS = 2, ROWS = 3;
  var REF_X = 2 * CW + 3 * R3, REF_Y = 3 * CH + 4 * R3;
  var MAPX = REF_X;
  var MAPY = REF_Y;
  var C = Math.SQRT1_2;
  function hex2rgb(h2) {
    if (h2.startsWith("rgb")) return (h2.match(/\d+/g) || ["128", "128", "128"]).slice(0, 3).map(Number);
    const v = h2.replace("#", "");
    return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)];
  }
  function shade(h2, f2) {
    const [r, g, b] = hex2rgb(h2);
    const m = (n) => Math.max(0, Math.min(255, Math.round(n * f2)));
    return `rgb(${m(r)},${m(g)},${m(b)})`;
  }
  function lum(h2) {
    const [r, g, b] = hex2rgb(h2);
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  }
  function rr2(g, x2, y, w2, h2, r) {
    g.beginPath();
    g.moveTo(x2 + r, y);
    g.arcTo(x2 + w2, y, x2 + w2, y + h2, r);
    g.arcTo(x2 + w2, y + h2, x2, y + h2, r);
    g.arcTo(x2, y + h2, x2, y, r);
    g.arcTo(x2, y, x2 + w2, y, r);
    g.closePath();
  }
  var seed = 7;
  function rnd() {
    seed = seed * 16807 % 2147483647;
    return (seed - 1) / 2147483646;
  }
  function buildSite(site, lx, ly) {
    const cx = lx + LOT / 2;
    const cy = ly + LOT / 2;
    const wc2 = site.wall;
    const roof = site.trim.length ? site.trim[0] : shade(wc2, 1.25);
    const stripe = site.trim.length > 1 ? site.trim : void 0;
    const base = shade(wc2, 0.82);
    const b = (x2, y, w2, d, z0, z1, c, rf, main) => ({ x: x2, y, w: w2, d, z0, z1, c, roof: rf, main, stripe: main ? stripe : void 0 });
    const boxes = [];
    let side = "y";
    switch (site.shape) {
      case "tower":
        boxes.push(b(cx - 1.5, cy - 1.5, 3, 3, 0, 1, base, roof));
        boxes.push(b(cx - 1.1, cy - 1.1, 2.2, 2.2, 1, 6.4, wc2, roof, true));
        boxes.push(b(cx - 0.08, cy - 0.08, 0.16, 0.16, 6.4, 7.5, "#9aa0a8", "#c9ced6"));
        break;
      case "wide":
        boxes.push(b(cx - 1.75, cy - 1.3, 3.5, 2.6, 0, 2.2, wc2, roof, true));
        boxes.push(b(cx - 0.6, cy - 0.5, 1.2, 1, 2.2, 3.1, base, roof));
        break;
      case "stepped":
        boxes.push(b(cx - 1.6, cy - 1.6, 3.2, 3.2, 0, 2.2, wc2, roof, true));
        boxes.push(b(cx - 1.2, cy - 1.2, 2.4, 2.4, 2.2, 3.8, shade(wc2, 0.95), roof));
        boxes.push(b(cx - 0.8, cy - 0.8, 1.6, 1.6, 3.8, 5.3, shade(wc2, 0.9), roof));
        break;
      case "twin":
        boxes.push(b(cx - 1.65, cy - 1.3, 1.3, 2.6, 0, 5.4, wc2, roof, true));
        boxes.push(b(cx + 0.35, cy - 1.3, 1.3, 2.6, 0, 4.2, shade(wc2, 0.92), roof));
        boxes.push(b(cx - 0.35, cy - 0.7, 0.7, 1.4, 2, 3, base, roof));
        break;
      case "slab":
        boxes.push(b(cx - 1.5, cy - 1.5, 3, 3, 0, 1, base, roof));
        boxes.push(b(cx - 0.95, cy - 1.5, 1.9, 3, 1, 6.2, wc2, roof, true));
        break;
      case "L":
        boxes.push(b(cx - 1.7, cy - 1.7, 3.4, 1.7, 0, 3, wc2, roof, true));
        boxes.push(b(cx - 1.7, cy, 1.7, 1.7, 0, 2, shade(wc2, 0.92), roof));
        side = "x";
        break;
      case "campus":
        boxes.push(b(cx - 1.7, cy - 0.5, 1.8, 1.8, 0, 2.6, wc2, roof, true));
        boxes.push(b(cx + 0.4, cy - 1.7, 1.4, 1.4, 0, 1.8, shade(wc2, 0.9), roof));
        boxes.push(b(cx + 0.5, cy + 0.1, 1.4, 1.4, 0, 2.2, shade(wc2, 0.95), roof));
        break;
      default:
        boxes.push(b(cx - 1.3, cy - 1.3, 2.6, 2.6, 0, 3.2, wc2, roof, true));
        boxes.push(b(cx - 0.8, cy - 0.8, 1.6, 1.6, 3.2, 4.3, shade(wc2, 0.9), roof));
    }
    const top = Math.max(...boxes.map((q2) => q2.z1));
    return { boxes, top, cx, cy, side };
  }
  export function createCity(canvas, onSelect) {
    const g = canvas.getContext("2d");
    let W3 = 300, H2 = 400, dpr = 1;
    let pitch = 50 * Math.PI / 180;
    const cam = { cx: MAPX / 2, cy: MAPY / 2, s: 8 };
    let fit = 8;
    let cover = 8;
    let fly = null;
    const NAME_FONT = '"Fredoka", "Baloo 2", "Trebuchet MS", system-ui, sans-serif';
    let hover = null;
    let namesOn = true;
    let selected = null;
    let polys = [];
    let raf = 0;
    let alive = true;
    let last = performance.now();
    const logos = {};
    const plate = {};
    const logoOf = {};
    SITES.forEach((s) => {
      const im = new Image();
      im.src = logoSrc(s);
      logos[s.id] = im;
      plate[s.id] = lum(s.brand) > 0.6 ? "#1b1b1b" : "#ffffff";
      logoOf[s.id] = im;
    });
    const statics = [];
    const info = {};
    const cellOf = (col, row) => ({ x: R3 + col * (CW + R3), y: R3 + row * (CH + R3) });
    const bySlot = {};
    SITES.forEach((s) => {
      const di = DISTRICTS.findIndex((d) => d.name === s.cat);
      const n = bySlot[s.cat] = (bySlot[s.cat] ?? -1) + 1;
      const cell = cellOf(DISTRICTS[di].col, DISTRICTS[di].row);
      const lx = cell.x + n % 3 * LOT;
      const ly = cell.y + Math.floor(n / 3) * LOT;
      const r = buildSite(s, lx, ly);
      info[s.id] = { cx: r.cx, cy: r.cy, top: r.top, name: s.name, side: r.side, site: s };
      r.boxes.forEach((bx) => statics.push({ key: 0, boxes: [bx], site: s.id }));
    });
    DISTRICTS.forEach((d, di) => {
      const cell = cellOf(d.col, d.row);
      if (d.name === "Park") {
        for (let i = 0; i < 16; i++) {
          const x2 = cell.x + 1 + rnd() * (CW - 2);
          const y = cell.y + 1 + rnd() * (CH - 2);
          if (Math.hypot(x2 - (cell.x + CW / 2), y - (cell.y + CH / 2)) < 2.3) continue;
          statics.push({ key: 0, tree: { x: x2, y, r: 0.55 + rnd() * 0.35 } });
        }
        return;
      }
      const used = bySlot[d.name] + 1;
      for (let n = used; n < 6; n++) {
        const lx = cell.x + n % 3 * LOT;
        const ly = cell.y + Math.floor(n / 3) * LOT;
        statics.push({ key: 0, tree: { x: lx + 1.2, y: ly + 1.4, r: 0.8 } });
        statics.push({ key: 0, tree: { x: lx + 3, y: ly + 2.6, r: 0.65 } });
      }
      void di;
    });
    DISTRICTS.forEach((d) => {
      if (d.name === "Park") return;
      const cell = cellOf(d.col, d.row);
      [[0.35, 0.35], [CW - 0.35, 0.35], [0.35, CH - 0.35], [CW - 0.35, CH - 0.35]].forEach(([dx, dy]) => statics.push({ key: 0, tree: { x: cell.x + dx, y: cell.y + dy, r: 0.4 } }));
    });
    const carCols = ["#e63946", "#f4a261", "#2a9d8f", "#457b9d", "#f1faee", "#ffd166", "#9b5de5", "#222222"];
    const cars = [];
    for (let i = 0; i < 12 + COLS * ROWS * 3; i++) {
      const axis = i % 2 ? "x" : "y";
      const dir = rnd() < 0.5 ? 1 : -1;
      const roadIdx = axis === "x" ? Math.floor(rnd() * (ROWS + 1)) : Math.floor(rnd() * (COLS + 1));
      const centre = axis === "x" ? roadIdx * (CH + R3) + R3 / 2 : roadIdx * (CW + R3) + R3 / 2;
      cars.push({ axis, lane: centre + dir * 0.5, t: rnd() * (axis === "x" ? MAPX : MAPY), dir, v: 1.3 + rnd() * 1.4, c: carCols[i % carCols.length] });
    }
    const walkers = [];
    const shirts = ["#e76f51", "#264653", "#e9c46a", "#8ecae6", "#c77dff", "#2a9d8f"];
    const walkCells = DISTRICTS.map((d, i) => i).filter((i) => DISTRICTS[i].name !== "Park");
    for (let i = 0; i < 14 + walkCells.length * 3; i++) {
      walkers.push({ cell: walkCells[i % walkCells.length], t: rnd(), v: (0.012 + rnd() * 0.01) * (rnd() < 0.5 ? 1 : -1), c: i % 5 === 4 ? "#8d5a3b" : shirts[i % shirts.length], dog: i % 5 === 4 });
    }
    function walkerPos(w2) {
      const d = DISTRICTS[w2.cell];
      const cell = cellOf(d.col, d.row);
      const ins = w2.dog ? 0.7 : 0.3;
      const pw = CW - 2 * ins, ph = CH - 2 * ins;
      const per = 2 * (pw + ph);
      let p = (w2.t % 1 + 1) % 1 * per;
      let x2 = 0, y = 0;
      if (p < pw) {
        x2 = p;
        y = 0;
      } else if ((p -= pw) < ph) {
        x2 = pw;
        y = p;
      } else if ((p -= ph) < pw) {
        x2 = pw - p;
        y = ph;
      } else {
        p -= pw;
        x2 = 0;
        y = ph - p;
      }
      return { x: cell.x + ins + x2, y: cell.y + ins + y };
    }
    const sinP = () => Math.sin(pitch);
    const cosP = () => Math.cos(pitch);
    const isoX = (x2, y) => (x2 - y) * C;
    const isoY = (x2, y) => (x2 + y) * C * sinP();
    function P2(x2, y, z3) {
      const ox = isoX(cam.cx, cam.cy), oy = isoY(cam.cx, cam.cy);
      return [W3 / 2 + (isoX(x2, y) - ox) * cam.s, H2 / 2 + (isoY(x2, y) - oy - z3 * cosP()) * cam.s];
    }
    function groundAt(px, py) {
      const ox = isoX(cam.cx, cam.cy) + (px - W3 / 2) / cam.s;
      const oy = (isoY(cam.cx, cam.cy) + (py - H2 / 2) / cam.s) / sinP();
      return { x: ox * C + oy * C, y: -ox * C + oy * C };
    }
    function clampCam() {
      cam.cx = Math.max(0, Math.min(MAPX, cam.cx));
      cam.cy = Math.max(0, Math.min(MAPY, cam.cy));
    }
    function setFit() {
      const ex = (MAPX + MAPY) * C;
      const ey = (MAPX + MAPY) * C * sinP() + 8 * cosP();
      fit = Math.min(W3 / (ex * 1.04), H2 / (ey * 1.04));
      // opening zoom: one screen shows about a 2 x 3 district patch, whatever the viewport, however big the map
      const rx = (REF_X + REF_Y) * C;
      const ry = (REF_X + REF_Y) * C * sinP() + 8 * cosP();
      cover = Math.max(W3 / (rx * 1.04), H2 / (ry * 1.04));
    }
    function resetCam(animate) {
      setFit();
      const to = { cx: MAPX / 2, cy: MAPY / 2 + 1, s: cover };
      if (animate) startFly(to);
      else {
        cam.cx = to.cx;
        cam.cy = to.cy;
        cam.s = to.s;
      }
    }
    function startFly(to) {
      fly = { t0: performance.now(), dur: 650, from: { ...cam }, to };
    }
    function quad(pts, fill, stroke) {
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
      g.closePath();
      g.fillStyle = fill;
      g.fill();
      if (stroke) {
        g.strokeStyle = stroke;
        g.lineWidth = 1;
        g.stroke();
      }
    }
    function faceTransform(ox, oy, oz, ux, uy, uz, vx, vy, vz) {
      const O2 = P2(ox, oy, oz), U3 = P2(ox + ux, oy + uy, oz + uz), V2 = P2(ox + vx, oy + vy, oz + vz);
      g.setTransform((U3[0] - O2[0]) * dpr, (U3[1] - O2[1]) * dpr, (V2[0] - O2[0]) * dpr, (V2[1] - O2[1]) * dpr, O2[0] * dpr, O2[1] * dpr);
    }
    function resetT() {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function decorateFace(b, fw, fh, siteId, withSign, signOnly) {
      const light = lum(b.c) > 0.55;
      let px = fw * 0.78 > 1.9 ? 1.9 : fw * 0.78;
      let ph = px * 0.72;
      let sx = (fw - px) / 2;
      let sy = Math.max(0.5, (fh - ph) / 2);
      // names mode: lay out the name first, then fit the logo plate above it so they never overlap
      let nameLayout = null;
      if (withSign && siteId && namesOn) {
        const nm = info[siteId].name;
        const maxW = fw * 0.92;
        g.save();
        g.font = "600 1px " + NAME_FONT;
        const words = nm.split(" ");
        let lines = [nm];
        let fs2 = Math.min(0.95, maxW / g.measureText(nm).width);
        if (fs2 < 0.6 && words.length > 1) {
          let best = null;
          for (let k = 1; k < words.length; k++) {
            const a = words.slice(0, k).join(" "), c = words.slice(k).join(" ");
            const wmax = Math.max(g.measureText(a).width, g.measureText(c).width);
            if (!best || wmax < best.w) best = { w: wmax, l: [a, c] };
          }
          lines = best.l;
          fs2 = Math.min(0.95, maxW / best.w);
        }
        g.restore();
        // text may take at most 40% of the wall height
        const maxBand = fh * 0.4;
        let band = lines.length * fs2 * 1.1 + 0.1;
        if (band > maxBand) { fs2 *= maxBand / band; band = maxBand; }
        const top = 0.3, gap = 0.12;
        const availH = fh - band - gap - top - 0.08;
        if (availH < ph) { ph = Math.max(0.3, availH); px = Math.min(px, ph / 0.72); ph = px * 0.72; }
        sx = (fw - px) / 2;
        sy = top + Math.max(0, (availH - ph) / 2);
        nameLayout = { lines, fs2, ty: sy + ph + gap };
        if (window.__faceLog) window.__faceLog.push({ id: siteId, fw, fh, sy, ph, ty: nameLayout.ty, bottom: nameLayout.ty + lines.length * fs2 * 1.1, fs: fs2, lines: lines.length });
      }
      if (!signOnly) {
      const cols = Math.floor((fw - 0.3) / 0.55);
      const rows = Math.floor((fh - 0.5) / 0.7);
      g.fillStyle = light ? "rgba(20,40,70,0.22)" : "rgba(255,255,255,0.24)";
      const gx = (fw - cols * 0.55 + 0.27) / 2;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const wx = gx + c * 0.55, wy = 0.55 + r * 0.7;
          if (withSign && wx + 0.28 > sx - 0.05 && wx < sx + px + 0.05 && wy + 0.38 > sy - 0.05 && wy < sy + ph + 0.05) continue;
          g.fillRect(wx, wy, 0.28, 0.38);
        }
      }
      if (b.stripe) {
        const n = b.stripe.length;
        for (let i = 0; i < n; i++) {
          g.fillStyle = b.stripe[i];
          g.fillRect(0, 0.1 + i * 0.13, fw, 0.13);
        }
      }
      }
      if (nameLayout) {
        const { lines, fs2, ty } = nameLayout;
        if (fs2 * cam.s >= 4) {
          g.save();
          g.textAlign = "center";
          g.textBaseline = "top";
          g.fillStyle = light ? "#16181d" : "#ffffff";
          g.font = "600 " + fs2 + "px " + NAME_FONT;
          if (signOnly) {
            // overlay pass: outline in the wall colour so the name stays readable over a neighbour
            g.lineJoin = "round";
            g.lineWidth = Math.max(0.12, 2.5 / cam.s);
            g.strokeStyle = b.c;
            lines.forEach((ln, li) => g.strokeText(ln, fw / 2, ty + li * fs2 * 1.1));
          }
          lines.forEach((ln, li) => g.fillText(ln, fw / 2, ty + li * fs2 * 1.1));
          g.restore();
        }
      }
      if (withSign && siteId) {
        const s = info[siteId].site;
        g.fillStyle = plate[siteId];
        rr2(g, sx, sy, px, ph, 0.1);
        g.fill();
        g.lineWidth = 0.05;
        g.strokeStyle = s.brand;
        g.stroke();
        const im = logoOf[siteId];
        if (im.complete && im.naturalWidth > 0) {
          const sz = Math.min(px, ph) - 0.3;
          g.drawImage(im, sx + (px - sz) / 2, sy + (ph - sz) / 2, sz, sz);
        }
      }
    }
    let signs = [];
    function drawBox(b, siteId) {
      const { x: x2, y, w: w2, d, z0, z1 } = b;
      const left = [P2(x2, y + d, z0), P2(x2 + w2, y + d, z0), P2(x2 + w2, y + d, z1), P2(x2, y + d, z1)];
      const right = [P2(x2 + w2, y + d, z0), P2(x2 + w2, y, z0), P2(x2 + w2, y, z1), P2(x2 + w2, y + d, z1)];
      const top = [P2(x2, y, z1), P2(x2 + w2, y, z1), P2(x2 + w2, y + d, z1), P2(x2, y + d, z1)];
      const edge = "rgba(0,0,0,0.22)";
      quad(left, shade(b.c, 1), edge);
      quad(right, shade(b.c, 0.74), edge);
      quad(top, b.roof.startsWith("#") ? shade(b.roof, 1) : b.roof, edge);
      const fh = z1 - z0;
      const side = siteId ? info[siteId].side : "y";
      if (w2 * s2() > 5 && fh * s2() > 5) {
        g.save();
        faceTransform(x2, y + d, z1, 1, 0, 0, 0, 0, -1);
        decorateFace(b, w2, fh, siteId, !!b.main && side === "y");
        g.restore();
        if (b.main && siteId && side === "y") signs.push({ b, fw: w2, fh, siteId, face: "y" });
        g.save();
        faceTransform(x2 + w2, y + d, z1, 0, -1, 0, 0, 0, -1);
        g.globalAlpha = 1;
        decorateFace(b, d, fh, siteId, !!b.main && side === "x");
        g.restore();
        if (b.main && siteId && side === "x") signs.push({ b, fw: d, fh, siteId, face: "x" });
        g.save();
        resetT();
        g.restore();
      }
      resetT();
      if (siteId) {
        polys.push({ id: siteId, pts: left });
        polys.push({ id: siteId, pts: right });
        polys.push({ id: siteId, pts: top });
      }
    }
    function s2() {
      return cam.s;
    }
    function drawTree(t) {
      const b = P2(t.x, t.y, 0);
      const top = P2(t.x, t.y, 0.5 + t.r);
      g.strokeStyle = "#7a5230";
      g.lineWidth = Math.max(1.5, cam.s * 0.14);
      g.beginPath();
      g.moveTo(b[0], b[1]);
      g.lineTo(top[0], top[1]);
      g.stroke();
      const rad = t.r * cam.s;
      g.fillStyle = "#3f8f4a";
      g.beginPath();
      g.arc(top[0], top[1] - rad * 0.2, rad, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#5bb264";
      g.beginPath();
      g.arc(top[0] - rad * 0.2, top[1] - rad * 0.45, rad * 0.65, 0, Math.PI * 2);
      g.fill();
    }
    function chip(x2, y, name, id2, size, alpha) {
      if (alpha <= 0.01) return;
      g.save();
      g.globalAlpha = alpha;
      g.font = `600 ${size}px system-ui, -apple-system, Segoe UI, sans-serif`;
      const tw = g.measureText(name).width;
      const ic2 = size + 4;
      const w2 = ic2 + tw + 20, h2 = ic2 + 10;
      let cx = x2 - w2 / 2;
      cx = Math.max(4, Math.min(W3 - w2 - 4, cx));
      const cy = Math.max(4, y - h2 - 8);
      g.shadowColor = "rgba(0,0,0,0.28)";
      g.shadowBlur = 8;
      g.shadowOffsetY = 2;
      g.fillStyle = "#fff";
      rr2(g, cx, cy, w2, h2, h2 / 2);
      g.fill();
      g.shadowColor = "transparent";
      g.beginPath();
      g.moveTo(x2 - 5, cy + h2 - 0.5);
      g.lineTo(x2, cy + h2 + 6);
      g.lineTo(x2 + 5, cy + h2 - 0.5);
      g.closePath();
      g.fill();
      const im = logoOf[id2];
      if (im.complete && im.naturalWidth > 0) g.drawImage(im, cx + 8, cy + (h2 - ic2) / 2, ic2, ic2);
      g.fillStyle = "#16181d";
      g.textBaseline = "middle";
      g.fillText(name, cx + 8 + ic2 + 5, cy + h2 / 2 + 0.5);
      g.restore();
    }
    function pill(x2, y, label, color, alpha) {
      if (alpha <= 0.01) return;
      g.save();
      g.globalAlpha = alpha;
      g.font = "700 12px system-ui, -apple-system, Segoe UI, sans-serif";
      const tw = g.measureText(label).width;
      const w2 = tw + 28, h2 = 24;
      g.fillStyle = "rgba(22,24,29,0.86)";
      rr2(g, x2 - w2 / 2, y - h2 / 2, w2, h2, 12);
      g.fill();
      g.fillStyle = color;
      g.beginPath();
      g.arc(x2 - w2 / 2 + 11, y, 4, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#fff";
      g.textBaseline = "middle";
      g.fillText(label, x2 - w2 / 2 + 19, y + 0.5);
      g.restore();
    }
    const smooth = (a, b, v) => {
      const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
      return t * t * (3 - 2 * t);
    };
    function drawGround() {
      quad([P2(-46, -46, 0), P2(MAPX + 46, -46, 0), P2(MAPX + 46, MAPY + 46, 0), P2(-46, MAPY + 46, 0)], "#efe2b4");
      quad([P2(-42, -42, 0), P2(MAPX + 42, -42, 0), P2(MAPX + 42, MAPY + 42, 0), P2(-42, MAPY + 42, 0)], "#c4dfa9");
      quad([P2(0, 0, 0), P2(MAPX, 0, 0), P2(MAPX, MAPY, 0), P2(0, MAPY, 0)], "#4b515b");
      g.save();
      g.strokeStyle = "#e9dca4";
      g.lineWidth = Math.max(1, cam.s * 0.07);
      g.setLineDash([cam.s * 0.8, cam.s * 0.7]);
      for (let r = 0; r < ROWS + 1; r++) {
        const yc2 = r * (CH + R3) + R3 / 2;
        const a = P2(0, yc2, 0), b = P2(MAPX, yc2, 0);
        g.beginPath();
        g.moveTo(a[0], a[1]);
        g.lineTo(b[0], b[1]);
        g.stroke();
      }
      for (let c = 0; c < COLS + 1; c++) {
        const xc2 = c * (CW + R3) + R3 / 2;
        const a = P2(xc2, 0, 0), b = P2(xc2, MAPY, 0);
        g.beginPath();
        g.moveTo(a[0], a[1]);
        g.lineTo(b[0], b[1]);
        g.stroke();
      }
      g.restore();
      DISTRICTS.forEach((d) => {
        const cell = cellOf(d.col, d.row);
        const pad = { x: cell.x, y: cell.y, w: CW, d: CH, z0: 0, z1: 0.14, c: d.tint, roof: d.tint };
        const l2 = [P2(pad.x, pad.y + CH, 0), P2(pad.x + CW, pad.y + CH, 0), P2(pad.x + CW, pad.y + CH, 0.14), P2(pad.x, pad.y + CH, 0.14)];
        const r = [P2(pad.x + CW, pad.y + CH, 0), P2(pad.x + CW, pad.y, 0), P2(pad.x + CW, pad.y, 0.14), P2(pad.x + CW, pad.y + CH, 0.14)];
        quad(l2, shade(d.tint, 0.85));
        quad(r, shade(d.tint, 0.7));
        quad([P2(pad.x, pad.y, 0.14), P2(pad.x + CW, pad.y, 0.14), P2(pad.x + CW, pad.y + CH, 0.14), P2(pad.x, pad.y + CH, 0.14)], d.tint);
        if (d.name === "Park") {
          const px = cell.x + CW / 2, py = cell.y + CH / 2;
          g.save();
          const O2 = P2(px, py, 0.14), U3 = P2(px + 1, py, 0.14), V2 = P2(px, py + 1, 0.14);
          g.setTransform((U3[0] - O2[0]) * dpr, (U3[1] - O2[1]) * dpr, (V2[0] - O2[0]) * dpr, (V2[1] - O2[1]) * dpr, O2[0] * dpr, O2[1] * dpr);
          g.fillStyle = "#e6dcc0";
          g.beginPath();
          g.arc(0, 0, 2.2, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = "#6cb6e8";
          g.beginPath();
          g.arc(0, 0, 1.8, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = "rgba(255,255,255,0.5)";
          g.beginPath();
          g.arc(-0.4, -0.3, 0.5, 0, Math.PI * 2);
          g.fill();
          g.restore();
        }
      });
    }
    // Living sky: drifting clouds with soft ground shadows, and flocks of birds. Screen-space, purely decorative.
    const clouds = Array.from({ length: 7 }, (_, i) => ({ x: (i * 0.173 + 0.05) % 1, y: ((i * 0.37) % 1), r: 40 + (i % 4) * 22, v: 6 + (i % 3) * 3 }));
    const birds = Array.from({ length: 9 }, (_, i) => ({ x: (i * 0.29) % 1, y: 0.1 + ((i * 0.23) % 0.5), v: 28 + (i % 3) * 8, ph: i * 1.7 }));
    function drawSky(now) {
      const t = now / 1000;
      clouds.forEach((c) => {
        const x = ((c.x * (W3 + 300) + t * c.v) % (W3 + 300)) - 150;
        const y = c.y * H2;
        g.fillStyle = "rgba(40,60,40,0.07)";
        g.beginPath();
        g.ellipse(x + 30, y + 40, c.r * 1.2, c.r * 0.45, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "rgba(255,255,255,0.42)";
        g.beginPath();
        g.ellipse(x, y, c.r, c.r * 0.38, 0, 0, Math.PI * 2);
        g.ellipse(x - c.r * 0.5, y + c.r * 0.08, c.r * 0.6, c.r * 0.28, 0, 0, Math.PI * 2);
        g.ellipse(x + c.r * 0.5, y + c.r * 0.06, c.r * 0.65, c.r * 0.3, 0, 0, Math.PI * 2);
        g.fill();
      });
      g.strokeStyle = "rgba(30,40,50,0.7)";
      g.lineWidth = 1.5;
      birds.forEach((b) => {
        const x = ((b.x * (W3 + 100) + t * b.v) % (W3 + 100)) - 50;
        const y = b.y * H2 + Math.sin(t * 0.8 + b.ph) * 12;
        const f = Math.sin(t * 9 + b.ph) * 4;
        g.beginPath();
        g.moveTo(x - 6, y - f);
        g.quadraticCurveTo(x - 2, y - 3, x, y);
        g.quadraticCurveTo(x + 2, y - 3, x + 6, y - f);
        g.stroke();
      });
    }
    function frame(now) {
      if (!alive) return;
      const dt3 = Math.min(0.05, (now - last) / 1e3);
      last = now;
      if (fly) {
        const t = Math.min(1, (now - fly.t0) / fly.dur);
        const e2 = t * t * (3 - 2 * t);
        cam.cx = fly.from.cx + (fly.to.cx - fly.from.cx) * e2;
        cam.cy = fly.from.cy + (fly.to.cy - fly.from.cy) * e2;
        cam.s = fly.from.s * Math.pow(fly.to.s / fly.from.s, e2);
        if (t >= 1) fly = null;
      }
      cars.forEach((c) => {
        c.t += c.dir * c.v * dt3;
        const L2 = (c.axis === "x" ? MAPX : MAPY) + 3;
        if (c.t > L2) c.t -= L2 + 3;
        else if (c.t < -3) c.t += L2 + 3;
      });
      walkers.forEach((w2) => {
        w2.t += w2.v * dt3 * (w2.dog ? 1.2 : 1);
      });
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W3, H2);
      g.fillStyle = "#7cc3e3";
      g.fillRect(0, 0, W3, H2);
      polys = [];
      signs = [];
      drawGround();
      const items = [];
      const keyOf = (x2, y, z3 = 0) => (x2 + y) * C + z3 * 1e-3;
      statics.forEach((it3) => {
        if (it3.boxes) {
          const b = it3.boxes[0];
          items.push({ key: keyOf(b.x + b.w / 2, b.y + b.d / 2, b.z0), boxes: it3.boxes, site: it3.site });
        } else if (it3.tree) items.push({ key: keyOf(it3.tree.x, it3.tree.y), tree: it3.tree });
      });
      cars.forEach((c) => {
        const along = 1.15, across = 0.55;
        const px = c.axis === "x" ? c.t : c.lane;
        const py = c.axis === "x" ? c.lane : c.t;
        const w2 = c.axis === "x" ? along : across, d = c.axis === "x" ? across : along;
        const cabW = c.axis === "x" ? 0.55 : 0.46, cabD = c.axis === "x" ? 0.46 : 0.55;
        items.push({
          key: keyOf(px, py, 0.05),
          boxes: [
            { x: px - w2 / 2, y: py - d / 2, w: w2, d, z0: 0.06, z1: 0.36, c: c.c, roof: c.c },
            { x: px - cabW / 2, y: py - cabD / 2, w: cabW, d: cabD, z0: 0.36, z1: 0.6, c: "#cfe3f2", roof: "#dcecf7" }
          ]
        });
      });
      walkers.forEach((w2) => {
        const p = walkerPos(w2);
        if (w2.dog) items.push({ key: keyOf(p.x, p.y), boxes: [{ x: p.x - 0.2, y: p.y - 0.1, w: 0.4, d: 0.2, z0: 0.14, z1: 0.38, c: w2.c, roof: w2.c }, { x: p.x + 0.12, y: p.y - 0.08, w: 0.16, d: 0.16, z0: 0.3, z1: 0.5, c: w2.c, roof: w2.c }] });
        else items.push({ key: keyOf(p.x, p.y), person: { x: p.x, y: p.y, c: w2.c } });
      });
      items.sort((a, b) => a.key - b.key);
      drawSky(now); // behind buildings so clouds never cover names or logos
      items.forEach((it3) => {
        if (it3.tree) drawTree(it3.tree);
        else if (it3.person) {
          const { x: x2, y, c } = it3.person;
          drawBox({ x: x2 - 0.11, y: y - 0.11, w: 0.22, d: 0.22, z0: 0.1, z1: 0.55, c, roof: c });
          const h2 = P2(x2, y, 0.72);
          g.fillStyle = "#f0c8a0";
          g.beginPath();
          g.arc(h2[0], h2[1], Math.max(1.2, cam.s * 0.11), 0, Math.PI * 2);
          g.fill();
        } else if (it3.boxes) it3.boxes.forEach((b) => drawBox(b, it3.site));
      });
      // signs are drawn again on top so no neighbour, tree or car can hide a name or logo
      signs.forEach((q) => {
        const { x: x2, y, w: w2, d, z1 } = q.b;
        g.save();
        if (q.face === "y") faceTransform(x2, y + d, z1, 1, 0, 0, 0, 0, -1);
        else faceTransform(x2 + w2, y + d, z1, 0, -1, 0, 0, 0, -1);
        decorateFace(q.b, q.fw, q.fh, q.siteId, true, true);
        g.restore();
      });
      signs = [];
      resetT();
      const hl2 = (id2, alpha) => {
        if (!id2) return;
        g.fillStyle = `rgba(255,255,255,${alpha})`;
        polys.filter((p) => p.id === id2).forEach((p) => {
          g.beginPath();
          g.moveTo(p.pts[0][0], p.pts[0][1]);
          for (let i = 1; i < p.pts.length; i++) g.lineTo(p.pts[i][0], p.pts[i][1]);
          g.closePath();
          g.fill();
        });
      };
      hl2(selected, 0.3);
      if (hover !== selected) hl2(hover, 0.2);
      const ratio = cam.s / fit;
      const la2 = smooth(1.35, 1.8, cam.s / cover);
      const taken = new Set();
      SITES.forEach((s) => {
        const i = info[s.id];
        const a = P2(i.cx, i.cy, i.top + 0.2);
        if (a[0] < -60 || a[0] > W3 + 60 || a[1] < -20 || a[1] > H2 + 60) return;
        if (namesOn || s.id === hover) return;
        if (la2 > 0) {
          const bk = Math.floor(a[0] / 130) + "," + Math.floor(a[1] / 44);
          if (taken.has(bk)) return;
          taken.add(bk);
        }
        chip(a[0], a[1], s.name, s.id, 12, la2);
      });
      const da2 = 1 - smooth(1.25, 1.8, ratio);
      DISTRICTS.forEach((d, di) => {
        const cell = cellOf(d.col, d.row);
        const a = P2(cell.x + CW / 2, cell.y + CH / 2, 7.2);
        const col = d.name === "Park" ? "#7ccf5a" : "#ffd166";
        pill(a[0], a[1], d.name, col, da2);
        void di;
      });
      if (hover && !namesOn) {
        const i = info[hover];
        const a = P2(i.cx, i.cy, i.top + 0.2);
        chip(a[0], a[1], i.name, hover, 14, 1);
      }
      raf = requestAnimationFrame(frame);
    }
    function hit(px, py) {
      for (let i = polys.length - 1; i >= 0; i--) {
        const pts = polys[i].pts;
        let inside = false;
        for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[b][0], yj = pts[b][1];
          if (yi > py !== yj > py && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) return polys[i].id;
      }
      return null;
    }
    const ptrs = /* @__PURE__ */ new Map();
    let down = null;
    let pinch = 0;
    const pos = (e2) => {
      const r = canvas.getBoundingClientRect();
      return { x: e2.clientX - r.left, y: e2.clientY - r.top };
    };
    function zoomAt(f2, px, py) {
      const gp = groundAt(px, py);
      const ns2 = Math.max(fit * 0.85, Math.min(fit * 12, cam.s * f2));
      cam.s = ns2;
      const g2 = groundAt(px, py);
      cam.cx += gp.x - g2.x;
      cam.cy += gp.y - g2.y;
      clampCam();
    }
    function panBy(dx, dy) {
      const ox = isoX(cam.cx, cam.cy) - dx / cam.s;
      const oy = (isoY(cam.cx, cam.cy) - dy / cam.s) / sinP();
      cam.cx = ox * C + oy * C;
      cam.cy = -ox * C + oy * C;
      clampCam();
    }
    const onDown = (e2) => {
      fly = null;
      try {
        canvas.setPointerCapture(e2.pointerId);
      } catch (err) {
        void err;
      }
      ptrs.set(e2.pointerId, pos(e2));
      if (ptrs.size === 1) {
        const p = pos(e2);
        down = { x: p.x, y: p.y, t: performance.now(), moved: false };
      } else if (ptrs.size === 2) {
        const [a, b] = Array.from(ptrs.values());
        pinch = Math.hypot(a.x - b.x, a.y - b.y);
        if (down) down.moved = true;
      }
    };
    const onMove = (e2) => {
      const p = pos(e2);
      const prev = ptrs.get(e2.pointerId);
      if (!prev) {
        if (e2.pointerType === "mouse") {
          const h2 = hit(p.x, p.y);
          if (h2 !== hover) {
            hover = h2;
            canvas.style.cursor = h2 ? "pointer" : "grab";
          }
        }
        return;
      }
      ptrs.set(e2.pointerId, p);
      if (ptrs.size === 2) {
        const [a, b] = Array.from(ptrs.values());
        const dnow = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch > 0) zoomAt(dnow / pinch, (a.x + b.x) / 2, (a.y + b.y) / 2);
        pinch = dnow;
        return;
      }
      if (down) {
        if (!down.moved && Math.hypot(p.x - down.x, p.y - down.y) > 6) down.moved = true;
        if (down.moved) panBy(p.x - prev.x, p.y - prev.y);
      }
    };
    const onUp = (e2) => {
      const p = pos(e2);
      ptrs.delete(e2.pointerId);
      if (ptrs.size === 0 && down) {
        if (!down.moved && performance.now() - down.t < 700) {
          const id2 = hit(p.x, p.y);
          selected = id2;
          onSelect(id2);
        }
        down = null;
      }
      if (ptrs.size < 2) pinch = 0;
    };
    const onLeave = (e2) => {
      if (e2.pointerType === "mouse") hover = null;
    };
    const onWheel = (e2) => {
      e2.preventDefault();
      fly = null;
      const p = { x: e2.clientX - canvas.getBoundingClientRect().left, y: e2.clientY - canvas.getBoundingClientRect().top };
      zoomAt(Math.exp(-e2.deltaY * 15e-4), p.x, p.y);
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    canvas.style.touchAction = "none";
    canvas.style.cursor = "grab";
    function resize() {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const first = W3 === 300 && H2 === 400;
      W3 = Math.max(200, r.width);
      H2 = Math.max(200, r.height);
      canvas.width = Math.round(W3 * dpr);
      canvas.height = Math.round(H2 * dpr);
      const keep = cam.s / fit;
      setFit();
      if (first) resetCam(false);
      else cam.s = fit * keep;
    }
    resize();
    raf = requestAnimationFrame(frame);
    return {
      zoomBy(f2) {
        fly = null;
        zoomAt(f2, W3 / 2, H2 / 2);
      },
      reset() {
        setSelectedInner(null);
        resetCam(true);
      },
      setTilt(deg) {
        const keep = cam.s / fit;
        pitch = deg * Math.PI / 180;
        setFit();
        cam.s = fit * keep;
      },
      setNames(v) {
        namesOn = !!v;
      },
      focusDistrict(i) {
        const d = DISTRICTS[i];
        const cell = cellOf(d.col, d.row);
        startFly({ cx: cell.x + CW / 2, cy: cell.y + CH / 2 + 1.5, s: Math.max(fit * 3, cover * 1.9) });
      },
      setSelected(id2) {
        setSelectedInner(id2);
      },
      resize,
      destroy() {
        alive = false;
        cancelAnimationFrame(raf);
        canvas.removeEventListener("pointerdown", onDown);
        canvas.removeEventListener("pointermove", onMove);
        canvas.removeEventListener("pointerup", onUp);
        canvas.removeEventListener("pointercancel", onUp);
        canvas.removeEventListener("pointerleave", onLeave);
        canvas.removeEventListener("wheel", onWheel);
      }
    };
    function setSelectedInner(id2) {
      selected = id2;
    }
  }

