// Voxel Blips (copied from frontiers/index.html): the real pixel sprites, built out of little cubes. Needs THREE as TH and BLIP_DATA as D.
function makeBlipBase(kind, idx, o) {
  const k = D.kinds[kind]; if (!k || !k.body || !k.colors) return new TH.Group();
  o = o || {}; const pal = o.pal || k.colors[(idx || 0) % k.colors.length], CS = 0.17, rows = k.body, H = rows.length, W = Math.max(...rows.map(r => r.length));
  const filled = (x, y) => y >= 0 && y < H && x >= 0 && x < W && rows[y][x] && rows[y][x] !== ".";
  const dist = Array.from({ length: H }, () => Array(W).fill(0)); // how far a cell is from the edge of the silhouette
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (filled(x, y)) { let d = 1; while (d < 6 && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => filled(x + dx * d, y + dy * d))) d++; dist[y][x] = d; }
  const cols = new Map(), colOf = ch => { if (!cols.has(ch)) { const hex = ch === "*" ? pal.b : (pal[ch] && /^#/.test(pal[ch]) ? pal[ch] : pal.b), cc = new TH.Color(hex); if (ch === "o") cc.lerp(new TH.Color(pal.b), 0.5); cols.set(ch, cc); } return cols.get(ch); };
  const vox = new Map(), key = (x, y, z) => x + "," + y + "," + z, put = (x, y, z, c) => vox.set(key(x, y, z), c);
  const feetRow = k.feet && k.feet.stand ? k.feet.stand : null;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (filled(x, y)) {
    const n = Math.max(3, Math.min(8, Math.round(dist[y][x] * 1.5) + 2)), c = colOf(rows[y][x]);
    for (let z = 0; z < n; z++) { const zz = z - Math.floor(n / 2), back = z === 0 ? 0.72 : 1; put(x, y, zz, back === 1 ? c : c.clone().multiplyScalar(back)); }
  }
  if (feetRow) for (let x = 0; x < feetRow.length; x++) if (feetRow[x] !== ".") for (let z = -1; z <= 0; z++) put(x, H, z, colOf(feetRow[x] === "o" ? "o" : feetRow[x]));
  const eyeC = new TH.Color(pal.e || "#1a1024"), er = k.eyes | 0, lumE = (() => { const e = pal.e || "#1a1024"; return 0.299 * parseInt(e.slice(1, 3), 16) + 0.587 * parseInt(e.slice(3, 5), 16) + 0.114 * parseInt(e.slice(5, 7), 16); })();
  const shineC = new TH.Color(lumE > 150 ? (pal.o || "#000000") : "#ffffff");   // same eyes as the 2D game: 2x2 blocks with a shine pixel in the top-left corner
  const eyeAt = (x, y, c) => { let zf = -9; for (const kk of vox.keys()) { const [vx, vy, vz] = kk.split(",").map(Number); if (vx === x && vy === y && vz > zf) zf = vz; } if (zf > -9) put(x, y, zf + 1, c); };
  if (!k.noeyes) {
    if (k.xeyes) { for (const x of [5, 10]) for (let dy = 0; dy < 2; dy++) eyeAt(x, er + dy, eyeC); }
    else for (const sx of [4, 10]) for (let a = 0; a < 2; a++) for (let dy = 0; dy < 2; dy++) eyeAt(sx + a, er + dy, a === 0 && dy === 0 ? shineC : eyeC);
  }
  const pos = [], nor = [], colr = [], idxs = [], FACES = [[[1, 0, 0], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]]], [[-1, 0, 0], [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]]], [[0, 1, 0], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]]], [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]]], [[0, 0, 1], [[1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1]]], [[0, 0, -1], [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]]]];
  const cx = (W - 1) / 2 + (k.dx || 0) * 0;
  for (const [kk, c] of vox) { const [vx, vy, vz] = kk.split(",").map(Number); for (const [nrm, quad] of FACES) { if (vox.has(key(vx + nrm[0], vy - nrm[1], vz + nrm[2]))) continue; const base = pos.length / 3; for (const q of quad) { pos.push((vx + q[0] - cx - 0.5) * CS, (H - vy - 1 + q[1] + (feetRow ? 0 : 0)) * CS + (feetRow ? CS : 0), (vz + q[2]) * CS); nor.push(nrm[0], nrm[1], nrm[2]); colr.push(c.r, c.g, c.b); } idxs.push(base, base + 1, base + 2, base, base + 2, base + 3); } }
  const geo = new TH.BufferGeometry(); geo.setAttribute("position", new TH.Float32BufferAttribute(pos, 3)); geo.setAttribute("normal", new TH.Float32BufferAttribute(nor, 3)); geo.setAttribute("color", new TH.Float32BufferAttribute(colr, 3)); geo.setIndex(idxs);
  const body = new TH.Mesh(geo, new TH.MeshLambertMaterial(k.ghost ? { vertexColors: true, transparent: true, opacity: 0.8, emissive: new TH.Color(pal.b), emissiveIntensity: 0.3 } : { vertexColors: true })); body.castShadow = !k.ghost; body.receiveShadow = false;   // ghosts are see-through and glow a little
  const g = new TH.Group(); g.add(body); g.userData.anim = { ears: [], body, hover: k.move === "float" || !!k.ghost }; return g;
}
