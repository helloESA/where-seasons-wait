// hero.js — the last Seasonkeeper (adult, heroic), and her great stag.
(function () {
  const M = (c, r) => new THREE.MeshStandardMaterial({ color: c, roughness: r ?? 0.85, flatShading: true });
  const INDIGO = 0x2c3464, INDIGO_D = 0x1e2448, BRONZE = 0xc98f3e, SCARF = 0xb83a2e, CREAM = 0xf2e3c2;

  window.buildHeroine = function () {
    const g = new THREE.Group(); const parts = {};
    // Long split coat: tapered body + two flaring back panels.
    const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 1.02, 2.5, 10), M(INDIGO));
    coat.position.y = 1.85; coat.castShadow = true; g.add(coat);
    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 1.05, 10), M(INDIGO_D));
    chest.scale.set(1.3, 1, 0.95); chest.position.y = 3.45; chest.castShadow = true; g.add(chest);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.74, 0.34, 10), M(BRONZE, 0.5));
    belt.position.y = 2.92; g.add(belt);
    parts.panels = [];
    const seasonC = [0x7ec850, 0xf2b13c, 0xe06a2c, 0xbcd9ea];
    for (let i = 0; i < 4; i++) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.9, 0.09),
        new THREE.MeshStandardMaterial({ color: seasonC[i], roughness: 0.7, emissive: seasonC[i], emissiveIntensity: i === 2 ? 0.85 : 0.18 }));
      const a = -0.52 + i * 0.35;
      p.position.set(Math.sin(a) * 0.92, 1.72, Math.cos(a) * 0.92);
      p.rotation.set(0.16, a, 0); p.castShadow = true; g.add(p); parts.panels.push(p);
    }
    // High collar + one bronze leaf pauldron.
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.72, 0.62, 10, 1, true), M(INDIGO_D));
    collar.position.y = 4.12; g.add(collar);
    const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.52, 12, 8), M(BRONZE, 0.45));
    pauldron.scale.set(1.35, 0.7, 1.3); pauldron.position.set(-0.88, 3.9, 0); pauldron.castShadow = true; g.add(pauldron);
    const pauldron2 = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), M(INDIGO_D));
    pauldron2.scale.set(1.25, 0.65, 1.2); pauldron2.position.set(0.88, 3.88, 0); g.add(pauldron2);
    // Head, long braid with four season cords.
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 14), M(0xe8b48e, 0.65));
    head.position.y = 4.55; head.castShadow = true; g.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.5, 18, 12), M(0x2a2038));
    hair.scale.set(1, 0.92, 1); hair.position.set(0, 4.68, 0.1); g.add(hair);
    parts.braid = new THREE.Group();
    for (let i = 0; i < 7; i++) {
      const seg = new THREE.Mesh(new THREE.SphereGeometry(0.24 - i * 0.016, 10, 8), M(0x2a2038));
      seg.position.set(Math.sin(i * 1.4) * 0.09, -i * 0.34, 0.34 + i * 0.045); parts.braid.add(seg);
      const cord = new THREE.Mesh(new THREE.TorusGeometry(0.2 - i * 0.012, 0.045, 6, 12), M(seasonC[i % 4]));
      cord.position.copy(seg.position); cord.rotation.x = Math.PI / 2.4; parts.braid.add(cord);
    }
    parts.braid.position.set(0.18, 4.5, 0.16); g.add(parts.braid);
    // Long brick-red scarf flowing behind.
    const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.17, 8, 16), M(SCARF));
    scarfRing.position.y = 4.18; scarfRing.rotation.x = Math.PI / 2.15; g.add(scarfRing);
    parts.scarf = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const seg = new THREE.Mesh(new THREE.BoxGeometry(0.4 - i * 0.04, 0.09, 0.62), M(i % 2 ? 0xa83228 : SCARF));
      seg.position.set(-i * 0.09, -i * 0.3, 0.4 + i * 0.5); seg.rotation.x = 0.5; seg.rotation.y = 0.18; seg.castShadow = true; parts.scarf.add(seg);
    }
    parts.scarf.position.set(-0.62, 4.05, 0.18); parts.scarf.rotation.y = 0.55; g.add(parts.scarf);
    // Glass season-core on her back, glowing autumn.
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 14),
      new THREE.MeshStandardMaterial({ color: 0xffb35e, emissive: 0xe06a2c, emissiveIntensity: 1.5, roughness: 0.2 }));
    core.position.set(0, 3.35, 0.88); core.scale.setScalar(1.18); g.add(core); parts.core = core;
    const cage = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.07, 8, 20), M(BRONZE, 0.45));
    cage.position.copy(core.position); g.add(cage);
    // Arms: right hand holds the banner staff, left arm free.
    function arm(side, bend) {
      const a = new THREE.Group();
      const up = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.17, 1.15, 8), M(INDIGO));
      up.position.y = -0.55; up.castShadow = true; a.add(up);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), M(0xe8b48e, 0.65));
      hand.position.y = -1.2; a.add(hand);
      a.position.set(side * 0.72, 3.82, 0); a.rotation.z = side * bend; g.add(a); return a;
    }
    parts.armR = arm(1, 0.34); parts.armL = arm(-1, 0.2);
    // Banner staff with wind bells — her tool, never a sword.
    const staff = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 5.6, 8), M(0x5a4030));
    pole.position.y = 2.8; pole.castShadow = true; staff.add(pole);
    const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.25, 8), M(BRONZE, 0.5));
    cross.rotation.z = Math.PI / 2; cross.position.y = 5.25; staff.add(cross);
    parts.banner = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.55, 6, 1),
      new THREE.MeshStandardMaterial({ color: 0xe06a2c, side: THREE.DoubleSide, roughness: 0.8, emissive: 0x8a3a14, emissiveIntensity: 0.35 }));
    parts.banner.position.set(0, 4.35, 0.02); staff.add(parts.banner);
    const emblem = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20),
      new THREE.MeshBasicMaterial({ color: 0xffe9bd, side: THREE.DoubleSide }));
    emblem.position.set(0, 4.55, 0.05); emblem.scale.setScalar(0.75); staff.add(emblem);
    parts.bells = [];
    for (let i = 0; i < 4; i++) {
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), M(BRONZE, 0.35));
      bell.position.set(-0.54 + i * 0.36, 4.98, 0); staff.add(bell); parts.bells.push(bell);
    }
    staff.position.set(1.08, 0.1, 0.15); staff.rotation.z = -0.05; g.add(staff); parts.staff = staff;
    // Seated riding legs: visible thighs + shins, shown only in the saddle.
    parts.seated = new THREE.Group();
    for (const side of [-1, 1]) {
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.31, 1.55, 8), M(INDIGO_D));
      thigh.position.set(side * 0.8, 2.28, -0.72); thigh.rotation.x = 1.18; thigh.rotation.z = side * 0.34;
      thigh.castShadow = true; parts.seated.add(thigh);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 1.5, 8), M(0x3a2c28));
      shin.position.set(side * 1.28, 1.42, -1.18); shin.rotation.z = side * 0.13;
      shin.castShadow = true; parts.seated.add(shin);
      const bootToe = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.85), M(0x2c201c));
      bootToe.position.set(side * 1.34, 0.72, -1.42); parts.seated.add(bootToe);
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.65, 1.15), M(INDIGO));
      skirt.position.set(side * 1.02, 2.05, 0.28); skirt.rotation.z = side * 0.22; skirt.rotation.x = 0.18;
      parts.seated.add(skirt);
    }
    parts.seated.visible = false; g.add(parts.seated);
    // Boots below the coat hem.
    parts.legs = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.26, 1.15, 8), M(0x3a2c28));
      boot.position.y = -0.55; boot.castShadow = true; leg.add(boot);
      leg.position.set(side * 0.34, 1.25, 0); g.add(leg); parts.legs.push(leg);
    }
    g.userData.parts = parts; return g;
  };

  window.buildStag = function () {
    const g = new THREE.Group(); const parts = { legs: [], antlerLeaves: [] };
    const hide = M(0x8a6248), dark = M(0x6e4a34);
    const body = new THREE.Mesh(new THREE.SphereGeometry(1.55, 18, 14), hide);
    body.scale.set(1.55, 1, 0.92); body.position.y = 2.75; body.castShadow = true; g.add(body);
    const chest = new THREE.Mesh(new THREE.SphereGeometry(1.05, 14, 12), dark);
    chest.position.set(1.85, 2.95, 0); chest.castShadow = true; g.add(chest);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.78, 1.9, 10), hide);
    neck.position.set(2.55, 3.9, 0); neck.rotation.z = -0.55; neck.castShadow = true; g.add(neck);
    const headG = new THREE.Group(); headG.position.set(2.9, 4.35, 0); g.add(headG); parts.head = headG;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.72, 14, 12), hide);
    head.scale.set(1.35, 0.9, 0.8); head.position.set(0.65, 0.4, 0); head.castShadow = true; headG.add(head);
    const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.44, 0.95, 8), dark);
    muzzle.rotation.z = Math.PI / 2.2; muzzle.position.set(1.55, 0.15, 0); headG.add(muzzle);
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.85, 6), dark);
      ear.position.set(0.25, 0.9, side * 0.55); ear.rotation.x = side * 0.8; headG.add(ear);
      // Branching antlers carrying blossom and autumn leaves at once.
      const antler = new THREE.Group();
      const main = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, 2.3, 6), M(0xe8dcc0));
      main.position.set(-0.35, 1.05, 0); main.rotation.z = 0.38; antler.add(main);
      for (let i = 0; i < 4; i++) {
        const tine = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 1.05 - i * 0.14, 5), M(0xe8dcc0));
        tine.position.set(-0.55 - i * 0.26, 0.7 + i * 0.48, 0); tine.rotation.z = -0.35; antler.add(tine);
        const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 0), M([0xf2a7c3, 0xe06a2c, 0xf2b13c, 0x7ec850][i]));
        leaf.position.set(-0.85 - i * 0.26, 1.05 + i * 0.48, 0.12); antler.add(leaf); parts.antlerLeaves.push(leaf);
      }
      antler.position.set(0.4, 0.95, side * 0.42); antler.rotation.x = side * 0.34; antler.scale.setScalar(1.25); headG.add(antler);
    }
    for (const [lx, lz] of [[1.55, 0.62], [1.55, -0.62], [-1.65, 0.62], [-1.65, -0.62]]) {
      const leg = new THREE.Group();
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.2, 1.7, 8), hide);
      upper.position.y = -0.8; upper.castShadow = true; leg.add(upper);
      const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 1.35, 8), dark);
      lower.position.y = -2.15; leg.add(lower);
      leg.position.set(lx, 2.75, lz); g.add(leg); parts.legs.push(leg);
    }
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.34, 1.25, 7), dark);
    tail.position.set(-2.5, 3.15, 0); tail.rotation.z = 0.85; g.add(tail); parts.tail = tail;
    // Season-panel saddle blanket + bronze saddle.
    const seasonC = [0x7ec850, 0xf2b13c, 0xe06a2c, 0xbcd9ea];
    seasonC.forEach((c, i) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.95, 0.1), M(c));
      p.position.set(-0.95 + i * 0.64, 3.55, 1.32); p.rotation.x = 0.18; g.add(p);
      const q = p.clone(); q.position.z = -1.32; q.rotation.x = -0.18; g.add(q);
    });
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.34, 1.5), M(0x5a4030));
    saddle.position.set(0, 4.28, 0); saddle.castShadow = true; g.add(saddle);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.14, 1.58), M(BRONZE, 0.5));
    trim.position.set(0, 4.08, 0); g.add(trim);
    g.userData.parts = parts; return g;
  };
})();
