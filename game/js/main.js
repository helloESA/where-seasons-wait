// main.js — WHERE SEASONS WAIT: carry each swapped season home, routes open.
(function () {
  const params = new URLSearchParams(location.search);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.className = 'webgl';
  document.getElementById('scene').appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9fc7e8);
  scene.fog = new THREE.Fog(0xbcd4ea, 140, 280);
  const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 440);
  const sun = new THREE.DirectionalLight(0xfff0d0, 2.6);
  sun.position.set(-38, 52, 26); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -80, right: 80, top: 80, bottom: -80 });
  scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xcfe4ff, 0x7a8a5a, 1.15));
  const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(7, 32), new THREE.MeshBasicMaterial({ color: 0xfff3cf, fog: false }));
  sunDisc.position.set(-72, 58, -190); scene.add(sunDisc);

  const valley = buildValley(scene);
  const hero = buildHeroine(); hero.position.set(-7, 0, 28); hero.scale.setScalar(1.55); scene.add(hero);
  const stag = buildStag(); stag.position.set(3.5, 0, 24); stag.rotation.y = 2.4; stag.scale.setScalar(1.18); scene.add(stag);
  const hp = hero.userData.parts, sp = stag.userData.parts;

  const NAME = { spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter' };
  const TASKS = [
    { season: 'autumn', title: 'Return Autumn to the Orchard', body: 'Snow lies on the orchard — its tower holds Winter. Carry Autumn home; the leaf bridge will open.', route: 'leafBridge', routeName: 'Leaf bridge opened — north river crossing' },
    { season: 'winter', title: 'Return Winter to the Snowfields', body: 'Blossom drifts on the snow — its tower holds Spring. Carry Winter home; the lake will freeze into a road.', route: 'icePath', routeName: 'Lake frozen — walk the ice road' },
    { season: 'spring', title: 'Return Spring to the Meadow', body: 'Summer scorched the meadow gold. Carry Spring home; the vine bridge will grow.', route: 'plantBridge', routeName: 'Vine bridge grown — south river crossing' },
    { season: 'summer', title: 'Return Summer to the Wheatfields', body: 'Autumn leaves bury the wheat. Carry Summer home; the sun-stones will rise.', route: 'ford', routeName: 'Sun-stones risen — river ford open' },
  ];
  const state = {
    task: 0, carried: 'autumn', restored: {}, riding: false, paused: false, muted: false,
    exchanging: null, won: false, vy: 0, grounded: true, moved: false, dialogStep: {},
  };
  const unlocked = { leafBridge: false, icePath: false, plantBridge: false, ford: false };

  // ---- audio: wind bells + soft pad, all procedural, M mutes
  let AC = null, master = null;
  function audio() {
    if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      master = AC.createGain(); master.gain.value = state.muted ? 0 : 0.5; master.connect(AC.destination);
      [196, 294, 392].forEach(f => {
        const o = AC.createOscillator(), g = AC.createGain();
        o.type = 'sine'; o.frequency.value = f; g.gain.value = 0.016;
        o.connect(g); g.connect(master); o.start();
      });
    } catch (e) { /* silent */ }
  }
  function bell(freq, delay, vol) {
    if (!AC || state.muted) return;
    const t0 = AC.currentTime + (delay || 0);
    [1, 2.76].forEach((m, i) => {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = 'sine'; o.frequency.value = freq * m;
      g.gain.setValueAtTime((vol || 0.12) / (i + 1), t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.4);
      o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + 2.5);
    });
  }

  // ---- HUD helpers
  const $ = id => document.getElementById(id);
  function setTaskCard() {
    if (state.won) {
      $('taskKicker').textContent = '◆ ALL SEASONS HOME';
      $('taskTitle').textContent = 'The valley remembers you';
      $('taskBody').textContent = 'Four seasons restored, four routes open. Ride the stag anywhere — the valley is yours.';
      $('taskDist').textContent = '★ 4/4 seasons home';
      return;
    }
    const t = TASKS[state.task];
    $('taskKicker').textContent = '◆ SEASON TASK ' + (state.task + 1) + ' OF 4 · CARRYING ' + NAME[state.carried].toUpperCase();
    $('taskTitle').textContent = t.title;
    $('taskBody').textContent = t.body;
  }
  function refreshGems() {
    ['spring', 'summer', 'autumn', 'winter'].forEach(s =>
      $('gem-' + s).classList.toggle('lit', !!state.restored[s]));
    $('gemCount').textContent = Object.keys(state.restored).length + '/4';
  }
  function banner(big, small, ms) {
    $('bannerBig').textContent = big; $('bannerSmall').textContent = small;
    $('banner').style.display = 'block';
    clearTimeout(banner._t); banner._t = setTimeout(() => $('banner').style.display = 'none', ms || 3400);
  }
  function setCarried(season) {
    state.carried = season;
    const c = valley.SEASON[season];
    hp.core.material.color.setHex(c.glow); hp.core.material.emissive.setHex(c.c);
    hp.banner.material.color.setHex(c.c); hp.banner.material.emissive.setHex(c.c);
    hp.banner.material.emissiveIntensity = 0.3;
    const order = ['spring', 'summer', 'autumn', 'winter'];
    hp.panels.forEach((p, i) => {
      const s = order[i];
      p.material.emissiveIntensity = state.restored[s] ? 1.0 : (s === season ? 0.85 : 0.15);
    });
    sp.antlerLeaves.forEach(l => l.material.color.setHex(c.c));
    setTaskCard();
  }

  // ---- light route dots hero -> current tower
  const dots = [];
  for (let i = 0; i < 26; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.46, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0.95 }));
    scene.add(d); dots.push(d);
  }
  // ---- exchange wave + burst particles
  const wave = new THREE.Mesh(new THREE.TorusGeometry(1, 0.22, 8, 48),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }));
  wave.rotation.x = Math.PI / 2; wave.position.y = 1.2; scene.add(wave);
  const burstGeo = new THREE.BufferGeometry();
  const burstPos = new Float32Array(240 * 3), burstVel = [];
  for (let i = 0; i < 240; i++) burstVel.push([(Math.random() - 0.5) * 14, Math.random() * 13 + 3, (Math.random() - 0.5) * 14]);
  burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
  const burst = new THREE.Points(burstGeo, new THREE.PointsMaterial({ color: 0xffe9bd, size: 0.55, transparent: true, opacity: 0 }));
  scene.add(burst);

  function startExchange(season) {
    const tw = valley.towers[season];
    state.exchanging = { season, t: 0, tw };
    wave.position.set(tw.userData.x, 1.2, tw.userData.z);
    wave.material.color.setHex(valley.SEASON[season].glow);
    burst.material.color.setHex(valley.SEASON[season].glow);
    for (let i = 0; i < 240; i++) {
      burstPos[i * 3] = tw.userData.x; burstPos[i * 3 + 1] = 6; burstPos[i * 3 + 2] = tw.userData.z;
    }
    burstGeo.attributes.position.needsUpdate = true;
    [523, 659, 784, 1046].forEach((f, i) => bell(f, i * 0.28, 0.13));
    $('prompt').style.display = 'none';
  }
  function finishExchange() {
    const { season, tw } = state.exchanging;
    const task = TASKS[state.task];
    state.restored[season] = true;
    const heldBefore = tw.userData.held;
    tw.userData.held = season;
    tw.userData.orbMat.color.setHex(valley.SEASON[season].glow);
    tw.userData.orbMat.emissive.setHex(valley.SEASON[season].glow);
    tw.userData.beamMat.color.setHex(valley.SEASON[season].glow);
    tw.userData.ring.material.opacity = 0.35;
    valley.overlays[season].visible = false;
    if (season === 'spring') valley.flowers.visible = true;
    const routeObj = valley[task.route];
    routeObj.visible = true; unlocked[task.route] = true;
    state.exchanging = null;
    wave.material.opacity = 0; burst.material.opacity = 0;
    state.task++;
    refreshGems();
    if (state.task >= 4) {
      state.won = true; setCarried('spring');
      banner('THE SEASONS ARE HOME', 'Four routes open · the valley remembers what you changed', 6000);
      [392, 523, 659, 784, 1046, 1318].forEach((f, i) => bell(f, i * 0.3, 0.13));
    } else {
      setCarried(heldBefore);
      banner(NAME[season].toUpperCase() + ' IS HOME', task.routeName + ' · now carrying ' + NAME[heldBefore]);
    }
  }
  function updateExchange(dt) {
    const ex = state.exchanging; if (!ex) return;
    ex.t += dt; const k = Math.min(1, ex.t / 3.6);
    const s = 1 + k * 46;
    wave.scale.set(s, s, 1);
    wave.material.opacity = 0.85 * (1 - k);
    burst.material.opacity = 0.95 * (1 - k * 0.7);
    for (let i = 0; i < 240; i++) {
      burstPos[i * 3] += burstVel[i][0] * dt;
      burstPos[i * 3 + 1] += (burstVel[i][1] - ex.t * 4) * dt;
      burstPos[i * 3 + 2] += burstVel[i][2] * dt;
    }
    burstGeo.attributes.position.needsUpdate = true;
    const tw = ex.tw;
    tw.userData.orb.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.9);
    const routeObj = valley[TASKS[state.task].route];
    if (k > 0.35) { // route grows in behind the wave, overlay melts
      routeObj.visible = true;
      const rk = Math.min(1, (k - 0.35) / 0.55);
      routeObj.scale.set(1, 0.05 + rk * 0.95, 1);
      valley.overlays[ex.season].scale.setScalar(Math.max(0.01, 1 - rk));
    }
    if (k >= 1) { routeObj.scale.set(1, 1, 1); valley.overlays[ex.season].scale.setScalar(1); finishExchange(); }
  }

  // ---- collision: circles, river (unless crossing), lake (unless frozen), bounds
  const crossings = [
    { z0: -8.6, z1: -3.4, open: () => true },
    { z0: -44.5, z1: -39.5, open: () => unlocked.leafBridge },
    { z0: 31.5, z1: 36.5, open: () => unlocked.plantBridge },
    { z0: 11.3, z1: 16.7, open: () => unlocked.ford },
  ];
  function collide(p, radius) {
    for (const c of valley.colliders) {
      const dx = p.x - c.x, dz = p.z - c.z, rr = c.r + radius, d2 = dx * dx + dz * dz;
      if (d2 < rr * rr) { if (d2 <= 0.0001) { p.x = c.x + rr; continue; }
        const d = Math.sqrt(d2); p.x = c.x + dx / d * rr; p.z = c.z + dz / d * rr;
      }
    }
    const rx = valley.riverX(p.z);
    if (Math.abs(p.x - rx) < 3.9 + radius && p.z > -104 && p.z < 54 &&
        !crossings.some(c => p.z > c.z0 && p.z < c.z1 && c.open())) {
      p.x = rx + (p.x >= rx ? 1 : -1) * (3.9 + radius);
    }
    if (!unlocked.icePath) {
      const L = valley.lake, nx = (p.x - L.x) / (L.rx + radius), nz = (p.z - L.z) / (L.rz + radius);
      const q = nx * nx + nz * nz;
      if (q < 1 && q > 0.0001) {
        const s = 1 / Math.sqrt(q);
        p.x = L.x + (p.x - L.x) * s; p.z = L.z + (p.z - L.z) * s;
      }
    }
    p.x = Math.max(-104, Math.min(104, p.x));
    p.z = Math.max(-104, Math.min(54, p.z));
  }

  // ---- input
  let yaw = 0.02, pitch = 0.42, camDist = 0;
  const keys = {};
  let toastTimer = setTimeout(() => $('toast').style.opacity = '0', 14000);
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    keys[k] = true; audio();
    if (k === 'escape' || k === 'p') {
      state.paused = !state.paused;
      $('pause').style.display = state.paused ? 'flex' : 'none';
    }
    if (k === 'm') { state.muted = !state.muted; if (master) master.gain.value = state.muted ? 0 : 0.5; }
    if (state.paused) return;
    if (k === ' ') { e.preventDefault(); if (state.grounded && !state.riding) { state.vy = 8.5; state.grounded = false; } }
    if (k === 'e') toggleRide();
    if (k === 'f') interact();
  });
  addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);
  let drag = null;
  addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; audio(); });
  addEventListener('pointerup', () => drag = null);
  addEventListener('pointermove', e => {
    if (!drag) return;
    yaw -= (e.clientX - drag[0]) * 0.005;
    pitch = Math.max(0.06, Math.min(0.95, pitch + (e.clientY - drag[1]) * 0.004));
    drag = [e.clientX, e.clientY];
  });
  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  function dist2(a, b) { const dx = a.x - b.x, dz = a.z - b.z; return Math.hypot(dx, dz); }
  function toggleRide() {
    if (state.riding) {
      state.riding = false;
      hero.position.set(stag.position.x + 3.2, 0, stag.position.z + 1);
      collide(hero.position, 0.9);
    } else if (dist2(hero.position, stag.position) < 8) {
      state.riding = true; bell(784, 0, 0.07);
      if (!state.moved) $('toast').style.opacity = '0';
    }
  }
  function interact() {
    if (state.exchanging || state.won) return;
    const season = TASKS[state.task].season, tw = valley.towers[season];
    if (dist2(hero.position, tw.userData) < 11 && state.carried === season) { startExchange(season); return; }
    for (const n of valley.npcs) {
      if (dist2(hero.position, n) < 6) {
        const step = state.dialogStep[n.x] || 0;
        $('dialog').textContent = '“' + n.lines[step % n.lines.length] + '”';
        $('dialog').style.display = 'block';
        state.dialogStep[n.x] = step + 1;
        clearTimeout(interact._t);
        interact._t = setTimeout(() => $('dialog').style.display = 'none', 4200);
        bell(659, 0, 0.05);
        return;
      }
    }
  }

  // ---- minimap + compass
  const mm = $('minimap').getContext('2d');
  function drawMinimap() {
    const S = 160, C = S / 2, k = S / 230;
    mm.clearRect(0, 0, S, S);
    [['#7ec850', 0, C], ['#e8c95e', C, C], ['#dfeaf2', 0, 0], ['#e08a44', C, 0]]
      .forEach(([c, x, y]) => { mm.fillStyle = c; mm.fillRect(x, y, C, C); });
    mm.strokeStyle = '#3f9fd8'; mm.lineWidth = 5; mm.beginPath();
    mm.moveTo(C + 14 * k, S); mm.quadraticCurveTo(C + 6 * k, C, C + 12 * k, 0); mm.stroke();
    const cols = { spring: '#4e9e3e', summer: '#d98a2e', autumn: '#b83a2e', winter: '#7ab8d8' };
    for (const s in valley.towers) {
      const u = valley.towers[s].userData;
      mm.fillStyle = cols[s]; mm.strokeStyle = '#3a2c4c'; mm.lineWidth = 2;
      mm.beginPath(); mm.arc(C + u.x * k, C + (u.z + 22) * k, 6, 0, 7); mm.fill(); mm.stroke();
      if (state.restored[s]) { mm.fillStyle = '#fff'; mm.font = 'bold 10px Nunito'; mm.fillText('✓', C + u.x * k - 4, C + (u.z + 22) * k + 4); }
    }
    if (!state.won) {
      const u = valley.towers[TASKS[state.task].season].userData;
      mm.fillStyle = '#fff'; mm.font = 'bold 15px Fredoka';
      mm.fillText('★', C + u.x * k - 7, C + (u.z + 22) * k - 9);
    }
    const hx = C + hero.position.x * k, hy = C + (hero.position.z + 22) * k;
    mm.save(); mm.translate(hx, hy); mm.rotate(-hero.rotation.y + Math.PI);
    mm.fillStyle = '#b83a2e'; mm.strokeStyle = '#fff'; mm.lineWidth = 2;
    mm.beginPath(); mm.moveTo(0, -8); mm.lineTo(5, 6); mm.lineTo(-5, 6); mm.closePath(); mm.fill(); mm.stroke();
    mm.restore();
  }
  const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  function drawCompass() {
    const idx = ((Math.round(yaw / (Math.PI / 4)) % 8) + 8) % 8;
    const seq = [-2, -1, 0, 1, 2].map(o => DIRS[(idx + o + 8) % 8]);
    $('compass').innerHTML = seq.map((d, i) => i === 2 ? '<b>' + d + '</b>' : d).join('&nbsp;&nbsp;');
  }

  // ---- screenshot / test staging (deterministic, from the real build)
  function stage(shot) {
    $('toast').style.display = 'none';
    if (shot === 'world') { hero.position.set(-4, 0, 35); stag.position.set(5, 0, 30); stag.rotation.y = 2.7; yaw = -0.04; pitch = 0.58; camDist = 19; }
    if (shot === 'journey') { // riding the stag over the opened leaf bridge
      ['autumn'].forEach(s => { state.restored[s] = true; valley.overlays[s].visible = false; });
      valley.leafBridge.visible = true; unlocked.leafBridge = true;
      state.task = 1; setCarried('winter'); refreshGems();
      stag.position.set(10, 0, -42); stag.rotation.y = -Math.PI; state.riding = true;
      hero.position.set(10, 0, -42); yaw = Math.PI / 2 - 0.42; pitch = 0.36; camDist = 20;
    }
    if (shot === 'mechanic') { // mid-exchange wave at the orchard tower
      hero.position.set(9, 0, -50); hero.rotation.y = 0; stag.position.set(20, 0, -49); stag.rotation.y = 2.6;
      yaw = 0.18; pitch = 0.24; camDist = 23; startExchange('autumn');
      state.exchanging.t = 1.5;
    }
    if (shot === 'life') { // village, NPC, stag, restored spring flowers
      state.restored.spring = true; valley.overlays.spring.visible = false; valley.flowers.visible = true;
      refreshGems();
      hero.position.set(-13, 0, 11); hero.rotation.y = 0.4;
      stag.position.set(-4, 0, 5); stag.rotation.y = 2.9;
      yaw = 1.0; pitch = 0.38; camDist = 19;
      $('dialog').textContent = '“Keeper… you came back. The seasons are turning home.”';
      $('dialog').style.display = 'block';
    }
  }

  setCarried('autumn'); refreshGems();
  if (params.get('shot')) stage(params.get('shot'));

  const clock = new THREE.Clock();
  let walkPhase = 0, stagPhase = 0;
  function tick() {
    requestAnimationFrame(tick);
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    if (!state.paused) {
      updateExchange(dt);
      const mover = state.riding ? stag : hero;
      const speed = (keys.shift ? 16 : 9) * (state.riding ? 1.75 : 1);
      let ix = 0, iz = 0;
      if (keys.w) iz += 1; if (keys.s) iz -= 1; if (keys.a) ix -= 1; if (keys.d) ix += 1;
      const moving = (ix || iz) && !state.exchanging;
      if (moving) {
        if (!state.moved) { state.moved = true; clearTimeout(toastTimer); setTimeout(() => $('toast').style.opacity = '0', 2500); }
        const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx;
        let dx = fx * iz + rx * ix, dz = fz * iz + rz * ix;
        const len = Math.hypot(dx, dz); dx /= len; dz /= len;
        mover.position.x += dx * speed * dt;
        mover.position.z += dz * speed * dt;
        collide(mover.position, state.riding ? 1.6 : 0.9);
        const targetRot = state.riding ? Math.atan2(dx, dz) - Math.PI / 2 : Math.atan2(dx, dz) + Math.PI;
        let diff = targetRot - mover.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        mover.rotation.y += diff * Math.min(1, dt * 7);
      }
      // hero vertical: jump + walk bob; stag companion follow
      if (state.riding) {
        hero.position.set(stag.position.x, 4.35 + (moving ? Math.abs(Math.sin(t * 6)) * 0.18 : 0), stag.position.z);
        hero.rotation.y = stag.rotation.y + Math.PI / 2 + Math.PI;
      } else {
        if (!state.grounded) {
          hero.position.y += state.vy * dt; state.vy -= 26 * dt;
          if (hero.position.y <= 0) { hero.position.y = 0; state.grounded = true; }
        } else hero.position.y = moving ? Math.abs(Math.sin(walkPhase)) * 0.16 : Math.sin(t * 1.6) * 0.035;
        const dStag = dist2(stag.position, hero.position);
        if (dStag > 10) {
          const dx = hero.position.x - stag.position.x, dz = hero.position.z - stag.position.z;
          const len = Math.hypot(dx, dz), sp2 = Math.min(20, 6 + dStag * 0.55);
          stag.position.x += dx / len * sp2 * dt;
          stag.position.z += dz / len * sp2 * dt;
          collide(stag.position, 1.6);
          stag.rotation.y = Math.atan2(dx, dz) - Math.PI / 2;
          stagPhase += dt * 8;
          sp.legs.forEach((l, i) => l.rotation.z = Math.sin(stagPhase + (i % 2) * Math.PI) * 0.45);
        } else sp.legs.forEach(l => l.rotation.z *= 0.85);
      }
      walkPhase += dt * (moving ? (keys.shift ? 13 : 9.5) : 0);
      const swing = moving ? Math.sin(walkPhase) * 0.55 : 0;
      hp.legs[0].rotation.x = swing; hp.legs[1].rotation.x = -swing;
      hp.armL.rotation.x = -swing * 0.7;
      hp.scarf.rotation.y = 0.55 + Math.sin(t * 2.2) * 0.3;
      hp.scarf.rotation.x = Math.sin(t * 3.1) * 0.12 + (moving ? 0.25 : 0);
      hp.braid.rotation.x = Math.sin(t * 1.8) * 0.07;
      hp.bells.forEach((b, i) => { b.position.x = -0.54 + i * 0.36 + Math.sin(t * 3 + i) * 0.05; });
      hp.core.material.emissiveIntensity = 1.4 + Math.sin(t * 2.6) * 0.45;
      const bp = hp.banner.geometry.attributes.position;
      for (let i = 0; i < bp.count; i++) bp.setZ(i, Math.sin(t * 4 + bp.getX(i) * 3) * 0.14 * (0.75 - bp.getX(i)));
      bp.needsUpdate = true;
      // stag life: breathing, head sway, tail, legs while riding
      stag.scale.setScalar(1.18 + Math.sin(t * 1.7) * 0.008);
      sp.head.rotation.z = Math.sin(t * 0.9) * 0.09;
      sp.head.rotation.y = Math.sin(t * 0.6) * 0.16;
      sp.tail.rotation.x = Math.sin(t * 2.6) * 0.4;
      if (state.riding && moving) {
        stagPhase += dt * 9;
        sp.legs.forEach((l, i) => l.rotation.z = Math.sin(stagPhase + (i % 2) * Math.PI) * 0.5);
      }
      // towers, route dots, motes, smoke, npc marks
      for (const s in valley.towers) {
        const u = valley.towers[s].userData;
        u.orb.scale.setScalar(state.exchanging && state.exchanging.season === s ? u.orb.scale.x : 1 + Math.sin(t * 2.2) * 0.08);
        u.ring.scale.setScalar(1 + Math.sin(t * 2.6) * 0.045);
      }
      const target = state.won ? hero.position : valley.towers[TASKS[state.task].season].userData;
      dots.forEach((d, i) => {
        const k = (i + 1) / (dots.length + 1);
        d.position.set(
          hero.position.x + (target.x - hero.position.x) * k,
          1.15 + Math.sin(t * 4 - i * 0.55) * 0.3,
          hero.position.z + (target.z - hero.position.z) * k);
        d.scale.setScalar(state.won ? 0.001 : 1 + Math.sin(t * 4 - i * 0.55) * 0.4);
      });
      valley.motes.rotation.y = t * 0.008;
      valley.smokePuffs.forEach(({ puff, base, off }) => {
        const k = (t * 0.14 + off) % 1;
        puff.position.set(base.x + k * 2.2, base.y + k * 4.5, base.z);
        puff.scale.setScalar(0.7 + k * 1.6);
        puff.material.opacity = 0.32 * (1 - k);
      });
      valley.npcs.forEach((n, i) => { n.mark.position.y = 4.15 + Math.sin(t * 2.4 + i * 2) * 0.16; });
      // prompt + distance
      const prompt = $('prompt');
      let shown = '';
      if (!state.won && !state.exchanging) {
        const season = TASKS[state.task].season, tw = valley.towers[season].userData;
        const d = dist2(hero.position, tw);
        $('taskDist').textContent = '➤ Follow the light route · ' + Math.round(d) + ' m';
        if (d < 11) shown = '<b>F</b> Return ' + NAME[season] + ' to its tower';
      }
      if (!shown && !state.riding && dist2(hero.position, stag.position) < 8) shown = '<b>E</b> Ride the great stag';
      if (!shown) for (const n of valley.npcs) if (dist2(hero.position, n) < 6) shown = '<b>F</b> Talk';
      if (shown) { prompt.innerHTML = shown; prompt.style.display = 'block'; }
      else prompt.style.display = 'none';
    }
    // third-person camera, close and low; slight ground clamp avoids clipping
    const focus = state.riding ? stag.position : hero.position;
    const dist = camDist || (state.riding ? 17.5 : 15);
    camera.position.set(
      focus.x + Math.sin(yaw) * Math.cos(pitch) * dist,
      Math.max(2.2, focus.y + 3 + Math.sin(pitch) * dist),
      focus.z + Math.cos(yaw) * Math.cos(pitch) * dist);
    camera.lookAt(focus.x - Math.sin(yaw) * (camDist ? 11 : 6), focus.y + 3.1, focus.z - Math.cos(yaw) * (camDist ? 11 : 6));
    drawMinimap(); drawCompass();
    renderer.render(scene, camera);
  }
  tick();

  // ---- self-test hook (?test=1): plays all 4 exchanges + collision probes
  window.__wsw = { state, unlocked, hero, stag, valley, interact, collide, TASKS };
  if (params.get('test')) {
    const out = [];
    const probe = (x, z) => { const p = { x, z }; collide(p, 0.9); return p; };
    out.push('river-blocked-before:' + (Math.abs(probe(valley.riverX(-42), -42).x - valley.riverX(-42)) > 3));
    out.push('lake-blocked-before:' + (Math.hypot(probe(-19, -30).x + 19, probe(-19, -30).z + 30) > 5));
    out.push('bridge-open:' + (Math.abs(probe(valley.riverX(-6), -6).x - valley.riverX(-6)) < 0.01));
    let step = 0;
    const iv = setInterval(() => {
      if (state.exchanging) { state.exchanging.t += 1.2; updateExchange(0.01); return; }
      if (step < 4) {
        const season = TASKS[step].season, tw = valley.towers[season].userData;
        hero.position.set(tw.x, 0, tw.z + 8);
        out.push('carried-' + step + ':' + state.carried);
        interact();
        out.push('exchange-started-' + step + ':' + !!state.exchanging);
        step++;
      } else {
        clearInterval(iv);
        out.push('won:' + state.won);
        out.push('routes:' + ['leafBridge', 'icePath', 'plantBridge', 'ford'].map(r => unlocked[r]).join(','));
        out.push('river-crossing-after:' + (Math.abs(probe(valley.riverX(-42), -42).x - valley.riverX(-42)) < 0.01));
        out.push('lake-walkable-after:' + (Math.hypot(probe(-19, -30).x + 19, probe(-19, -30).z + 30) < 0.01));
        out.push('house-collision:' + (Math.hypot(probe(-25, 6).x + 25, probe(-25, 6).z - 6) > 2));
        const div = document.createElement('div');
        div.id = 'testout'; div.textContent = 'TESTOUT ' + out.join(' | ');
        document.body.appendChild(div);
        document.title = 'TESTDONE';
      }
    }, 450);
  }
})();
