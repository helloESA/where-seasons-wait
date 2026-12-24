// valley.js — four-season valley: biomes, exchange towers, statues, and routes that open.
(function () {
  const M = (c, r) => new THREE.MeshStandardMaterial({ color: c, roughness: r ?? 0.9, flatShading: true });
  const rand = (() => { let s = 20261224; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const colliders = []; // {x,z,r}
  const SEASON = {
    spring: { c: 0x7ec850, glow: 0x9fe870 }, summer: { c: 0xf2b13c, glow: 0xffd23c },
    autumn: { c: 0xe06a2c, glow: 0xff9a3c }, winter: { c: 0xbcd9ea, glow: 0xd8f2ff },
  };

  const ISLANDS = [
    { id: 'hearth', name: 'Hearthvale', x: -20, z: -2, rx: 31, rz: 28, color: 0x8fbc62, cliff: 0x7a6248, seed: 3 },
    { id: 'autumn', name: 'Autumn Isle · Goldroot', x: 68, z: -60, rx: 58, rz: 40, color: 0xc96a34, cliff: 0x8a5638, seed: 7 },
    { id: 'winter', name: 'Winter Isle · Frostbell', x: -70, z: -64, rx: 54, rz: 38, color: 0xdfeaf2, cliff: 0x8aa4b8, seed: 11 },
    { id: 'spring', name: 'Spring Isle · Bloomwatch', x: -66, z: 42, rx: 52, rz: 32, color: 0x69b84e, cliff: 0x6e7a4e, seed: 5 },
    { id: 'summer', name: 'Summer Isle · Sunspire', x: 70, z: 34, rx: 58, rz: 34, color: 0xd9b84e, cliff: 0xa8843e, seed: 9 },
  ];
  function islandAt(x, z, pad) {
    for (const i of ISLANDS) {
      const dx = (x - i.x) / (i.rx + (pad || 0)), dz = (z - i.z) / (i.rz + (pad || 0));
      if (dx * dx + dz * dz <= 1) return i;
    }
    return null;
  }
  function islandMesh(scene, isl) {
    const pts = [], N = 42;
    for (let i = 0; i < N; i++) {
      const a = i / N * Math.PI * 2;
      const wob = 1 + Math.sin(a * 3 + isl.seed) * 0.09 + Math.sin(a * 5 + isl.seed * 2) * 0.06 + Math.sin(a * 2 - isl.seed) * 0.05;
      pts.push([isl.x + Math.cos(a) * isl.rx * wob, isl.z + Math.sin(a) * isl.rz * wob]);
    }
    isl.pts = pts;
    const top = [], side = [];
    for (let i = 0; i < N; i++) {
      const [x1, z1] = pts[i], [x2, z2] = pts[(i + 1) % N];
      top.push(isl.x, 0, isl.z, x2, 0, z2, x1, 0, z1);
      side.push(x1, 0, z1, x2, 0, z2, x2, -3.4, z2, x1, 0, z1, x2, -3.4, z2, x1, -3.4, z1);
    }
    const mk = (arr, color) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, M(color, 1));
      mesh.receiveShadow = true; scene.add(mesh); return mesh;
    };
    mk(top, isl.color); mk(side, isl.cliff);
    // sandy rim just below the lip, offset in Y to avoid z-fighting
    const rim = [];
    for (let i = 0; i < N; i++) {
      const [x1, z1] = pts[i], [x2, z2] = pts[(i + 1) % N];
      rim.push(x1, -0.55, z1, x2, -0.55, z2, x2, -1.25, z2, x1, -0.55, z1, x2, -1.25, z2, x1, -1.25, z1);
    }
    mk(rim, 0xe2cf9e);
  }
  function patch(parent, x, z, r, color, y) {
    const mat = M(color, 1); mat.polygonOffset = true; mat.polygonOffsetFactor = -2; mat.polygonOffsetUnits = -2;
    const p = new THREE.Mesh(new THREE.CircleGeometry(r, 9), mat);
    p.rotation.x = -Math.PI / 2; p.position.set(x, y || 0.06, z); p.receiveShadow = true; parent.add(p); return p;
  }
  function tree(scene, x, z, trunkC, leafC, s, pine) {
    const t = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * s, 0.34 * s, 2.2 * s, 6), M(trunkC));
    trunk.position.y = 1.1 * s; trunk.castShadow = true; t.add(trunk);
    if (pine) for (let i = 0; i < 3; i++) {
      const c = new THREE.Mesh(new THREE.ConeGeometry((1.7 - i * 0.42) * s, 2.4 * s, 8), M(leafC));
      c.position.y = (2.4 + i * 1.25) * s; c.castShadow = true; t.add(c);
    } else for (let i = 0; i < 3; i++) {
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry((1.55 - i * 0.3) * s, 0), M(leafC));
      b.position.set((rand() - 0.5) * s, (3 + i * 0.85) * s, (rand() - 0.5) * s);
      b.castShadow = true; t.add(b);
    }
    t.position.set(x, 0, z); t.rotation.y = rand() * 6.28; scene.add(t);
    colliders.push({ x, z, r: 0.9 * s });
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
    const chim = new THREE.Mesh(new THREE.BoxGeometry(0.55 * s, 1.3 * s, 0.55 * s), M(0x9a7a68));
    chim.position.set(-1.3 * s, 4.6 * s, -0.6 * s); h.add(chim);
    h.position.set(x, 0, z); h.rotation.y = rot; scene.add(h);
    colliders.push({ x, z, r: 3.1 * s });
    return { x: x - 1.3 * s, y: 5.4 * s, z: z - 0.6 * s };
  }
  // Exchange tower: stone tower + season orb (the WRONG season it holds) + ring plinth.
  function tower(scene, x, z, stoneC, roofC, heldSeason, homeSeason) {
    const t = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.6, 17, 8), M(stoneC));
    shaft.position.y = 8.5; shaft.castShadow = true; t.add(shaft);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 1.4, 8), M(0xd8a45a));
    collar.position.y = 15.4; t.add(collar);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.1, 5.6, 8), M(roofC));
    roof.position.y = 19.6; roof.castShadow = true; t.add(roof);
    const orbMat = new THREE.MeshStandardMaterial({ color: SEASON[heldSeason].glow, emissive: SEASON[heldSeason].glow, emissiveIntensity: 1.7, roughness: 0.25 });
    const orb = new THREE.Mesh(new THREE.SphereGeometry(1.45, 18, 14), orbMat);
    orb.position.y = 12.6; t.add(orb);
    const cage = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.16, 8, 24), M(0xc98f3e, 0.45));
    cage.position.y = 12.6; cage.rotation.x = Math.PI / 2.6; t.add(cage);
    const beamMat = new THREE.MeshBasicMaterial({ color: SEASON[heldSeason].glow, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.6, 36, 10, 1, true), beamMat);
    beam.position.y = 30; t.add(beam);
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.7, 3.4, 0.2), M(0x3a2c4c));
    door.position.set(0, 1.7, 3.45); t.add(door);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(6.4, 0.28, 8, 40),
      new THREE.MeshBasicMaterial({ color: SEASON[homeSeason].glow, transparent: true, opacity: 0.85 }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.35; t.add(ring);
    t.position.set(x, 0, z); t.scale.setScalar(1.25);
    t.userData = { orb, orbMat, beam, beamMat, ring, x, z, home: homeSeason, held: heldSeason };
    scene.add(t); colliders.push({ x, z, r: 4.6 }); return t;
  }
  // Giant animal statue, silhouette differs per biome.
  function statue(scene, x, z, color, rot, kind) {
    const g = new THREE.Group(); const mat = M(color);
    const body = new THREE.Mesh(new THREE.IcosahedronGeometry(3.4, 0), mat);
    body.scale.set(1.3, kind === 'bear' ? 1.05 : 0.92, 0.9); body.position.y = 3.6; body.castShadow = true; g.add(body);
    const head = new THREE.Mesh(new THREE.IcosahedronGeometry(kind === 'owl' ? 2.3 : 1.8, 0), mat);
    head.position.set(3.7, kind === 'owl' ? 6.4 : 5.4, 0); head.castShadow = true; g.add(head);
    for (const dz of [-1.4, 1.4]) for (const dx of [-2.3, 2.3]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 3.6, 6), mat);
      leg.position.set(dx, 1.8, dz); g.add(leg);
    }
    if (kind === 'stag') for (const dz of [-1.1, 1.1]) {
      for (let i = 0; i < 3; i++) {
        const tine = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, 2.6 - i * 0.5, 5), M(0xe8dcc0));
        tine.position.set(3.6 - i * 0.55, 8 + i * 0.75, dz); tine.rotation.z = 0.45 - i * 0.5; g.add(tine);
      }
      const blossom = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 0), M(0xf2a7c3));
      blossom.position.set(3.1, 9.4, dz); g.add(blossom);
    }
    if (kind === 'fox') {
      const snout = new THREE.Mesh(new THREE.ConeGeometry(0.85, 2.4, 6), mat);
      snout.rotation.z = -Math.PI / 2; snout.position.set(5.6, 5.1, 0); g.add(snout);
      for (const dz of [-0.9, 0.9]) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2, 5), mat);
        ear.position.set(3.3, 7.6, dz); g.add(ear);
      }
      const tail = new THREE.Mesh(new THREE.ConeGeometry(1.15, 4.6, 7), M(0xd98a3e));
      tail.position.set(-5.2, 3.4, 0); tail.rotation.z = 1.15; g.add(tail);
    }
    if (kind === 'owl') {
      for (const dz of [-1.05, 1.05]) {
        const eye = new THREE.Mesh(new THREE.CircleGeometry(0.52, 16),
          new THREE.MeshBasicMaterial({ color: 0xffd98a, side: THREE.DoubleSide }));
        eye.position.set(5.75, 6.7, dz); eye.rotation.y = Math.PI / 2; g.add(eye);
        const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.7, 5), mat);
        tuft.position.set(3.4, 9, dz); g.add(tuft);
      }
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.2, 5), M(0xc98f3e));
      beak.rotation.z = -Math.PI / 2; beak.position.set(5.9, 5.9, 0); g.add(beak);
    }
    if (kind === 'bear') {
      for (const dz of [-1.15, 1.15]) {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.72, 10, 8), mat);
        ear.position.set(3.2, 7.2, dz); g.add(ear);
      }
      const snout = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), M(0xd8e4ee));
      snout.position.set(5.2, 5, 0); g.add(snout);
      const cap = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6, 0), M(0xf4f9fc));
      cap.scale.set(1.25, 0.4, 0.9); cap.position.y = 6.6; g.add(cap);
    }
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.4, 1.1, 8), M(0x8d84a0));
    plinth.position.y = 0.55; g.add(plinth);
    g.position.set(x, 0, z); g.rotation.y = rot; g.scale.setScalar(2.05); scene.add(g);
    colliders.push({ x, z, r: 10.5 });
  }
  function npc(scene, x, z, coatC, hatC, rot) {
    const g = new THREE.Group();
    const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.85, 2, 9), M(coatC));
    coat.position.y = 1.35; coat.castShadow = true; g.add(coat);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), M(0xe8b48e, 0.65));
    head.position.y = 2.75; g.add(head);
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.85, 9), M(hatC));
    hat.position.y = 3.3; g.add(hat);
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.14, 7, 14), M(0xf2e3c2));
    scarf.position.y = 2.42; scarf.rotation.x = Math.PI / 2.1; g.add(scarf);
    const mark = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xffd98a }));
    mark.position.y = 4.15; g.add(mark);
    g.position.set(x, 0, z); g.rotation.y = rot; g.scale.setScalar(1.25); scene.add(g);
    colliders.push({ x, z, r: 0.9 });
    return { group: g, mark, x, z };
  }

  window.buildValley = function (scene) {
    // Open sea around five distinct season islands (no flat quadrant ground).
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(560, 460),
      new THREE.MeshStandardMaterial({ color: 0x2e7ab8, roughness: 0.22, emissive: 0x144a72, emissiveIntensity: 0.35 }));
    sea.rotation.x = -Math.PI / 2; sea.position.set(0, -1.55, -14); scene.add(sea);
    ISLANDS.forEach(isl => islandMesh(scene, isl));
    const patchCols = { spring: 0x7ec850, summer: 0xe8c95e, winter: 0xf2f7fa, autumn: 0xe08a44, hearth: 0xa8c686 };
    for (const isl of ISLANDS) for (let i = 0; i < 16; i++) {
      const a = rand() * 6.28, r = Math.sqrt(rand()) * 0.82;
      patch(scene, isl.x + Math.cos(a) * isl.rx * r, isl.z + Math.sin(a) * isl.rz * r,
        3 + rand() * 7, patchCols[isl.id], 0.05 + (i % 3) * 0.025);
    }
    // Hills give each island its own silhouette.
    const hillCols = { spring: 0x5da244, summer: 0xc9a83e, winter: 0xcfe0ec, autumn: 0xb85a2c, hearth: 0x7aa854 };
    for (const isl of ISLANDS) for (let i = 0; i < 4; i++) {
      const a = rand() * 6.28, r = 0.45 + rand() * 0.4;
      const hx = isl.x + Math.cos(a) * isl.rx * r, hz = isl.z + Math.sin(a) * isl.rz * r;
      if (Math.hypot(hx + 20, hz + 2) < 26 && isl.id === 'hearth') continue;
      const h = 2 + rand() * 2.6;
      const hill = new THREE.Mesh(new THREE.ConeGeometry(9 + rand() * 7, h, 8), M(hillCols[isl.id]));
      hill.position.set(hx, h / 2 - 0.4, hz); hill.castShadow = true; scene.add(hill);
    }
    // River north-south at x≈12, village bridge always open.
    const riverMat = new THREE.MeshStandardMaterial({ color: 0x3f9fd8, roughness: 0.25, emissive: 0x1a5a8a, emissiveIntensity: 0.35 });
    for (let i = 0; i < 26; i++) {
      const seg = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 9), riverMat);
      seg.rotation.x = -Math.PI / 2; seg.rotation.z = Math.sin(i * 0.55) * 0.16;
      seg.position.set(2 + Math.sin(i * 0.55) * 5, -1.35, 52 - i * 6.4); scene.add(seg);
    }
    const bridge = new THREE.Group();
    const deck = new THREE.Mesh(new THREE.BoxGeometry(18, 0.7, 4.8), M(0x8a5f36));
    deck.position.y = 0.55; deck.castShadow = true; bridge.add(deck);
    for (const dz of [-2.2, 2.2]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(18, 0.32, 0.32), M(0x6e4826));
      rail.position.set(0, 1.7, dz); bridge.add(rail);
      for (let i = -3; i <= 3; i++) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.2, 0.32), M(0x6e4826));
        post.position.set(i * 2.7, 1.15, dz); bridge.add(post);
      }
    }
    bridge.position.set(8, 0, -16); bridge.scale.set(0.72, 1, 1); scene.add(bridge);
    for (let i = 0; i < 30; i++) {
      const t = i / 29, x = -34 + t * 34 + Math.sin(t * 5) * 2.2, z = 18 - t * 30;
      patch(scene, x, z, 2.6, 0xc9a06a, 0.14);
    }
    const walls = [0xf2e3c2, 0xe8d3ae, 0xf6ecd8, 0xe2cfa8], roofs = [0xb8502e, 0x8a4a6e, 0x3f6e8a, 0xc96a34];
    const chimneys = [[-26, 6, 1.15], [-19, -3, 1.35], [-30, -8, 1.0], [-14, 10, 0.95], [-36, 2, 1.25], [-22, -15, 1.1], [-8, -12, 0.9]]
      .map((h, i) => house(scene, h[0], h[1], walls[i % 4], roofs[i % 4], h[2], 0.4 + rand() * 0.7));
    // Chimney smoke (environmental storytelling, cheap sprites).
    const smoke = new THREE.Group(); const smokePuffs = [];
    chimneys.slice(0, 4).forEach(ch => {
      for (let i = 0; i < 4; i++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 6),
          new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 }));
        puff.position.set(ch.x, ch.y + i * 1.1, ch.z); smoke.add(puff);
        smokePuffs.push({ puff, base: ch, off: i / 4 });
      }
    });
    scene.add(smoke);
    function scatterTrees(isl, n, trunkC, leafCs, pine) {
      for (let i = 0; i < n; i++) {
        const a = rand() * 6.28, r = 0.25 + Math.sqrt(rand()) * 0.68;
        const x = isl.x + Math.cos(a) * isl.rx * r, z = isl.z + Math.sin(a) * isl.rz * r;
        if (Math.hypot(x + 20, z + 2) < 24 && isl.id === 'hearth') continue;
        tree(scene, x, z, trunkC, leafCs[i % leafCs.length], 0.95 + rand() * 0.85, pine);
      }
    }
    scatterTrees(ISLANDS[3], 36, 0x6e4826, [0x4e9e3e, 0x7ec850, 0xf2a7c3]);
    scatterTrees(ISLANDS[4], 24, 0x7a5228, [0x9ec84e, 0xd9b84e]);
    scatterTrees(ISLANDS[2], 34, 0x4c3a30, [0x3e6e7a], true);
    scatterTrees(ISLANDS[1], 38, 0x5a3a24, [0xe06a2c, 0xf2b13c, 0xb83a2e]);
    scatterTrees(ISLANDS[0], 12, 0x6e4826, [0x5da244, 0x7ec850]);
    for (let i = 0; i < 46; i++) {
      const a = rand() * 6.28, r = Math.sqrt(rand()) * 0.8;
      const w = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.1, 6), M(0xf2cf6e));
      w.position.set(70 + Math.cos(a) * 46 * r, 1.05, 34 + Math.sin(a) * 27 * r); scene.add(w);
    }
    for (let i = 0; i < 16; i++) { // rocks
      const isl = ISLANDS[i % 5], a = rand() * 6.28, rr = 0.3 + rand() * 0.6;
      const x = isl.x + Math.cos(a) * isl.rx * rr, z = isl.z + Math.sin(a) * isl.rz * rr;
      const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(1 + rand() * 1.6, 0), M(0x8d84a0));
      rock.position.set(x, 0.7, z); rock.castShadow = true; scene.add(rock);
      colliders.push({ x, z, r: 1.8 });
    }
    // Exchange towers: each holds the WRONG season.
    const towers = {
      winter: tower(scene, -52, -66, 0xaebfd0, 0x3f6e8a, 'spring', 'winter'),
      autumn: tower(scene, 52, -64, 0xc9a06a, 0xb83a2e, 'winter', 'autumn'),
      spring: tower(scene, -66, 34, 0xb8c9a0, 0x4e8a4e, 'summer', 'spring'),
      summer: tower(scene, 74, 28, 0xd8bd8a, 0xd98a2e, 'autumn', 'summer'),
    };
    statue(scene, -88, -52, 0x9fb4c4, 0.7, 'bear');
    statue(scene, 88, -76, 0x9a6a4a, -0.8, 'owl');
    statue(scene, -88, 52, 0x7a9a6a, 0.4, 'stag');
    statue(scene, 96, 44, 0xc98a4e, -0.5, 'fox');
    for (let i = 0; i < 15; i++) {
      const x = -120 + i * 17 + rand() * 6, h = 26 + rand() * 26;
      const m = new THREE.Mesh(new THREE.ConeGeometry(17 + rand() * 9, h, 6), M(i % 3 ? 0x6e7fa8 : 0x8a9cc0));
      m.position.set(x * 1.5, h / 2 - 4, -168 - rand() * 30); scene.add(m);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(6.5, h * 0.34, 6), M(0xf4f9fc));
      cap.position.set(x * 1.5, h - h * 0.17 - 4, m.position.z); scene.add(cap);
    }
    for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) {
      const h = 20 + rand() * 18;
      const m = new THREE.Mesh(new THREE.ConeGeometry(16, h, 6), M(0x7a8ab0));
      m.position.set(sx * (168 + rand() * 20), h / 2 - 4, 40 - i * 34); scene.add(m);
    }

    // ---- Wrong-season overlays: visible proof each biome holds the wrong season.
    const overlays = {};
    function overlayGroup() { const g = new THREE.Group(); scene.add(g); return g; }
    overlays.autumn = overlayGroup(); // snow lying on the orchard (winter held here)
    for (let i = 0; i < 14; i++) patch(overlays.autumn, 68 + (rand() - 0.5) * 84, -60 + (rand() - 0.5) * 56, 3 + rand() * 5, 0xeef4f8, 0.17);
    overlays.winter = overlayGroup(); // spring blossom drifts on snow
    for (let i = 0; i < 14; i++) patch(overlays.winter, -70 + (rand() - 0.5) * 78, -64 + (rand() - 0.5) * 52, 2.5 + rand() * 4, 0xf2a7c3, 0.17);
    overlays.spring = overlayGroup(); // summer-dry gold scorch in the meadow
    for (let i = 0; i < 14; i++) patch(overlays.spring, -66 + (rand() - 0.5) * 74, 42 + (rand() - 0.5) * 44, 2.5 + rand() * 4.5, 0xe8c95e, 0.17);
    overlays.summer = overlayGroup(); // autumn leaf piles in the wheat
    for (let i = 0; i < 14; i++) patch(overlays.summer, 70 + (rand() - 0.5) * 84, 34 + (rand() - 0.5) * 46, 2.5 + rand() * 4, 0xe06a2c, 0.17);
    // Flowers that bloom once spring is home.
    const flowers = overlayGroup(); flowers.visible = false;
    for (let i = 0; i < 60; i++) {
      const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 0), M([0xf2a7c3, 0xffffff, 0xf2b13c][i % 3]));
      f.position.set(-66 + (rand() - 0.5) * 78, 0.45, 42 + (rand() - 0.5) * 46); flowers.add(f);
    }

    // ---- Lake in the winter biome: open water blocks, frozen lake is a road.
    const lake = { x: -58, z: -48, rx: 15, rz: 10 };
    const lakeMesh = new THREE.Mesh(new THREE.CircleGeometry(1, 28),
      new THREE.MeshStandardMaterial({ color: 0x2e7ab8, roughness: 0.2, emissive: 0x144a72, emissiveIntensity: 0.4 }));
    lakeMesh.rotation.x = -Math.PI / 2; lakeMesh.scale.set(lake.rx, lake.rz, 1);
    lakeMesh.position.set(lake.x, 0.12, lake.z); scene.add(lakeMesh);
    const icePath = new THREE.Group();
    const ice = new THREE.Mesh(new THREE.CircleGeometry(1, 28),
      new THREE.MeshStandardMaterial({ color: 0xd8f2ff, roughness: 0.35, emissive: 0x7ab8d8, emissiveIntensity: 0.25 }));
    ice.rotation.x = -Math.PI / 2; ice.scale.set(lake.rx, lake.rz, 1); ice.position.y = 0.22; icePath.add(ice);
    for (let i = 0; i < 9; i++) {
      const crack = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.06, 0.22), M(0xffffff));
      crack.position.set(-11 + i * 2.8, 0.3, Math.sin(i * 1.7) * 4); crack.rotation.y = i * 0.7; icePath.add(crack);
    }
    icePath.position.set(lake.x, 0, lake.z); icePath.visible = false; scene.add(icePath);

    // ---- Route structures that spawn when a season comes home (overlay trick).
    function plankBridge(deckC, railC, w, l) {
      const g = new THREE.Group();
      const d = new THREE.Mesh(new THREE.BoxGeometry(l, 0.6, w), M(deckC));
      d.position.y = 0.5; d.castShadow = true; g.add(d);
      for (const dz of [-w / 2, w / 2]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(l, 0.3, 0.3), M(railC));
        rail.position.set(0, 1.6, dz); g.add(rail);
      }
      return g;
    }
    const leafBridge = plankBridge(0xb85a2c, 0xe06a2c, 5.2, 34); // autumn wind leaves, north river
    for (let i = 0; i < 12; i++) {
      const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7, 0), M([0xe06a2c, 0xf2b13c, 0xb83a2e][i % 3]));
      leaf.position.set(-15 + i * 2.7, 1 + Math.sin(i) * 0.4, (rand() - 0.5) * 3.4); leafBridge.add(leaf);
    }
    leafBridge.position.set(-2, 0, -60); leafBridge.visible = false; scene.add(leafBridge);
    const plantBridge = plankBridge(0x5a8a3e, 0x7ec850, 5.2, 34); // spring vines, south river
    for (let i = 0; i < 12; i++) {
      const bloom = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 0), M([0xf2a7c3, 0x7ec850, 0xffffff][i % 3]));
      bloom.position.set(-15 + i * 2.7, 1.1 + Math.sin(i * 1.3) * 0.4, (rand() - 0.5) * 3.6); plantBridge.add(bloom);
    }
    plantBridge.position.set(0, 0, 36); plantBridge.visible = false; scene.add(plantBridge);
    const ford = new THREE.Group(); // summer sun-stones rise in the river
    for (let i = 0; i < 7; i++) {
      const stone = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.1, 1, 8), M(0xd8bd8a));
      stone.position.set(-11 + i * 3.7, 0.1, Math.sin(i * 1.4) * 1.2); stone.castShadow = true; ford.add(stone);
    }
    ford.position.set(16, 0, 14); ford.rotation.y = -0.35; ford.visible = false; scene.add(ford);

    // ---- Wider, denser valley: outer ring, route-side life, landmarks.
    scatterTrees(ISLANDS[1], 18, 0x5a3a24, [0xe06a2c, 0xf2b13c]);
    scatterTrees(ISLANDS[2], 16, 0x4c3a30, [0x3e6e7a], true);
    scatterTrees(ISLANDS[3], 16, 0x6e4826, [0x4e9e3e, 0xf2a7c3]);
    scatterTrees(ISLANDS[4], 14, 0x7a5228, [0x9ec84e, 0xd9b84e]);
    for (let i = 0; i < 26; i++) { // route lanterns along the main paths
      const isl = ISLANDS[i % 5], a = rand() * 6.28, rr = 0.2 + rand() * 0.65;
      const x = isl.x + Math.cos(a) * isl.rx * rr, z = isl.z + Math.sin(a) * isl.rz * rr;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 2.6, 6), M(0x5a4030));
      post.position.set(x, 1.3, z); scene.add(post);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0xffd98a, emissive: 0xcc8a2e, emissiveIntensity: 1.2 }));
      lamp.position.set(x, 2.85, z); scene.add(lamp);
      colliders.push({ x, z, r: 0.5 });
    }
    // Central old tree of Hearthvale + bloom that returns at the ending.
    const heartTree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.5, 7.5, 8), M(0x5a4030));
    trunk.position.y = 3.75; trunk.castShadow = true; heartTree.add(trunk);
    for (let i = 0; i < 5; i++) {
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6 - i * 0.3, 0), M(i % 2 ? 0x6e7a4e : 0x7a8a52));
      b.position.set(Math.sin(i * 2.4) * 1.8, 8 + i * 0.9, Math.cos(i * 2.4) * 1.8); b.castShadow = true; heartTree.add(b);
    }
    const heartBloom = new THREE.Group(); heartBloom.visible = false;
    for (let i = 0; i < 42; i++) {
      const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 0), M([0xf2a7c3, 0xffffff, 0xf2b13c, 0xe06a2c][i % 4]));
      const a = rand() * 6.28; f.position.set(Math.cos(a) * (2 + rand() * 2.4), 7.4 + rand() * 3.4, Math.sin(a) * (2 + rand() * 2.4));
      heartBloom.add(f);
    }
    heartTree.add(heartBloom);
    heartTree.position.set(-16, 0, -2); scene.add(heartTree);
    colliders.push({ x: -16, z: -2, r: 2.1 });
    // Summer windmill (Tomas) — blades turn once his quest is done.
    const mill = new THREE.Group();
    const millBody = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3, 9, 8), M(0xe8d3ae));
    millBody.position.y = 4.5; millBody.castShadow = true; mill.add(millBody);
    const millRoof = new THREE.Mesh(new THREE.ConeGeometry(3, 2.6, 8), M(0xb8502e));
    millRoof.position.y = 10.2; mill.add(millRoof);
    const millBlades = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.7, 5.4, 0.16), M(0xf6ecd8));
      blade.position.y = 2.7; const holder = new THREE.Group(); holder.rotation.z = i * Math.PI / 2;
      holder.add(blade); millBlades.add(holder);
    }
    millBlades.position.set(0, 8.6, 2.9); mill.add(millBlades);
    mill.position.set(88, 0, 20); mill.rotation.y = -0.5; scene.add(mill);
    colliders.push({ x: 88, z: 20, r: 3.6 });
    // Spring beehives (Mira).
    for (const [hx, hz] of [[-52, 52], [-57, 57], [-47, 58]]) {
      const hive = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 1.7, 8), M(0xf2cf6e));
      hive.position.set(hx, 0.85, hz); hive.castShadow = true; scene.add(hive);
      colliders.push({ x: hx, z: hz, r: 1.2 });
    }
    // Frost lanterns reward row across the lake (Sanna), lit after her quest.
    const lakeLanterns = new THREE.Group(); lakeLanterns.visible = false;
    for (let i = 0; i < 6; i++) {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0xd8f2ff, emissive: 0x7ab8d8, emissiveIntensity: 1.6 }));
      lamp.position.set(-70 + i * 5, 1.4, -48 + Math.sin(i * 1.4) * 3); lakeLanterns.add(lamp);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 1.4, 6), M(0x4c3a30));
      post.position.set(lamp.position.x, 0.7, lamp.position.z); lakeLanterns.add(post);
    }
    scene.add(lakeLanterns);
    // Orchard ladder viewpoint (Fenna reward) + amber scarf charm handled in main.
    const ladder = new THREE.Group();
    for (const dx of [-0.6, 0.6]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 5.4, 0.18), M(0x8a5f36));
      rail.position.set(dx, 2.7, 0); ladder.add(rail);
    }
    for (let i = 0; i < 7; i++) {
      const rung = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.16, 0.16), M(0xa8743e));
      rung.position.y = 0.6 + i * 0.72; ladder.add(rung);
    }
    const platform = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.3, 3), M(0x8a5f36));
    platform.position.y = 5.5; ladder.add(platform);
    ladder.position.set(82, 0, -48); ladder.visible = false; scene.add(ladder);

    const npcs = [
      npc(scene, -18, 2, 0x8a4a6e, 0xb83a2e, 0.8),
      npc(scene, -24, -10, 0x3f6e8a, 0xf2b13c, -0.6),
    ];
    npcs[0].name = 'Mara'; npcs[0].lines = ['Keeper… you came back to Hearthvale.', 'I kept the village bells oiled for twenty years. The orchard froze in autumn — please, set the seasons right.', 'Rowan remembers every dock. Trust the stag, and take the boat when the water is wide.'];
    npcs[1].name = 'Tovin'; npcs[1].lines = ['Our wheat wears autumn leaves.', 'I was born after the seasons swapped. I have never seen summer where it belongs.', 'When summer comes home, the sun-stones will rise in the channel.'];
    const questNpcs = [
      Object.assign(npc(scene, -52, 48, 0xf2b13c, 0x7ec850, 0.9), { id: 'quest_spring_bells', name: 'Mira' }),
      Object.assign(npc(scene, 82, 16, 0xd98a2e, 0xf2cf6e, -0.7), { id: 'quest_summer_mill', name: 'Tomas' }),
      Object.assign(npc(scene, 78, -44, 0xb83a2e, 0xe06a2c, 0.5), { id: 'quest_autumn_table', name: 'Fenna' }),
      Object.assign(npc(scene, -42, -38, 0x3f6e8a, 0xbcd9ea, -0.4), { id: 'quest_winter_lights', name: 'Sanna' }),
    ];
    questNpcs.forEach(n => npcs.push(n));
    const folk = [
      Object.assign(npc(scene, 44, -78, 0x8a4a2e, 0xf2b13c, 0.4), { name: 'Bram', lines: ['I prune trees that think it is winter.', 'The Hollow Owl statue watches the orchard. It blinked once, the year you left.'] }),
      Object.assign(npc(scene, -84, -76, 0x4c6e8a, 0xe8f2f8, -0.5), { name: 'Yrsa', lines: ['Blossom fell on our snow this morning. Spring is lost, Keeper.', 'The Sleeping Bear guards Frostbell. We leave it warm stones.'] }),
      Object.assign(npc(scene, -82, 30, 0x4e8a4e, 0xf2a7c3, 0.7), { name: 'Lio', lines: ['Our meadow is scorched gold. The bees hum in the wrong key.', 'The Stag in Bloom faces Hearthvale. It always knew you would return.'] }),
      Object.assign(npc(scene, 52, 48, 0xc96a34, 0xf2cf6e, -0.8), { name: 'Sef', lines: ['Autumn leaves bury our wheat every morning. We sweep, they return.', 'The Ember Fox points at Sunspire. Warmth was never meant to last forever.'] }),
    ];
    folk.forEach(n => npcs.push(n));

    const moteGeo = new THREE.BufferGeometry(); const pos = [];
    for (let i = 0; i < 360; i++) { const isl = ISLANDS[i % 5]; pos.push(isl.x + (rand() - 0.5) * isl.rx * 1.7, rand() * 22 + 1, isl.z + (rand() - 0.5) * isl.rz * 1.7); }
    moteGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({ color: 0xfff0d0, size: 0.4, transparent: true, opacity: 0.8 }));
    scene.add(motes);

    // Docks, the boat, and fast-travel bells (one per island shore).
    const docks = [
      { island: 'hearth', x: 6, z: -16, boatX: 15, boatZ: -16 },
      { island: 'autumn', x: 20, z: -44, boatX: 12, boatZ: -40 },
      { island: 'winter', x: -24, z: -50, boatX: -15, boatZ: -46 },
      { island: 'spring', x: -20, z: 34, boatX: -11, boatZ: 36 },
      { island: 'summer', x: 20, z: 24, boatX: 11, boatZ: 26 },
    ];
    const bells = [];
    for (const d of docks) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(9, 0.6, 3.4), M(0x8a5f36));
      pier.position.set((d.x + d.boatX) / 2, 0.25, (d.z + d.boatZ) / 2);
      pier.rotation.y = -Math.atan2(d.boatZ - d.z, d.boatX - d.x); pier.castShadow = true; scene.add(pier);
      for (const sgn of [-1, 1]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 2.4, 6), M(0x6e4826));
        post.position.set(d.boatX, 0.4, d.boatZ + sgn * 1.8); scene.add(post);
      }
      const bellPost = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 3.6, 6), M(0x5a4030));
      bellPost.position.set(d.x - 2.5, 1.8, d.z + 2.5); scene.add(bellPost);
      const bellMesh = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10), M(0xc98f3e, 0.35));
      bellMesh.position.set(d.x - 2.5, 3.8, d.z + 2.5); bellMesh.castShadow = true; scene.add(bellMesh);
      bells.push({ x: d.x - 2.5, z: d.z + 2.5, island: d.island, mesh: bellMesh });
      colliders.push({ x: d.x - 2.5, z: d.z + 2.5, r: 0.7 });
    }
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 0.8, 6.4, 8), M(0x8a5f36));
    hull.rotation.z = Math.PI / 2; hull.scale.set(1, 1, 0.62); hull.position.y = 0.15; hull.castShadow = true; boat.add(hull);
    const rimB = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.18, 8, 20), M(0xa8743e));
    rimB.rotation.x = Math.PI / 2; rimB.scale.set(1.95, 0.95, 1); rimB.position.y = 0.95; boat.add(rimB);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 5.2, 6), M(0x5a4030));
    mast.position.y = 3.2; boat.add(mast);
    const sail = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.4),
      new THREE.MeshStandardMaterial({ color: 0xf6ecd8, side: THREE.DoubleSide, roughness: 0.85 }));
    sail.position.set(0.2, 3.6, 0.15); boat.add(sail);
    const sailMark = new THREE.Mesh(new THREE.CircleGeometry(0.62, 18),
      new THREE.MeshBasicMaterial({ color: 0xe06a2c, side: THREE.DoubleSide }));
    sailMark.position.set(0.2, 3.9, 0.2); boat.add(sailMark);
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xffd98a, emissive: 0xcc8a2e, emissiveIntensity: 1.5 }));
    lantern.position.set(2.9, 1.7, 0); boat.add(lantern);
    boat.position.set(15, -0.9, -16); boat.rotation.y = 0.4; scene.add(boat);

    return {
      towers, colliders, overlays, flowers, lake, icePath, leafBridge, plantBridge, ford,
      islands: ISLANDS, islandAt, docks, bells, boat,
      npcs, motes, smokePuffs, SEASON, heartTree, heartBloom, millBlades, lakeLanterns, ladder,
      riverX: z => 2 + Math.sin(((52 - z) / 6.4) * 0.55) * 5,
    };
  };
})();
