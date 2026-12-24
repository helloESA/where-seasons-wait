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
  scene.fog = new THREE.Fog(0xbcd4ea, 170, 380);
  const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 640);
  const sun = new THREE.DirectionalLight(0xfff0d0, 2.6);
  sun.position.set(-38, 52, 26); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -120, right: 120, top: 120, bottom: -120 });
  scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xcfe4ff, 0x7a8a5a, 1.15));
  const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(7, 32), new THREE.MeshBasicMaterial({ color: 0xfff3cf, fog: false }));
  sunDisc.position.set(-72, 58, -190); scene.add(sunDisc);

  const valley = buildValley(scene);
  const hero = buildHeroine(); hero.position.set(-7, 0, 28); hero.scale.setScalar(1.02); scene.add(hero);
  const stag = buildStag(); stag.position.set(3.5, 0, 24); stag.rotation.y = 2.4; stag.scale.setScalar(1.05); scene.add(stag);
  const hp = hero.userData.parts, sp = stag.userData.parts;

  const NAME = { spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter' };
  const TASKS = [
    { season: 'autumn', title: 'Return Autumn to the Orchard', body: 'Snow lies on the orchard — its tower holds Winter. Carry Autumn home; the leaf bridge will open.', route: 'leafBridge', routeName: 'Leaf bridge opened — north river crossing' },
    { season: 'winter', title: 'Return Winter to the Snowfields', body: 'Blossom drifts on the snow — its tower holds Spring. Carry Winter home; the lake will freeze into a road.', route: 'icePath', routeName: 'Lake frozen — walk the ice road' },
    { season: 'spring', title: 'Return Spring to the Meadow', body: 'Summer scorched the meadow gold. Carry Spring home; the vine bridge will grow.', route: 'plantBridge', routeName: 'Vine bridge grown — south river crossing' },
    { season: 'summer', title: 'Return Summer to the Wheatfields', body: 'Autumn leaves bury the wheat. Carry Summer home; the sun-stones will rise.', route: 'ford', routeName: 'Sun-stones risen — river ford open' },
  ];
  const CHAPTERS = [
    { item: 'Old Orchard Bell', itemPos: [26, -46], towerName: 'Goldroot',
      towerLine: 'Winter has taken the orchard. But these trees still remember their autumn leaves.',
      doneLine: 'The leaves are falling again… I thought I had forgotten this sound. Perhaps the valley has not forgotten me.',
      fragment: 'The first bell rang. Somewhere beneath the ice, another one answered.' },
    { item: 'Frostbell Chime', itemPos: [-10, -44], towerName: 'Frostbell',
      towerLine: 'Winter is wandering without rest. Find the frozen bell. The ice must remember its own song.',
      doneLine: 'I remember now. I was afraid to return with an empty promise. But silence was never what this valley needed.',
      fragment: 'A promise cannot heal a home if no one returns to keep it.' },
    { item: 'First Bloom Seed', itemPos: [-58, 10], towerName: 'Bloomwatch',
      towerLine: 'The flowers are waiting, but the roots have lost their way. Bring Spring home, and give the valley a new beginning.',
      doneLine: 'New flowers… after all these years. Perhaps returning home means choosing what I can become.',
      fragment: 'The valley was not asking for its past. It was asking for a future.' },
    { item: 'Sunseed', itemPos: [48, 26], towerName: 'Sunspire',
      towerLine: 'One season remains far from home. The valley has waited long enough. Bring Summer back.',
      doneLine: 'Four seasons. Four homes. A home is not something we keep frozen. It is something we care for, as it changes.',
      fragment: 'Return to Hearthvale. The old tree is waiting.' },
  ];
  const QUESTS = {
    quest_spring_bells: { npc: 'Mira', item: 'Blossom Bell', need: 3, spots: [[-30, 30], [-48, 14], [-22, 38]],
      open: 'Spring came home, but the bees forgot the way. Please bring me three blossom bells.',
      done: 'Listen. The hum is back. Home sounds like this.', reward: 'Bee trails mark the nearest memory on your map.' },
    quest_summer_mill: { npc: 'Tomas', item: 'Golden Sheaf', need: 4, spots: [[58, 30], [82, 8], [44, 38], [88, 30]],
      open: 'Summer is back, yet my mill still sleeps. I need four golden sheaves to wake the wheel.',
      done: 'There it turns. Bread, shade, and a road home.', reward: 'The windmill turns again over the wheatfields.' },
    quest_autumn_table: { npc: 'Fenna', item: 'Ripe Apple', need: 5, spots: [[28, -34], [44, -52], [20, -58], [52, -38], [36, -64]],
      open: 'Autumn returned, but the orchard drops its fruit for no one. Gather five ripe apples for the village table.',
      done: 'Sweet and sharp. Just like coming home.', reward: 'The orchard ladder viewpoint is open.' },
    quest_winter_lights: { npc: 'Sanna', item: 'Frost Lantern', need: 3, spots: [[-34, -30], [-20, -40], [-30, -22]],
      open: 'The lake froze, but our path lights went dark. Please bring back three frost lanterns.',
      done: 'Now the ice shows the way home, even at dusk.', reward: 'Frost lanterns now mark the safe ice road.' },
  };
  const MEMORIES = [
    ['Old Ribbon', -10, 16, 'Someone once tied this here, hoping to find their way back.'],
    ['Pressed Meadow Flower', -34, 8, 'Someone kept spring in a book, waiting to return.'],
    ['Sun-Bleached Kite', 70, 24, 'It flew far, but the string always pointed home.'],
    ['Miller’s Wooden Spoon', 64, 10, 'Every home has a spoon that knows the soup.'],
    ['Amber Leaf Charm', 42, -48, 'A leaf that refused to fall until autumn came home.'],
    ['Cider Cup', 24, -30, 'Still warm, as if someone just set it down.'],
    ['Frozen Flower', -14, -30, 'Some memories remain, even beneath the coldest ice.'],
    ['Frost Glass Marble', -24, -34, 'Winter kept this small blue world safe under the ice.'],
    ['Blue Feather', -62, -2, 'The wind remembers every road we have taken.'],
    ['Keeper’s Pendant', -16, 6, 'You were never meant to carry the valley alone.'],
  ];
  const state = {
    task: 0, carried: 'autumn', restored: {}, riding: false, paused: false, muted: false,
    exchanging: null, won: false, vy: 0, grounded: true, moved: false, dialogStep: {},
    started: false, phase: 'item', seasonsDone: false, memories: new Set(),
    quests: {}, dialogQueue: [], mapOpen: false, zoom: 17, endingSeen: false,
  };
  for (const q in QUESTS) state.quests[q] = { stage: 'new', have: 0 };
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
        o.type = 'sine'; o.frequency.value = f; g.gain.value = 0.013;
        o.connect(g); g.connect(master); o.start();
      });
      const noiseBuf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate);
      const nd = noiseBuf.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      function noiseLoop(freq, gain, type) {
        const src = AC.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
        const f = AC.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = 0.6;
        const g = AC.createGain(); g.gain.value = gain;
        src.connect(f); f.connect(g); g.connect(master); src.start();
        return { f, g };
      }
      window.__amb = { wind: noiseLoop(420, 0.028), water: noiseLoop(900, 0.0, 'highpass'), leaves: noiseLoop(2600, 0.0, 'highpass') };
      setInterval(() => { // sparse birds / bees by biome
        if (!AC || state.muted || !state.started) return;
        const bx = hero.position.x, bz = hero.position.z;
        if (bz < -18 && bx < 0) return; // quiet snowfields
        const base = bx < 0 && bz > 0 ? 1560 : 2100;
        bell(base + Math.random() * 500, 0, 0.012);
        if (Math.random() < 0.6) bell(base * 1.19, 0.16, 0.01);
      }, 3400);
    } catch (e) { /* silent */ }
  }
  function thud(vol, freq) {
    if (!AC || state.muted) return;
    const o = AC.createOscillator(), g = AC.createGain(), t0 = AC.currentTime;
    o.type = 'sine'; o.frequency.setValueAtTime(freq || 90, t0);
    o.frequency.exponentialRampToValueAtTime(45, t0 + 0.12);
    g.gain.setValueAtTime(vol || 0.05, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + 0.16);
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
    if (state.seasonsDone) {
      $('taskKicker').textContent = '◆ FINAL RETURN';
      $('taskTitle').textContent = 'Return to Hearthvale';
      $('taskBody').textContent = 'All four seasons are home. Meet the old tree at the village heart.';
      return;
    }
    const t = TASKS[state.task], ch = CHAPTERS[state.task];
    $('taskKicker').textContent = '◆ CHAPTER ' + (state.task + 1) + ' OF 4 · CARRYING ' + NAME[state.carried].toUpperCase();
    if (state.phase === 'item') {
      $('taskTitle').textContent = 'Find the ' + ch.item;
      $('taskBody').textContent = ch.towerLine;
    } else { $('taskTitle').textContent = t.title; $('taskBody').textContent = t.body; }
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
  function showDialog(who, lines) {
    state.dialogQueue = lines.map(text => ({ who, text }));
    nextDialog();
  }
  function nextDialog() {
    const d = state.dialogQueue.shift();
    if (!d) { $('dialog').style.display = 'none'; return false; }
    $('dialog').innerHTML = '<div class="who">' + d.who.toUpperCase() + '</div>' + d.text +
      (state.dialogQueue.length ? '<div style="font-size:10px;color:#ffd98f;margin-top:4px">F ▸</div>' : '');
    $('dialog').style.display = 'block';
    clearTimeout(nextDialog._t);
    nextDialog._t = setTimeout(() => { if (!state.dialogQueue.length) $('dialog').style.display = 'none'; }, 7000);
    return true;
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
    const ch = CHAPTERS[state.task - 1];
    if (state.task >= 4) {
      state.seasonsDone = true; setCarried('spring'); setTaskCard();
      banner('THE SEASONS ARE HOME', 'Four routes open · return to Hearthvale', 6000);
      [392, 523, 659, 784, 1046, 1318].forEach((f, i) => bell(f, i * 0.3, 0.13));
    } else {
      state.phase = 'item';
      setCarried(heldBefore);
      banner(NAME[season].toUpperCase() + ' IS HOME', task.routeName + ' · now carrying ' + NAME[heldBefore]);
    }
    showDialog('Eira', [ch.doneLine, ch.fragment]);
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
    if (Math.abs(p.x - rx) < 3.9 + radius && p.z > -138 && p.z < 82 &&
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
    p.x = Math.max(-148, Math.min(148, p.x));
    p.z = Math.max(-138, Math.min(82, p.z));
  }

  // ---- pickups: story items, quest items, memories
  const pickups = [];
  function addPickup(kind, x, z, color, data) {
    const g = new THREE.Group();
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.55),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.9, roughness: 0.3 }));
    gem.position.y = 1.5; g.add(gem);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.07, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0.8 }));
    halo.rotation.x = Math.PI / 2; halo.position.y = 0.35; g.add(halo);
    g.position.set(x, 0, z); scene.add(g);
    const pk = Object.assign({ kind, x, z, group: g, gem, taken: false }, data || {});
    pickups.push(pk); return pk;
  }
  CHAPTERS.forEach((ch, i) => addPickup('story', ch.itemPos[0], ch.itemPos[1],
    valley.SEASON[TASKS[i].season].glow, { chapter: i, name: ch.item }));
  for (const qid in QUESTS) QUESTS[qid].spots.forEach(([x, z]) =>
    addPickup('quest', x, z, 0xffd98a, { quest: qid, name: QUESTS[qid].item }));
  MEMORIES.forEach(([name, x, z, line], i) =>
    addPickup('memory', x, z, 0xf2a7c3, { name, line, idx: i }));

  // ---- input
  let yaw = 0.02, pitch = 0.42, camDist = 0;
  const keys = {};
  let toastTimer = setTimeout(() => $('toast').style.opacity = '0', 14000);
  function startGame() {
    if (state.started) return;
    state.started = true; audio();
    $('opening').style.display = 'none';
    showDialog('Eira', ['I know this valley… yet it feels like a dream I can barely remember.',
      'Rowan, the bells are calling. Let us find where the seasons went.']);
    bell(659, 0.1, 0.08); bell(784, 0.45, 0.07);
  }
  $('startBtn').addEventListener('click', startGame);
  $('endingBtn').addEventListener('click', () => $('ending').style.display = 'none');
  addEventListener('wheel', e => {
    state.zoom = Math.max(8, Math.min(34, state.zoom + Math.sign(e.deltaY) * 2.2));
  }, { passive: true });
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    keys[k] = true; audio();
    if (!state.started) { if (k === 'enter' || k === ' ') startGame(); return; }
    if (k === 'tab') { e.preventDefault(); toggleMap(); return; }
    if (k === 'm') { toggleMap(); return; }
    if (k === 'escape' && state.mapOpen) { toggleMap(false); return; }
    if (k === 'escape' || k === 'p') {
      state.paused = !state.paused;
      $('pause').style.display = state.paused ? 'flex' : 'none';
    }
    if (k === 'n') { state.muted = !state.muted; if (master) master.gain.value = state.muted ? 0 : 0.5; }
    if (k === '+' || k === '=') state.zoom = Math.max(8, state.zoom - 2.2);
    if (k === '-' || k === '_') state.zoom = Math.min(34, state.zoom + 2.2);
    if (state.paused || state.mapOpen) return;
    if (k === ' ') { e.preventDefault(); if (state.grounded && !state.riding) { state.vy = 8.5; state.grounded = false; } }
    if (k === 'e') toggleRide();
    if (k === 'f') interact();
  });
  addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);
  let drag = null;
  addEventListener('pointerdown', e => { if (state.started) drag = [e.clientX, e.clientY]; audio(); });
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
  function questReward(qid) {
    if (qid === 'quest_spring_bells') banner('THE HUM IS BACK', 'Bee trails mark the nearest memory on your map');
    if (qid === 'quest_summer_mill') banner('THE MILL TURNS', 'Bread, shade, and a road home');
    if (qid === 'quest_autumn_table') { valley.ladder.visible = true; banner('THE VILLAGE TABLE', 'Orchard ladder viewpoint open'); }
    if (qid === 'quest_winter_lights') { valley.lakeLanterns.visible = true; banner('LIGHTS ON THE ICE', 'The safe ice road is marked'); }
    [659, 784, 1046].forEach((f, i) => bell(f, i * 0.22, 0.1));
  }
  function interact() {
    if (state.dialogQueue.length) { nextDialog(); return; }
    if (state.exchanging) return;
    // Ending: village heart tree after all seasons home.
    if (state.seasonsDone && !state.won && dist2(hero.position, { x: -16, z: -2 }) < 8) {
      state.won = true; state.endingSeen = true;
      valley.heartBloom.visible = true; valley.flowers.visible = true;
      setTaskCard();
      if (state.memories.size >= 10)
        $('endingText').innerHTML += '<br><br>Nothing we loved was ever truly lost. It was waiting to be remembered.';
      $('ending').style.display = 'flex';
      [392, 523, 659, 784, 1046, 1318].forEach((f, i) => bell(f, i * 0.32, 0.12));
      return;
    }
    // Tower exchange only after the chapter story item is found.
    if (!state.seasonsDone && state.phase === 'tower') {
      const season = TASKS[state.task].season, tw = valley.towers[season];
      if (dist2(hero.position, tw.userData) < 11 && state.carried === season) { startExchange(season); return; }
    }
    // Pickups.
    for (const pk of pickups) {
      if (pk.taken || dist2(hero.position, pk) > 4.2) continue;
      if (pk.kind === 'story' && pk.chapter !== state.task) continue;
      pk.taken = true; pk.group.visible = false; bell(1046, 0, 0.09); bell(1318, 0.14, 0.07);
      if (pk.kind === 'story') {
        state.phase = 'tower'; setTaskCard();
        showDialog('Eira', ['The ' + pk.name + '. Now carry ' + NAME[TASKS[state.task].season] +
          ' to ' + CHAPTERS[state.task].towerName + '.']);
      } else if (pk.kind === 'memory') {
        state.memories.add(pk.idx);
        $('memCount').textContent = state.memories.size + '/10';
        showDialog('✦ ' + pk.name, [pk.line]);
      } else if (pk.kind === 'quest') {
        const q = QUESTS[pk.quest], qs = state.quests[pk.quest];
        if (qs.stage === 'new') qs.stage = 'active';
        qs.have++;
        banner(pk.name.toUpperCase() + ' ' + qs.have + '/' + q.need,
          qs.have >= q.need ? 'Return to ' + q.npc : 'Keep gathering for ' + q.npc, 2600);
      }
      return;
    }
    // NPCs: quest givers first, then village folk.
    for (const n of valley.npcs) {
      if (dist2(hero.position, n) >= 6.5) continue;
      if (n.id && QUESTS[n.id]) {
        const q = QUESTS[n.id], qs = state.quests[n.id];
        if (qs.stage === 'new') { qs.stage = 'active'; showDialog(n.name, [q.open]); }
        else if (qs.stage === 'active' && qs.have >= q.need) {
          qs.stage = 'done'; showDialog(n.name, [q.done, q.reward]); questReward(n.id);
        } else if (qs.stage === 'active')
          showDialog(n.name, [q.item + 's gathered: ' + qs.have + ' of ' + q.need + '. The valley thanks you.']);
        else showDialog(n.name, [q.done]);
      } else {
        const step = state.dialogStep[n.x] || 0;
        showDialog(n.name || 'Villager', [n.lines[step % n.lines.length]]);
        state.dialogStep[n.x] = step + 1;
      }
      bell(659, 0, 0.05);
      return;
    }
  }

  // ---- minimap + compass
  const mm = $('minimap').getContext('2d');
  function drawMinimap() {
    const S = 160, C = S / 2, k = S / 320;
    mm.clearRect(0, 0, S, S);
    [['#7ec850', 0, C], ['#e8c95e', C, C], ['#dfeaf2', 0, 0], ['#e08a44', C, 0]]
      .forEach(([c, x, y]) => { mm.fillStyle = c; mm.fillRect(x, y, C, C); });
    mm.strokeStyle = '#3f9fd8'; mm.lineWidth = 5; mm.beginPath();
    mm.moveTo(C + 14 * k, S); mm.quadraticCurveTo(C + 6 * k, C, C + 12 * k, 0); mm.stroke();
    const cols = { spring: '#4e9e3e', summer: '#d98a2e', autumn: '#b83a2e', winter: '#7ab8d8' };
    for (const s in valley.towers) {
      const u = valley.towers[s].userData;
      mm.fillStyle = cols[s]; mm.strokeStyle = '#3a2c4c'; mm.lineWidth = 2;
      mm.beginPath(); mm.arc(C + u.x * k, C + (u.z + 28) * k, 6, 0, 7); mm.fill(); mm.stroke();
      if (state.restored[s]) { mm.fillStyle = '#fff'; mm.font = 'bold 10px Nunito'; mm.fillText('✓', C + u.x * k - 4, C + (u.z + 28) * k + 4); }
    }
    if (!state.won && !state.seasonsDone) {
      const u = valley.towers[TASKS[state.task].season].userData;
      mm.fillStyle = '#fff'; mm.font = 'bold 15px Fredoka';
      mm.fillText('★', C + u.x * k - 7, C + (u.z + 28) * k - 9);
    }
    const hx = C + hero.position.x * k, hy = C + (hero.position.z + 28) * k;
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

  function toggleMap(force) {
    state.mapOpen = force !== undefined ? force : !state.mapOpen;
    $('fullmap').style.display = state.mapOpen ? 'flex' : 'none';
    if (state.mapOpen) drawFullMap();
  }
  function drawFullMap() {
    const c = $('fullmapCanvas').getContext('2d'), W = 620, H = 430;
    const X = x => W / 2 + x * 1.85, Y = z => H / 2 + (z + 28) * 1.55;
    c.clearRect(0, 0, W, H);
    c.fillStyle = '#7ec850'; c.fillRect(0, H / 2 - 12, W / 2, H / 2 + 12);
    c.fillStyle = '#e8c95e'; c.fillRect(W / 2, H / 2 - 12, W / 2, H / 2 + 12);
    c.fillStyle = '#dfeaf2'; c.fillRect(0, 0, W / 2, H / 2 - 12);
    c.fillStyle = '#e08a44'; c.fillRect(W / 2, 0, W / 2, H / 2 - 12);
    c.fillStyle = 'rgba(246,236,216,.9)'; c.font = 'bold 13px Fredoka'; c.textAlign = 'center';
    c.fillText('SPRING MEADOW', W * 0.25, H - 16); c.fillText('SUMMER WHEATFIELDS', W * 0.75, H - 16);
    c.fillText('WINTER SNOWFIELDS', W * 0.25, 24); c.fillText('AUTUMN ORCHARD', W * 0.75, 24);
    c.strokeStyle = '#3f9fd8'; c.lineWidth = 9; c.beginPath();
    for (let z = 82; z >= -138; z -= 8) { const x = X(valley.riverX(z)), y = Y(z); z === 82 ? c.moveTo(x, y) : c.lineTo(x, y); }
    c.stroke();
    c.fillStyle = '#2e7ab8'; c.beginPath();
    c.ellipse(X(valley.lake.x), Y(valley.lake.z), valley.lake.rx * 1.85, valley.lake.rz * 1.55, 0, 0, 7); c.fill();
    const towerNames = { spring: 'Bloomwatch', summer: 'Sunspire', autumn: 'Goldroot', winter: 'Frostbell' };
    const cols = { spring: '#4e9e3e', summer: '#d98a2e', autumn: '#b83a2e', winter: '#7ab8d8' };
    for (const sn in valley.towers) {
      const u = valley.towers[sn].userData;
      c.fillStyle = cols[sn]; c.strokeStyle = '#3a2c4c'; c.lineWidth = 2;
      c.beginPath(); c.arc(X(u.x), Y(u.z), 9, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#2c2440'; c.font = 'bold 12px Fredoka';
      c.fillText(towerNames[sn] + (state.restored[sn] ? ' ✓' : ''), X(u.x), Y(u.z) - 14);
    }
    c.fillStyle = '#5a4030'; c.font = 'bold 13px Fredoka';
    c.fillText('⌂ Hearthvale', X(-18), Y(0) - 12);
    for (const n of valley.npcs) if (n.id && state.quests[n.id].stage !== 'done') {
      c.fillStyle = '#fff'; c.strokeStyle = '#b83a2e'; c.lineWidth = 2;
      const x = X(n.x), y = Y(n.z);
      c.beginPath(); c.moveTo(x, y - 8); c.lineTo(x + 7, y); c.lineTo(x, y + 8); c.lineTo(x - 7, y); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#2c2440'; c.font = 'bold 11px Fredoka'; c.fillText(n.name, x, y - 12);
    }
    c.fillStyle = '#f2a7c3'; c.font = 'bold 13px Fredoka';
    for (const pk of pickups) if (pk.kind === 'memory' && !pk.taken) c.fillText('✦', X(pk.x), Y(pk.z) + 4);
    if (state.quests.quest_spring_bells.stage === 'done') { // bee trail to nearest memory
      let best = null, bd = 1e9;
      for (const pk of pickups) if (pk.kind === 'memory' && !pk.taken) {
        const d = dist2(hero.position, pk); if (d < bd) { bd = d; best = pk; }
      }
      if (best) { c.strokeStyle = '#f2b13c'; c.setLineDash([5, 5]); c.lineWidth = 3;
        c.beginPath(); c.moveTo(X(hero.position.x), Y(hero.position.z)); c.lineTo(X(best.x), Y(best.z)); c.stroke(); c.setLineDash([]); }
    }
    const tp = currentTarget();
    if (tp) { c.fillStyle = '#fff'; c.strokeStyle = '#b83a2e'; c.font = 'bold 24px Fredoka';
      c.fillText('★', X(tp.x), Y(tp.z) - 16); }
    c.save(); c.translate(X(hero.position.x), Y(hero.position.z)); c.rotate(-hero.rotation.y + Math.PI);
    c.fillStyle = '#b83a2e'; c.strokeStyle = '#fff'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, -11); c.lineTo(7, 8); c.lineTo(-7, 8); c.closePath(); c.fill(); c.stroke(); c.restore();
    c.textAlign = 'left';
  }
  function currentTarget() {
    if (state.won) return null;
    if (state.seasonsDone) return { x: -16, z: -2 };
    if (state.phase === 'item') { const ch = CHAPTERS[state.task]; return { x: ch.itemPos[0], z: ch.itemPos[1] }; }
    return valley.towers[TASKS[state.task].season].userData;
  }

  // ---- screenshot / test staging (deterministic, from the real build)
  function stage(shot) {
    $('toast').style.display = 'none';
    state.started = true; $('opening').style.display = 'none';
    if (shot === 'world') { // promotional cover staged from the real build
      hero.position.set(-2, 0, 34); hero.rotation.y = Math.PI; hero.scale.setScalar(1.5);
      stag.position.set(6.5, 0, 29); stag.rotation.y = 2.75; stag.scale.setScalar(1.3);
      yaw = -0.05; pitch = 0.5; camDist = 17;
      const t = document.createElement('div');
      t.innerHTML = '<div style="position:absolute;left:0;right:0;bottom:26px;text-align:center;color:#fff;pointer-events:none;text-shadow:0 3px 16px rgba(20,16,50,.95)">' +
        '<div style="font-family:Fredoka;font-size:40px;letter-spacing:3px;line-height:1">WHERE SEASONS WAIT</div>' +
        '<div style="font-size:14px;color:#ffe9bd;font-weight:700;margin-top:5px">Swap seasons across 4 biomes to open routes · ride the great stag · no combat</div></div>';
      document.body.appendChild(t);
    }
    if (shot === 'journey') { // riding the stag over the opened leaf bridge
      ['autumn'].forEach(s => { state.restored[s] = true; valley.overlays[s].visible = false; });
      valley.leafBridge.visible = true; unlocked.leafBridge = true;
      state.task = 1; setCarried('winter'); refreshGems();
      stag.position.set(10, 0, -42); stag.rotation.y = -Math.PI; state.riding = true;
      hero.position.set(10, 0, -42); yaw = Math.PI / 2 - 0.42; pitch = 0.36; camDist = 20;
    }
    if (shot === 'mechanic') { // mid-exchange wave at the orchard tower
      hero.position.set(9, 0, -50); hero.rotation.y = 0; stag.position.set(20, 0, -49); stag.rotation.y = 2.6;
      yaw = 0.18; pitch = 0.24; camDist = 23; state.phase = 'tower'; setTaskCard(); startExchange('autumn');
      state.exchanging.t = 1.5;
    }
    if (shot === 'life') { // village, NPC, stag, restored spring flowers
      state.restored.spring = true; valley.overlays.spring.visible = false; valley.flowers.visible = true;
      refreshGems();
      hero.position.set(-11, 0, 7); hero.rotation.y = 0.4;
      stag.position.set(-5, 0, 2); stag.rotation.y = 2.9;
      yaw = 0.75; pitch = 0.34; camDist = 18;
      showDialog('Mara', ['Keeper… you came back to Hearthvale. The seasons are turning home.']);
    }
  }

  setCarried('autumn'); refreshGems();
  if (params.get('shot')) stage(params.get('shot')); else setTaskCard();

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
      const moving = (ix || iz) && !state.exchanging && state.started && !state.mapOpen;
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
        hero.position.set(stag.position.x, 3.55 + (moving ? Math.abs(Math.sin(t * 6)) * 0.14 : 0), stag.position.z);
        hero.rotation.y = stag.rotation.y + Math.PI / 2 + Math.PI;
        hp.legs[0].rotation.x = -1.25; hp.legs[1].rotation.x = -1.25; // seated, knees bent over the saddle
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
      if (!state.riding) { hp.legs[0].rotation.x = swing; hp.legs[1].rotation.x = -swing; }
      if (moving && state.started) { // footsteps / hooves
        state._step = (state._step || 0) + dt * (state.riding ? 2.6 : keys.shift ? 2.4 : 1.8);
        if (state._step > 1) { state._step = 0; thud(state.riding ? 0.07 : 0.035, state.riding ? 70 : 95); }
      }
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
      stag.scale.setScalar(1.05 + Math.sin(t * 1.7) * 0.008);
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
      const target = currentTarget() || hero.position;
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
      for (const pk of pickups) if (!pk.taken) {
        pk.gem.position.y = 1.5 + Math.sin(t * 2.6 + pk.x) * 0.22;
        pk.gem.rotation.y = t * 1.8;
        pk.group.visible = pk.kind !== 'story' || pk.chapter === state.task;
      }
      if (state.quests.quest_summer_mill.stage === 'done') valley.millBlades.rotation.z += dt * 0.9;
      if (window.__amb && AC && !state.muted) { // biome ambience crossfade
        const bx = hero.position.x, bz = hero.position.z;
        const nearRiver = Math.max(0, 1 - Math.abs(bx - valley.riverX(bz)) / 26);
        const nearLake = Math.max(0, 1 - Math.hypot(bx - valley.lake.x, bz - valley.lake.z) / 34);
        window.__amb.water.g.gain.value += (Math.max(nearRiver, nearLake) * 0.05 - window.__amb.water.g.gain.value) * dt * 2;
        window.__amb.leaves.g.gain.value += ((bx > 0 && bz < 0 ? 0.03 : bx < 0 && bz > 0 ? 0.018 : 0.006) - window.__amb.leaves.g.gain.value) * dt * 2;
        window.__amb.wind.g.gain.value += ((bz < -18 && bx < 0 ? 0.05 : 0.026) - window.__amb.wind.g.gain.value) * dt * 2;
      }
      // prompt + distance
      const prompt = $('prompt');
      let shown = '';
      if (!state.won && !state.exchanging && state.started) {
        const tp = currentTarget(), d = tp ? dist2(hero.position, tp) : 0;
        $('taskDist').textContent = '➤ Follow the light route · ' + Math.round(d) + ' m';
        if (state.seasonsDone && d < 8) shown = '<b>F</b> Meet the old tree';
        else if (state.phase === 'tower' && d < 11) shown = '<b>F</b> Return ' + NAME[TASKS[state.task].season] + ' to ' + CHAPTERS[state.task].towerName;
        else if (state.phase === 'item' && d < 4.2) shown = '<b>F</b> Take the ' + CHAPTERS[state.task].item;
      }
      if (!shown) for (const pk of pickups)
        if (!pk.taken && pk.kind !== 'story' && dist2(hero.position, pk) < 4.2) shown = '<b>F</b> Take ' + pk.name;
      if (!shown) for (const n of valley.npcs) if (dist2(hero.position, n) < 6.5)
        shown = '<b>F</b> Talk to ' + (n.name || 'villager');
      if (!shown && !state.riding && dist2(hero.position, stag.position) < 8) shown = '<b>E</b> Ride Rowan';
      if (!shown && state.riding) shown = '<b>E</b> Leave Rowan';
      if (shown) { prompt.innerHTML = shown; prompt.style.display = 'block'; }
      else prompt.style.display = 'none';
    }
    // third-person camera, close and low; slight ground clamp avoids clipping
    const focus = state.riding ? stag.position : hero.position;
    let dist = camDist || state.zoom * (state.riding ? 1.15 : 1);
    for (let tries = 0; tries < 6; tries++) { // pull in instead of clipping towers/trees
      const cx = focus.x + Math.sin(yaw) * Math.cos(pitch) * dist;
      const cz = focus.z + Math.cos(yaw) * Math.cos(pitch) * dist;
      const hit = valley.colliders.some(c => Math.hypot(cx - c.x, cz - c.z) < c.r + 0.7);
      if (!hit || dist <= 6) break;
      dist *= 0.78;
    }
    camera.position.set(
      focus.x + Math.sin(yaw) * Math.cos(pitch) * dist,
      Math.max(2.2, focus.y + 3 + Math.sin(pitch) * dist),
      focus.z + Math.cos(yaw) * Math.cos(pitch) * dist);
    camera.lookAt(focus.x - Math.sin(yaw) * (camDist ? 11 : 6), focus.y + 3.1, focus.z - Math.cos(yaw) * (camDist ? 11 : 6));
    drawMinimap(); drawCompass();
    renderer.render(scene, camera);
  }
  tick();

  // ---- self-test hook (?test=1): full playthrough probes
  window.__wsw = { state, unlocked, hero, stag, valley, interact, collide, TASKS, pickups, toggleMap, startGame, toggleRide };
  if (params.get('test')) {
    const out = [];
    const probe = (x, z) => { const p = { x, z }; collide(p, 0.9); return p; };
    out.push('opening-visible:' + (getComputedStyle($('opening')).display !== 'none'));
    startGame();
    out.push('opening-dismissed:' + (getComputedStyle($('opening')).display === 'none'));
    out.push('logo-persistent:' + !!document.getElementById('title'));
    out.push('river-blocked-before:' + (Math.abs(probe(valley.riverX(-42), -42).x - valley.riverX(-42)) > 3));
    out.push('lake-blocked-before:' + (Math.hypot(probe(-19, -30).x + 19, probe(-19, -30).z + 30) > 5));
    out.push('bridge-open:' + (Math.abs(probe(valley.riverX(-6), -6).x - valley.riverX(-6)) < 0.01));
    out.push('hero-scale:' + hero.scale.x.toFixed(2));
    // NPC dialog actually appears (Esa bug)
    state.dialogQueue = [];
    hero.position.set(-21.5, 0, 2); interact();
    out.push('npc-dialog:' + (getComputedStyle($('dialog')).display !== 'none' && $('dialog').textContent.includes('MARA')));
    state.dialogQueue = []; $('dialog').style.display = 'none';
    // full map toggle + zoom
    toggleMap(true);
    out.push('map-open:' + (state.mapOpen && getComputedStyle($('fullmap')).display !== 'none'));
    toggleMap(false);
    out.push('map-closed:' + !state.mapOpen);
    const z0 = state.zoom;
    dispatchEvent(new WheelEvent('wheel', { deltaY: 120 }));
    out.push('zoom-out:' + (state.zoom > z0));
    dispatchEvent(new WheelEvent('wheel', { deltaY: -120 }));
    out.push('zoom-in:' + (state.zoom === z0));
    // ride: seated pose
    hero.position.set(stag.position.x + 2, 0, stag.position.z);
    toggleRide();
    out.push('riding:' + state.riding);
    // memory pickup
    const mem = pickups.find(pk => pk.kind === 'memory');
    hero.position.set(mem.x, 0, mem.z); state.dialogQueue = []; interact();
    out.push('memory:' + state.memories.size);
    state.dialogQueue = []; $('dialog').style.display = 'none';
    // one side quest end-to-end (Mira)
    const mira = valley.npcs.find(n => n.id === 'quest_spring_bells');
    hero.position.set(mira.x, 0, mira.z + 3); interact();
    out.push('quest-started:' + (state.quests.quest_spring_bells.stage === 'active'));
    state.dialogQueue = []; $('dialog').style.display = 'none';
    for (const pk of pickups.filter(pk => pk.kind === 'quest' && pk.quest === 'quest_spring_bells')) {
      hero.position.set(pk.x, 0, pk.z); interact();
    }
    out.push('quest-items:' + state.quests.quest_spring_bells.have);
    hero.position.set(mira.x, 0, mira.z + 3); interact();
    out.push('quest-done:' + (state.quests.quest_spring_bells.stage === 'done'));
    state.dialogQueue = []; $('dialog').style.display = 'none';
    let step = 0;
    const iv = setInterval(() => {
      if (state.exchanging) { state.exchanging.t += 1.2; updateExchange(0.01); return; }
      if (step < 4) {
        const ch = CHAPTERS[step];
        hero.position.set(ch.itemPos[0], 0, ch.itemPos[1]);
        state.dialogQueue = []; interact();
        out.push('story-item-' + step + ':' + (state.phase === 'tower'));
        state.dialogQueue = []; $('dialog').style.display = 'none';
        const season = TASKS[step].season, tw = valley.towers[season].userData;
        hero.position.set(tw.x, 0, tw.z + 8);
        out.push('carried-' + step + ':' + state.carried);
        interact();
        out.push('exchange-started-' + step + ':' + !!state.exchanging);
        step++;
      } else {
        clearInterval(iv);
        out.push('seasons-done:' + state.seasonsDone);
        out.push('routes:' + ['leafBridge', 'icePath', 'plantBridge', 'ford'].map(r => unlocked[r]).join(','));
        out.push('river-crossing-after:' + (Math.abs(probe(valley.riverX(-42), -42).x - valley.riverX(-42)) < 0.01));
        out.push('lake-walkable-after:' + (Math.hypot(probe(-19, -30).x + 19, probe(-19, -30).z + 30) < 0.01));
        out.push('house-collision:' + (Math.hypot(probe(-26, 6).x + 26, probe(-26, 6).z - 6) > 2));
        state.dialogQueue = []; $('dialog').style.display = 'none';
        hero.position.set(-16, 0, 3); interact();
        out.push('ending:' + (state.won && getComputedStyle($('ending')).display !== 'none'));
        out.push('heart-bloom:' + valley.heartBloom.visible);
        const div = document.createElement('div');
        div.id = 'testout'; div.textContent = 'TESTOUT ' + out.join(' | ');
        document.body.appendChild(div);
        document.title = 'TESTDONE';
      }
    }, 450);
  }
})();
