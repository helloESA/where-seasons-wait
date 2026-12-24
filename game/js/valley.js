// valley.js — the four-season valley diorama: biomes, river, village, towers, route.
(function () {
  const M = (c, r) => new THREE.MeshStandardMaterial({ color: c, roughness: r ?? 0.9, flatShading: true });
  const rand = (() => { let s = 20261224; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

  function groundQuad(scene, x, z, color) {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(118, 118), M(color, 1));
    g.rotation.x = -Math.PI / 2; g.position.set(x, 0, z); g.receiveShadow = true; scene.add(g);
  }
  function patch(scene, x, z, r, color, y) {
    const p = new THREE.Mesh(new THREE.CircleGeometry(r, 9), M(color, 1));
    p.rotation.x = -Math.PI / 2; p.position.set(x, y || 0.03, z); scene.add(p);
  }
  function tree(scene, x, z, trunkC, leafC, s, pine) {
    const t = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * s, 0.34 * s, 2.2 * s, 6), M(trunkC));
    trunk.position.y = 1.1 * s; trunk.castShadow = true; t.add(trunk);
    if (pine) {
      for (let i = 0; i < 3; i++) {
        const c = new THREE.Mesh(new THREE.ConeGeometry((1.7 - i * 0.42) * s, 2.4 * s, 8), M(leafC));
        c.position.y = (2.4 + i * 1.25) * s; c.castShadow = true; t.add(c);
      }
    } else {
      for (let i = 0; i < 3; i++) {
        const b = new THREE.Mesh(new THREE.IcosahedronGeometry((1.55 - i * 0.3) * s, 0), M(leafC));
        b.position.set((rand() - 0.5) * s, (3 + i * 0.85) * s, (rand() - 0.5) * s);
        b.castShadow = true; t.add(b);
      }
    }
    t.position.set(x, 0, z); t.rotation.y = rand() * 6.28; scene.add(t);
  }
  function house(scene, x, z, wallC, roofC, s, rot) {
    const h = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(4.4 * s, 3 * s, 3.8 * s), M(wallC));
    base.position.y = 1.5 * s; base.castShadow = true; h.add(base);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.7 * s, 2.3 * s, 4), M(roofC));
    roof.position.y = 4.1 * s; roof.rotation.y = Math.PI / 4; roof.castShadow = true; h.add(roof);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.95 * s, 1.8 * s, 0.12), M(0x5a3a24));
    door.position.set(0, 0.9 * s, 1.95 * s); h.add(door);
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.8 * s, 0.8 * s, 0.1),
      new THREE.MeshStandardMaterial({ color: 0xffd98a, emissive: 0xcc8a2e, emissiveIntensity: 0.9 }));
    win.position.set(1.25 * s, 1.8 * s, 1.95 * s); h.add(win);
    h.position.set(x, 0, z); h.rotation.y = rot; scene.add(h);
  }
  function tower(scene, x, z, stoneC, roofC, glowC, label) {
    const t = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.6, 17, 8), M(stoneC));
    shaft.position.y = 8.5; shaft.castShadow = true; t.add(shaft);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 1.4, 8), M(0xd8a45a));
    collar.position.y = 15.4; t.add(collar);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.1, 5.6, 8), M(roofC));
    roof.position.y = 19.6; roof.castShadow = true; t.add(roof);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(1.25, 18, 14),
      new THREE.MeshStandardMaterial({ color: glowC, emissive: glowC, emissiveIntensity: 1.6 }));
    orb.position.y = 13.2; t.add(orb);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.5, 34, 10, 1, true),
      new THREE.MeshBasicMaterial({ color: glowC, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide }));
    beam.position.y = 30; t.add(beam);
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.7, 3.4, 0.2), M(0x3a2c4c));
    door.position.set(0, 1.7, 3.45); t.add(door);
    t.position.set(x, 0, z); t.scale.setScalar(1.3); t.userData = { orb, beam, label }; scene.add(t); return t;
  }
  function statue(scene, x, z, color, rot) { // great stone beast watching its biome
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.IcosahedronGeometry(3.4, 0), M(color));
    body.scale.set(1.25, 0.95, 0.9); body.position.y = 3.4; body.castShadow = true; g.add(body);
    const head = new THREE.Mesh(new THREE.IcosahedronGeometry(1.9, 0), M(color));
    head.position.set(3.6, 5.2, 0); head.castShadow = true; g.add(head);
    for (const dz of [-1.4, 1.4]) for (const dx of [-2.2, 2.2]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 3.4, 6), M(color));
      leg.position.set(dx, 1.7, dz); g.add(leg);
    }
    for (const dz of [-1.1, 1.1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.4, 2.6, 6), M(0xe8dcc0));
      horn.position.set(3.9, 7.3, dz); horn.rotation.z = -0.5; g.add(horn);
    }
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(5.4, 6.2, 1.1, 8), M(0x8d84a0));
    plinth.position.y = 0.55; g.add(plinth);
    g.position.set(x, 0, z); g.rotation.y = rot; scene.add(g);
  }

  window.buildValley = function (scene) {
    // Four biomes in one frame: spring SW, summer SE, winter NW, autumn NE.
    groundQuad(scene, -59, 41, 0x69b84e);   // spring meadow
    groundQuad(scene, 59, 41, 0xd9b84e);    // summer gold fields
    groundQuad(scene, -59, -77, 0xdfeaf2);  // winter snow
    groundQuad(scene, 59, -77, 0xc96a34);   // autumn orchard earth
    for (let i = 0; i < 46; i++) {
      const q = i % 4, x = (q % 2 ? 1 : -1) * (8 + rand() * 96), z = (q < 2 ? 1 : -1) * (4 + rand() * 74) + (q < 2 ? 6 : -26);
      patch(scene, x, z, 3 + rand() * 7, [0x7ec850, 0xe8c95e, 0xf2f7fa, 0xe08a44][q]);
    }
    // River running north, crossed by the village bridge.
    const riverMat = new THREE.MeshStandardMaterial({ color: 0x3f9fd8, roughness: 0.25, emissive: 0x1a5a8a, emissiveIntensity: 0.35 });
    for (let i = 0; i < 26; i++) {
      const seg = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 9), riverMat);
      seg.rotation.x = -Math.PI / 2; seg.rotation.z = Math.sin(i * 0.55) * 0.16;
      seg.position.set(12 + Math.sin(i * 0.55) * 5, 0.06, 52 - i * 6.4); scene.add(seg);
    }
    const bridge = new THREE.Group();
    const deck = new THREE.Mesh(new THREE.BoxGeometry(17, 0.7, 4.6), M(0x8a5f36));
    deck.position.y = 1.15; deck.castShadow = true; bridge.add(deck);
    for (const dz of [-2.1, 2.1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(17, 0.32, 0.32), M(0x6e4826));
      rail.position.set(0, 2.3, dz); bridge.add(rail);
      for (let i = -3; i <= 3; i++) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.3, 0.32), M(0x6e4826));
        post.position.set(i * 2.6, 1.75, dz); bridge.add(post);
      }
    }
    bridge.position.set(13, 0, -6); scene.add(bridge);
    // Dirt road from the hero's hill through the village to the bridge.
    for (let i = 0; i < 30; i++) {
      const t = i / 29, x = -7 + t * 20 + Math.sin(t * 5) * 2.4, z = 30 - t * 36;
      patch(scene, x, z, 2.6, 0xc9a06a, 0.045);
    }
    // Village of the waiting, centre-left.
    const walls = [0xf2e3c2, 0xe8d3ae, 0xf6ecd8, 0xe2cfa8], roofs = [0xb8502e, 0x8a4a6e, 0x3f6e8a, 0xc96a34];
    [[-26, 6, 1.15], [-19, -3, 1.35], [-30, -8, 1.0], [-14, 10, 0.95], [-36, 2, 1.25], [-22, -15, 1.1], [-8, -12, 0.9]]
      .forEach((h, i) => house(scene, h[0], h[1], walls[i % 4], roofs[i % 4], h[2], 0.4 + rand() * 0.7));
    // Trees per biome.
    for (let i = 0; i < 34; i++) tree(scene, -12 - rand() * 92, 44 - rand() * 52, 0x6e4826, [0x4e9e3e, 0x7ec850, 0xf2a7c3][i % 3], 0.9 + rand() * 0.8);
    for (let i = 0; i < 26; i++) tree(scene, 24 + rand() * 84, 44 - rand() * 50, 0x7a5228, [0x9ec84e, 0xd9b84e][i % 2], 0.9 + rand() * 0.7);
    for (let i = 0; i < 30; i++) tree(scene, -14 - rand() * 92, -24 - rand() * 66, 0x4c3a30, 0x3e6e7a, 1 + rand() * 0.9, true);
    for (let i = 0; i < 34; i++) tree(scene, 24 + rand() * 88, -22 - rand() * 68, 0x5a3a24, [0xe06a2c, 0xf2b13c, 0xb83a2e][i % 3], 0.95 + rand() * 0.85);
    // Wheat sheaves in the summer fields, blossom drifts in spring.
    for (let i = 0; i < 40; i++) {
      const w = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.1, 6), M(0xf2cf6e));
      w.position.set(26 + rand() * 80, 1.05, 40 - rand() * 44); scene.add(w);
    }
    // Season towers + stone beasts: the landmarks that pull you forward.
    const towers = [
      tower(scene, -33, -54, 0xaebfd0, 0x3f6e8a, 0xbcd9ea, 'winter'),
      tower(scene, 11, -66, 0xc9a06a, 0xb83a2e, 0xff9a3c, 'autumn'),
      tower(scene, -54, -12, 0xb8c9a0, 0x4e8a4e, 0x9fe870, 'spring'),
      tower(scene, 56, -14, 0xd8bd8a, 0xd98a2e, 0xffd23c, 'summer'),
    ];
    statue(scene, -30, -40, 0x9fb4c4, 0.7);
    statue(scene, 30, -38, 0xb87a4e, -0.8);
    // Mountain rim + far snow peaks.
    for (let i = 0; i < 15; i++) {
      const x = -120 + i * 17 + rand() * 6, h = 26 + rand() * 26;
      const m = new THREE.Mesh(new THREE.ConeGeometry(17 + rand() * 9, h, 6), M(i % 3 ? 0x6e7fa8 : 0x8a9cc0));
      m.position.set(x, h / 2 - 2, -118 - rand() * 22); scene.add(m);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(6.5, h * 0.34, 6), M(0xf4f9fc));
      cap.position.set(x, h - h * 0.17 - 2, m.position.z); scene.add(cap);
    }
    for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) {
      const h = 20 + rand() * 18;
      const m = new THREE.Mesh(new THREE.ConeGeometry(16, h, 6), M(0x7a8ab0));
      m.position.set(sx * (112 + rand() * 14), h / 2 - 2, 30 - i * 26); scene.add(m);
    }
    // Light route: dotted gold path from the hero to the autumn tower beacon.
    const route = new THREE.Group(); const dots = [];
    const pts = [[-7, 28], [-2, 16], [4, 4], [13, -6], [24, -18], [36, -34], [20, -46], [12, -61]];
    for (let s = 0; s < pts.length - 1; s++) for (let i = 0; i < 7; i++) {
      const t = i / 7, x = pts[s][0] + (pts[s + 1][0] - pts[s][0]) * t, z = pts[s][1] + (pts[s + 1][1] - pts[s][1]) * t;
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8),
        new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0.95 }));
      d.position.set(x, 1.1 + Math.sin((s * 7 + i) * 0.7) * 0.35, z); route.add(d); dots.push(d);
    }
    scene.add(route);
    // Falling season motes: blossom, embers, snow in one air.
    const moteGeo = new THREE.BufferGeometry(); const pos = [];
    for (let i = 0; i < 420; i++) pos.push((rand() - 0.5) * 190, rand() * 26 + 1, 46 - rand() * 150);
    moteGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({ color: 0xfff0d0, size: 0.42, transparent: true, opacity: 0.85 }));
    scene.add(motes);
    return { towers, dots, motes };
  };
})();
