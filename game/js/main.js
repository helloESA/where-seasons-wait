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
  const hero = buildHeroine(); hero.position.set(-8, 0, 12); hero.scale.setScalar(1.02); scene.add(hero);
  const stag = buildStag(); stag.position.set(-1, 0, 8); stag.rotation.y = 2.4; stag.scale.setScalar(1.05); scene.add(stag);
  const hp = hero.userData.parts, sp = stag.userData.parts;

  const NAME = { spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter' };
  const TASKS = [
    { season: 'autumn', title: 'Return Autumn to the Orchard', body: 'Snow lies on the orchard — its tower holds Winter. Carry Autumn home; the leaf bridge will open.', route: 'leafBridge', routeName: 'Leaf bridge opened — north river crossing' },
    { season: 'winter', title: 'Return Winter to the Snowfields', body: 'Blossom drifts on the snow — its tower holds Spring. Carry Winter home; the lake will freeze into a road.', route: 'icePath', routeName: 'Lake frozen — walk the ice road' },
    { season: 'spring', title: 'Return Spring to the Meadow', body: 'Summer scorched the meadow gold. Carry Spring home; the vine bridge will grow.', route: 'plantBridge', routeName: 'Vine bridge grown — south river crossing' },
    { season: 'summer', title: 'Return Summer to the Wheatfields', body: 'Autumn leaves bury the wheat. Carry Summer home; the sun-stones will rise.', route: 'ford', routeName: 'Sun-stones risen — river ford open' },
  ];
  const CHAPTERS = [
    { item: 'Old Orchard Bell', itemPos: [38, -50], towerName: 'Goldroot',
      towerLine: 'Winter has taken the orchard. But these trees still remember their autumn leaves.',
      doneLine: 'The leaves are falling again… I thought I had forgotten this sound. Perhaps the valley has not forgotten me.',
      fragment: 'The first bell rang. Somewhere beneath the ice, another one answered.' },
    { item: 'Frostbell Chime', itemPos: [-38, -52], towerName: 'Frostbell',
      towerLine: 'Winter is wandering without rest. Find the frozen bell. The ice must remember its own song.',
      doneLine: 'I remember now. I was afraid to return with an empty promise. But silence was never what this valley needed.',
      fragment: 'A promise cannot heal a home if no one returns to keep it.' },
    { item: 'First Bloom Seed', itemPos: [-78, 24], towerName: 'Bloomwatch',
      towerLine: 'The flowers are waiting, but the roots have lost their way. Bring Spring home, and give the valley a new beginning.',
      doneLine: 'New flowers… after all these years. Perhaps returning home means choosing what I can become.',
      fragment: 'The valley was not asking for its past. It was asking for a future.' },
    { item: 'Sunseed', itemPos: [50, 44], towerName: 'Sunspire',
      towerLine: 'One season remains far from home. The valley has waited long enough. Bring Summer back.',
      doneLine: 'Four seasons. Four homes. A home is not something we keep frozen. It is something we care for, as it changes.',
      fragment: 'Return to Hearthvale. The old tree is waiting.' },
  ];
  const QUESTS = {
    quest_spring_bells: { npc: 'Mira', item: 'Blossom Bell', need: 3, spots: [[-44, 34], [-62, 56], [-84, 42]],
      open: 'Spring came home, but the bees forgot the way. Please bring me three blossom bells.',
      done: 'Listen. The hum is back. Home sounds like this.', reward: 'Bee trails mark the nearest memory on your map.' },
    quest_summer_mill: { npc: 'Tomas', item: 'Golden Sheaf', need: 4, spots: [[58, 24], [96, 28], [48, 52], [84, 52]],
      open: 'Summer is back, yet my mill still sleeps. I need four golden sheaves to wake the wheel.',
      done: 'There it turns. Bread, shade, and a road home.', reward: 'The windmill turns again over the wheatfields.' },
    quest_autumn_table: { npc: 'Fenna', item: 'Ripe Apple', need: 5, spots: [[42, -42], [62, -78], [34, -66], [92, -56], [72, -40]],
      open: 'Autumn returned, but the orchard drops its fruit for no one. Gather five ripe apples for the village table.',
      done: 'Sweet and sharp. Just like coming home.', reward: 'The orchard ladder viewpoint is open.' },
    quest_winter_lights: { npc: 'Sanna', item: 'Frost Lantern', need: 3, spots: [[-66, -44], [-50, -56], [-58, -38]],
      open: 'The lake froze, but our path lights went dark. Please bring back three frost lanterns.',
      done: 'Now the ice shows the way home, even at dusk.', reward: 'Frost lanterns now mark the safe ice road.' },
  };
  const MEMORIES = [
    ['Old Ribbon', -12, 16, 'Someone once tied this here, hoping to find their way back.'],
    ['Pressed Meadow Flower', -48, 30, 'Someone kept spring in a book, waiting to return.'],
    ['Sun-Bleached Kite', 92, 40, 'It flew far, but the string always pointed home.'],
    ['Miller’s Wooden Spoon', 82, 10, 'Every home has a spoon that knows the soup.'],
    ['Amber Leaf Charm', 58, -50, 'A leaf that refused to fall until autumn came home.'],
    ['Cider Cup', 36, -40, 'Still warm, as if someone just set it down.'],
    ['Frozen Flower', -44, -44, 'Some memories remain, even beneath the coldest ice.'],
    ['Frost Glass Marble', -58, -48, 'Winter kept this small blue world safe under the ice.'],
    ['Blue Feather', -86, 48, 'The wind remembers every road we have taken.'],
    ['Keeper’s Pendant', -16, 6, 'You were never meant to carry the valley alone.'],
  ];
  const state = {
    task: 0, carried: 'autumn', restored: {}, riding: false, paused: false, muted: false,
    exchanging: null, won: false, vy: 0, grounded: true, moved: false, dialogStep: {},
    started: false, phase: 'item', seasonsDone: false, memories: new Set(),
    quests: {}, dialogQueue: [], mapOpen: false, zoom: 17, endingSeen: false,
    boating: false, menuOpen: false, menuTab: 'quests', photo: false,
    settings: { music: 0.8, sfx: 0.8, sens: 1, quality: 'high' },
  };
  for (const q in QUESTS) state.quests[q] = { stage: 'new', have: 0 };
  const unlocked = { leafBridge: false, icePath: false, plantBridge: false, ford: false };

  // ---- audio: regional instrument music, synthesized locally (no noise hiss)
  let AC = null, master = null, musicBus = null, sfxBus = null, musicTimer = null, beat = 0;
  const SCALE = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.25, 739.99];
  const MELODY = [5, 2, 3, 4, 3, 2, 1, 2, 0, 2, 3, 5, 4, 3, 2, 1, 5, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1, 2, 0, 1, 2, 0];
  function regionOf(x, z) {
    const isl = valley.islandAt(x, z, 6);
    return isl ? isl.id : 'sea';
  }
  function audio() {
    if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      master = AC.createGain(); master.gain.value = state.muted ? 0 : 0.55; master.connect(AC.destination);
      musicBus = AC.createGain(); musicBus.gain.value = state.settings.music; musicBus.connect(master);
      sfxBus = AC.createGain(); sfxBus.gain.value = state.settings.sfx; sfxBus.connect(master);
      musicTimer = setInterval(musicStep, 500);
    } catch (e) { /* silent */ }
  }
  function tone(freq, dur, vol, type, bus, delay) {
    if (!AC || state.muted) return;
    const t0 = AC.currentTime + (delay || 0);
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(bus || sfxBus); o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function kalimba(freq, vol) { // plucked tine: fundamental + bright partials, fast decay
    tone(freq, 1.6, vol, 'sine', musicBus);
    tone(freq * 2.01, 0.7, vol * 0.35, 'sine', musicBus);
    tone(freq * 3.98, 0.3, vol * 0.12, 'sine', musicBus);
  }
  function flute(freq, vol) {
    if (!AC || state.muted) return;
    const t0 = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(), lfo = AC.createOscillator(), lg = AC.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    lfo.frequency.value = 5; lg.gain.value = freq * 0.004; lfo.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.35);
    g.gain.setValueAtTime(vol, t0 + 1.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.4);
    o.connect(g); g.connect(musicBus); o.start(t0); lfo.start(t0); o.stop(t0 + 2.5); lfo.stop(t0 + 2.5);
  }
  function strings(freqs, vol) { freqs.forEach(f => { tone(f, 4.4, vol, 'triangle', musicBus); tone(f * 2, 4.4, vol * 0.25, 'sine', musicBus); }); }
  function wood(freq, vol) { tone(freq, 0.18, vol, 'sine', musicBus); }
  function musicStep() {
    if (!AC || state.muted || !state.started || state.paused) return;
    const region = regionOf(hero.position.x, hero.position.z);
    const note = SCALE[MELODY[beat % MELODY.length]];
    if (region === 'spring' || region === 'hearth') {          // bright kalimba + answering flute
      kalimba(note, 0.16);
      if (beat % 8 === 4) flute(note * 2, 0.045);
      if (beat % 8 === 0) strings([146.83, 220, 293.66], 0.035);
    } else if (region === 'summer') {                            // warm strings + wooden pulse
      if (beat % 2 === 0) kalimba(note / 2, 0.1);
      if (beat % 4 === 0) wood(beat % 8 === 0 ? 760 : 620, 0.07);
      if (beat % 8 === 0) strings([110, 220, 277.18], 0.05);
      if (beat % 16 === 8) flute(880, 0.035);
    } else if (region === 'autumn') {                            // sparse, wistful kalimba
      if (beat % 2 === 0) kalimba(note, 0.13);
      if (beat % 8 === 0) strings([123.47, 185, 246.94], 0.04);
      if (beat % 16 === 12) bell(1174.7, 0, 0.035);
    } else if (region === 'winter') {                            // near-silence, lone bells
      if (beat % 8 === 0) bell([1318.5, 1174.7, 1568, 1046.5][(beat / 8) % 4 | 0], 0, 0.05);
      if (beat % 16 === 0) strings([98, 196, 246.94], 0.025);
    } else {                                                     // open sea: soft kalimba, slow
      if (beat % 2 === 0) kalimba(note, 0.09);
      if (beat % 8 === 0) strings([146.83, 220], 0.03);
    }
    beat++;
  }
  function thud(vol, freq) {
    if (!AC || state.muted) return;
    const o = AC.createOscillator(), g = AC.createGain(), t0 = AC.currentTime;
    o.type = 'sine'; o.frequency.setValueAtTime(freq || 90, t0);
    o.frequency.exponentialRampToValueAtTime(45, t0 + 0.12);
    g.gain.setValueAtTime(vol || 0.05, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
    o.connect(g); g.connect(sfxBus); o.start(t0); o.stop(t0 + 0.16);
  }
  function bell(freq, delay, vol) {
    if (!AC || state.muted) return;
    const t0 = AC.currentTime + (delay || 0);
    [1, 2.76].forEach((m, i) => {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = 'sine'; o.frequency.value = freq * m;
      g.gain.setValueAtTime((vol || 0.12) / (i + 1), t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.4);
      o.connect(g); g.connect(sfxBus); o.start(t0); o.stop(t0 + 2.5);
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

  // ---- per-isle weather: snow / leaves / petals / golden dust
  const weatherGeo = new THREE.BufferGeometry();
  const weatherPos = new Float32Array(420 * 3);
  for (let i = 0; i < 420; i++) {
    weatherPos[i * 3] = (Math.random() - 0.5) * 90;
    weatherPos[i * 3 + 1] = Math.random() * 26;
    weatherPos[i * 3 + 2] = (Math.random() - 0.5) * 90;
  }
  weatherGeo.setAttribute('position', new THREE.BufferAttribute(weatherPos, 3));
  const weather = new THREE.Points(weatherGeo,
    new THREE.PointsMaterial({ color: 0xffffff, size: 0.5, transparent: true, opacity: 0.85 }));
  scene.add(weather);
  const WEATHER = { winter: [0xffffff, 0.34, 3.2], autumn: [0xe06a2c, 0.36, 2.2], spring: [0xf2a7c3, 0.32, 1.6], summer: [0xf2cf6e, 0.28, 1.1], hearth: [0xfff0d0, 0.24, 0.8], sea: [0xd8f2ff, 0.26, 1.4] };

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
    showDialog('Eira', [ch.doneLine, ch.fragment]); saveGame();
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

  // ---- collision: island land, open water, opened bridge routes, objects
  function onBridge(x, z) {
    if (unlocked.leafBridge && Math.abs(z + 60) < 3.2 && x > -20 && x < 16) return true;
    if (unlocked.plantBridge && Math.abs(z - 36) < 3.2 && x > -18 && x < 18) return true;
    if (unlocked.ford) { // sun-stone ford, diagonal channel crossing
      const ax = 5, az = 18, bx = 27, bz = 10;
      const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / 548));
      if (Math.hypot(x - (ax + (bx - ax) * t), z - (az + (bz - az) * t)) < 3.4) return true;
    }
    for (const d of valley.docks) { // piers are walkable
      const t = Math.max(0, Math.min(1, ((x - d.x) * (d.boatX - d.x) + (z - d.z) * (d.boatZ - d.z)) /
        ((d.boatX - d.x) ** 2 + (d.boatZ - d.z) ** 2)));
      if (Math.hypot(x - (d.x + (d.boatX - d.x) * t), z - (d.z + (d.boatZ - d.z) * t)) < 2.4) return true;
    }
    return false;
  }
  function collide(p, radius) {
    for (const c of valley.colliders) {
      const dx = p.x - c.x, dz = p.z - c.z, rr = c.r + radius, d2 = dx * dx + dz * dz;
      if (d2 < rr * rr) { if (d2 <= 0.0001) { p.x = c.x + rr; continue; }
        const d = Math.sqrt(d2); p.x = c.x + dx / d * rr; p.z = c.z + dz / d * rr;
      }
    }
    if (!unlocked.icePath) {
      const L = valley.lake, nx = (p.x - L.x) / (L.rx + radius), nz = (p.z - L.z) / (L.rz + radius);
      const q = nx * nx + nz * nz;
      if (q < 1) {
        const sc = q > 0.0001 ? 1 / Math.sqrt(q) : 0;
        if (!sc) { p.x = L.x + L.rx + radius; } else {
        p.x = L.x + (p.x - L.x) * sc; p.z = L.z + (p.z - L.z) * sc; }
      }
    }
    // Open water blocks walking/riding: stay on an island or an opened route.
    if (!valley.islandAt(p.x, p.z, -radius * 0.4) && !onBridge(p.x, p.z)) {
      let best = null, bd = 1e18;
      for (const isl of valley.islands) {
        const dx = (p.x - isl.x) / isl.rx, dz = (p.z - isl.z) / isl.rz, q = dx * dx + dz * dz;
        if (q < bd) { bd = q; best = isl; }
      }
      const sc = 0.985 / Math.sqrt(bd);
      p.x = best.x + (p.x - best.x) * sc;
      p.z = best.z + (p.z - best.z) * sc;
    }
    p.x = Math.max(-150, Math.min(150, p.x));
    p.z = Math.max(-125, Math.min(95, p.z));
  }
  function collideBoat(p) { // the boat floats: land pushes it back to open water
    const isl = valley.islandAt(p.x, p.z, 1.5);
    if (isl) {
      const dx = (p.x - isl.x) / (isl.rx + 1.5), dz = (p.z - isl.z) / (isl.rz + 1.5);
      const q = Math.sqrt(dx * dx + dz * dz) || 0.001, sc = 1.01 / q;
      p.x = isl.x + (p.x - isl.x) * sc;
      p.z = isl.z + (p.z - isl.z) * sc;
    }
    p.x = Math.max(-150, Math.min(150, p.x));
    p.z = Math.max(-125, Math.min(95, p.z));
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
    const continued = !params.get('test') && !params.get('shot') && loadGame();
    $('opening').style.display = 'none';
    if (continued) showDialog('Eira', ['The bells remember where we left off. Let us continue.']);
    else showDialog('Eira', ['I know these isles… yet they feel like a dream I can barely remember.',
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
    if (e.code === 'Tab' || k === 'tab') { e.preventDefault(); toggleMap(); return; }
    if (e.code === 'KeyM' || k === 'm') { toggleMap(); return; }
    if (e.code === 'KeyQ' || k === 'q') { toggleMenu(); return; }
    if (k === 'h') { state.photo = !state.photo; document.body.classList.toggle('photo', state.photo); return; }
    if (k === 'c') { callRowan(); return; }
    if (k === 'escape' && state.menuOpen) { toggleMenu(false); return; }
    if (k === 'escape' && state.mapOpen) { toggleMap(false); return; }
    if (k === 'escape' || k === 'p') {
      state.paused = !state.paused;
      $('pause').style.display = state.paused ? 'flex' : 'none';
    }
    if (k === 'n') { state.muted = !state.muted; if (master) master.gain.value = state.muted ? 0 : 0.55; }
    if (k === '+' || k === '=') state.zoom = Math.max(8, state.zoom - 2.2);
    if (k === '-' || k === '_') state.zoom = Math.min(34, state.zoom + 2.2);
    if (state.paused || state.mapOpen || state.menuOpen) return;
    if (k === ' ') { e.preventDefault(); if (state.grounded && !state.riding && !state.boating) { state.vy = 8.5; state.grounded = false; } }
    if (k === 'e') {
      if (!state.boating && !state.riding && nearestDock(15) && dist2(hero.position, valley.boat.position) < 15) boardBoat();
      else toggleRide();
    }
    if (k === 'f') interact();
  });
  addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);
  let drag = null;
  addEventListener('pointerdown', e => { if (state.started) drag = [e.clientX, e.clientY]; audio(); });
  addEventListener('pointerup', () => drag = null);
  addEventListener('pointermove', e => {
    if (!drag) return;
    yaw -= (e.clientX - drag[0]) * 0.005 * state.settings.sens;
    pitch = Math.max(0.06, Math.min(0.95, pitch + (e.clientY - drag[1]) * 0.004 * state.settings.sens));
    drag = [e.clientX, e.clientY];
  });
  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  function dist2(a, b) { const dx = a.x - b.x, dz = a.z - b.z; return Math.hypot(dx, dz); }
  function toggleRide() {
    if (state.boating) { leaveBoat(); return; }
    if (state.riding) {
      state.riding = false; hp.seated.visible = false;
      hp.legs.forEach(l => l.visible = true);
      hero.position.set(stag.position.x + 3.2, 0, stag.position.z + 1);
      collide(hero.position, 0.9);
    } else if (dist2(hero.position, stag.position) < 8) {
      state.riding = true; hp.seated.visible = true;
      hp.legs.forEach(l => l.visible = false);
      bell(784, 0, 0.07);
      if (!state.moved) $('toast').style.opacity = '0';
    }
  }
  function callRowan() { // whistle: Rowan comes to the nearest shore and waits
    if (state.riding || state.boating) return;
    bell(1568, 0, 0.06); bell(1318, 0.18, 0.05);
    stag.position.set(hero.position.x + 4.5, 0, hero.position.z + 2);
    collide(stag.position, 1.6);
    banner('ROWAN', 'The stag answers the bells', 1800);
  }
  function nearestDock(maxD) {
    let best = null, bd = maxD || 16;
    for (const d of valley.docks) {
      const dd = Math.hypot(hero.position.x - d.boatX, hero.position.z - d.boatZ);
      if (dd < bd) { bd = dd; best = d; }
    }
    return best;
  }
  function boardBoat() {
    state.boating = true; state.riding = false;
    hp.seated.visible = false; hp.legs.forEach(l => l.visible = true);
    bell(659, 0, 0.07);
    banner('THE LITTLE BOAT', 'WASD sail · E step ashore at a dock · Rowan crosses alone', 3200);
  }
  function leaveBoat() {
    const dock = nearestDock(20);
    if (!dock) { banner('OPEN WATER', 'Sail to a dock to step ashore', 2200); return; }
    state.boating = false;
    hero.position.set(dock.x, 0, dock.z);
    // Rowan crossed by himself and is waiting on this shore.
    stag.position.set(dock.x - 4, 0, dock.z + 3);
    collide(stag.position, 1.6);
    bell(784, 0, 0.07);
    banner('ASHORE', 'Rowan is waiting for you', 2200);
    saveGame();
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
    // Fast-travel bell: an opened isle's bell carries you back to Hearthvale.
    for (const b of valley.bells) {
      if (dist2(hero.position, b) < 5 && b.island !== 'hearth' && state.restored[b.island]) {
        hero.position.set(2, 0, -10); stag.position.set(-2, 0, -6);
        valley.boat.position.set(15, -0.9, -16);
        [784, 1046, 1318].forEach((f, i) => bell(f, i * 0.2, 0.1));
        banner('HEARTHVALE', 'The bell road brings you home', 2600);
        saveGame(); return;
      }
    }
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
          qs.stage = 'done'; showDialog(n.name, [q.done, q.reward]); questReward(n.id); saveGame();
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

  // ---- journal menu, save / load (localStorage, offline)
  const SAVE_KEY = 'where-seasons-wait-save-v2';
  function saveGame() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        task: state.task, phase: state.phase, carried: state.carried, restored: state.restored,
        seasonsDone: state.seasonsDone, won: state.won, memories: [...state.memories],
        quests: state.quests, unlocked, settings: state.settings,
        hero: [hero.position.x, hero.position.z],
        taken: pickups.map(pk => pk.taken ? 1 : 0),
      }));
    } catch (e) { /* private mode */ }
  }
  function loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY); if (!raw) return false;
      const d = JSON.parse(raw);
      state.task = d.task; state.phase = d.phase; state.carried = d.carried;
      state.restored = d.restored || {}; state.seasonsDone = !!d.seasonsDone; state.won = !!d.won;
      state.memories = new Set(d.memories || []);
      for (const q in QUESTS) if (d.quests && d.quests[q]) state.quests[q] = d.quests[q];
      Object.assign(unlocked, d.unlocked || {});
      if (d.settings) Object.assign(state.settings, d.settings);
      for (const sn in state.restored) if (state.restored[sn]) {
        valley.overlays[sn].visible = false;
        const tw = valley.towers[sn]; tw.userData.held = sn;
        tw.userData.orbMat.color.setHex(valley.SEASON[sn].glow);
        tw.userData.orbMat.emissive.setHex(valley.SEASON[sn].glow);
        tw.userData.beamMat.color.setHex(valley.SEASON[sn].glow);
      }
      if (state.restored.spring) valley.flowers.visible = true;
      for (const r in unlocked) if (unlocked[r]) valley[r].visible = true;
      if (state.quests.quest_autumn_table.stage === 'done') valley.ladder.visible = true;
      if (state.quests.quest_winter_lights.stage === 'done') valley.lakeLanterns.visible = true;
      (d.taken || []).forEach((t, i) => { if (t && pickups[i]) { pickups[i].taken = true; pickups[i].group.visible = false; } });
      if (d.hero) hero.position.set(d.hero[0], 0, d.hero[1]);
      stag.position.set(hero.position.x + 5, 0, hero.position.z + 3);
      collide(stag.position, 1.6);
      $('memCount').textContent = state.memories.size + '/10';
      refreshGems(); setCarried(state.carried); setTaskCard();
      return true;
    } catch (e) { return false; }
  }
  const MENU_TABS = [['map', 'MAP'], ['quests', 'QUESTS'], ['memories', 'MEMORIES'], ['lore', 'LORE'], ['controls', 'CONTROLS'], ['settings', 'SETTINGS'], ['save', 'SAVE']];
  function questUnlocked(qid) {
    const season = { quest_spring_bells: 'spring', quest_summer_mill: 'summer', quest_autumn_table: 'autumn', quest_winter_lights: 'winter' }[qid];
    return !!state.restored[season] || state.quests[qid].stage !== 'new';
  }
  function menuBodyHTML() {
    const tab = state.menuTab;
    if (tab === 'map') return '<h3>THE SEASON ISLES</h3>' + valley.islands.map(isl => {
      const open = isl.id === 'hearth' || state.restored[isl.id];
      return '<div class="row' + (open ? '' : ' locked') + '"><span>' + (open ? isl.name : '?? — a lost isle') +
        '</span><span>' + (open ? 'charted in colour' : 'grey on the map') + '</span></div>';
    }).join('') + '<p style="margin-top:8px">Press <b>M</b> for the full chart with your position. Sail the boat between docks; opened seasons grow bridge routes.</p>';
    if (tab === 'quests') {
      let h = '<h3>MAIN STORY — THE FOUR RETURNS</h3>';
      TASKS.forEach((t, i) => {
        if (i < state.task || state.seasonsDone) h += '<div class="row"><span>' + CHAPTERS[i].towerName + ' · ' + t.title + '</span><span class="done">done ✓</span></div>';
        else if (i === state.task) h += '<div class="row"><span>' + (state.phase === 'item' ? 'Find the ' + CHAPTERS[i].item : t.title) + '</span><span>current ★</span></div>';
        else h += '<div class="row locked"><span>??</span><span>not yet revealed</span></div>';
      });
      h += '<h3>VOICES OF THE ISLES</h3>';
      for (const qid in QUESTS) {
        const q = QUESTS[qid], qs = state.quests[qid];
        if (!questUnlocked(qid)) h += '<div class="row locked"><span>??</span><span>someone is waiting…</span></div>';
        else h += '<div class="row"><span>' + q.npc + ' — gather ' + q.need + ' ' + q.item + 's</span><span class="' +
          (qs.stage === 'done' ? 'done' : '') + '">' + (qs.stage === 'done' ? 'done ✓' : qs.have + '/' + q.need) + '</span></div>';
      }
      return h;
    }
    if (tab === 'memories') return '<h3>MEMORIES OF THE VALLEY · ' + state.memories.size + '/10</h3>' +
      MEMORIES.map(([name, x, z, line], i) => state.memories.has(i)
        ? '<div class="row"><span>✦ ' + name + '</span><span style="text-align:right;max-width:55%">' + line + '</span></div>'
        : '<div class="row locked"><span>??</span><span>not yet remembered</span></div>').join('');
    if (tab === 'lore') {
      let h = '<h3>THE VALLEY THAT FORGOT</h3><p>Long ago four guardians kept a promise: every season must arrive, flourish, and make room for the next. Eira, the last Keeper, tried to hold all four seasons still to save a dying tree — and the Seedglass fractured. The seasons fled to the wrong isles.</p>';
      const lore = [
        ['autumn', 'AUTUMN ISLE', 'Goldroot’s orchard froze under winter. Fenna still sets the village table for a harvest that never came.'],
        ['winter', 'WINTER ISLE', 'Blossom drifts on Frostbell’s snow. Sanna keeps the lake lanterns, waiting for true ice.'],
        ['spring', 'SPRING ISLE', 'Summer scorched Bloomwatch gold. Mira’s bees hum in the wrong key.'],
        ['summer', 'SUMMER ISLE', 'Autumn leaves bury Sunspire’s wheat. Tomas’s mill sleeps until the sheaves return.'],
      ];
      for (const [sn, name, text] of lore)
        h += state.restored[sn] || TASKS[state.task] && TASKS[state.task].season === sn
          ? '<h3>' + name + '</h3><p>' + text + '</p>'
          : '<h3>??</h3><p class="locked">This page is still grey.</p>';
      if (state.won) h += '<h3>A VALLEY THAT BREATHES AGAIN</h3><p>A home is not something we keep frozen. It is something we care for, as it changes.</p>';
      return h;
    }
    if (tab === 'controls') return '<h3>CONTROLS</h3>' +
      [['WASD', 'move / sail'], ['Shift', 'run'], ['Space', 'jump'], ['E', 'ride Rowan · board / leave the boat at a dock'],
       ['F', 'talk · take · return a season · ring a travel bell'], ['C', 'call Rowan'], ['Mouse drag', 'camera'],
       ['Wheel / + −', 'zoom'], ['M / Tab', 'isle map'], ['Q', 'journal menu'], ['H', 'photo mode (hide HUD)'],
       ['N', 'mute'], ['Esc / P', 'pause']].map(([k, v]) => '<div class="row"><span><b>' + k + '</b></span><span>' + v + '</span></div>').join('');
    if (tab === 'settings') return '<h3>SETTINGS</h3>' +
      '<label>Music volume <input type="range" id="setMusic" min="0" max="100" value="' + Math.round(state.settings.music * 100) + '"></label>' +
      '<label>Sound volume <input type="range" id="setSfx" min="0" max="100" value="' + Math.round(state.settings.sfx * 100) + '"></label>' +
      '<label>Camera sensitivity <input type="range" id="setSens" min="40" max="200" value="' + Math.round(state.settings.sens * 100) + '"></label>' +
      '<label>Graphics quality <select id="setQuality"><option value="high"' + (state.settings.quality === 'high' ? ' selected' : '') + '>High — shadows</option>' +
      '<option value="low"' + (state.settings.quality === 'low' ? ' selected' : '') + '>Low — faster</option></select></label>' +
      '<p>Music changes by isle: spring kalimba and flute, summer strings and wood, autumn sparse kalimba, winter lone bells.</p>';
    return '<h3>SAVE</h3><p>Progress saves automatically after every season, quest, and landing.</p>' +
      '<span class="btn" id="btnSave">Save now</span><span class="btn" id="btnLoad">Continue saved</span><span class="btn" id="btnNew">New journey</span>' +
      '<p id="saveMsg" style="margin-top:8px"></p>';
  }
  function renderMenu() {
    $('menuTabs').innerHTML = MENU_TABS.map(([id, label]) =>
      '<button data-tab="' + id + '"' + (state.menuTab === id ? ' class="on"' : '') + '>' + label + '</button>').join('');
    $('menuBody').innerHTML = menuBodyHTML();
    $('menuTabs').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { state.menuTab = b.dataset.tab; renderMenu(); }));
    const bind = (id, fn) => { const el = $(id); if (el) el.addEventListener('input', () => fn(el)); };
    bind('setMusic', el => { state.settings.music = el.value / 100; if (musicBus) musicBus.gain.value = state.settings.music; saveGame(); });
    bind('setSfx', el => { state.settings.sfx = el.value / 100; if (sfxBus) sfxBus.gain.value = state.settings.sfx; saveGame(); });
    bind('setSens', el => { state.settings.sens = el.value / 100; saveGame(); });
    const q = $('setQuality');
    if (q) q.addEventListener('change', () => {
      state.settings.quality = q.value;
      renderer.shadowMap.enabled = q.value === 'high';
      renderer.setPixelRatio(q.value === 'high' ? Math.min(devicePixelRatio, 1.75) : 1);
      scene.traverse(o => { if (o.material) o.material.needsUpdate = true; });
      saveGame();
    });
    const bs = $('btnSave'), bl = $('btnLoad'), bn = $('btnNew');
    if (bs) bs.addEventListener('click', () => { saveGame(); $('saveMsg').textContent = 'Saved. The bells remember.'; });
    if (bl) bl.addEventListener('click', () => { $('saveMsg').textContent = loadGame() ? 'Journey continued.' : 'No saved journey yet.'; renderMenu(); });
    if (bn) bn.addEventListener('click', () => { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} location.reload(); });
  }
  function toggleMenu(force, tab) {
    state.menuOpen = force !== undefined ? force : !state.menuOpen;
    if (state.menuOpen) state.menuTab = tab || 'quests';
    $('menu').style.display = state.menuOpen ? 'flex' : 'none';
    if (state.menuOpen) renderMenu();
  }
  $('minimapWrap').addEventListener('click', () => { if (state.started) toggleMap(true); });
  $('task').addEventListener('click', () => { if (state.started) toggleMenu(true, 'quests'); });
  $('memories').addEventListener('click', () => { if (state.started) toggleMenu(true, 'memories'); });

  // ---- minimap + compass
  const mm = $('minimap').getContext('2d');
  const ISLE_COL = { hearth: '#8fbc62', autumn: '#e08a44', winter: '#dfeaf2', spring: '#7ec850', summer: '#e8c95e' };
  function isleOpen(id) { return id === 'hearth' || !!state.restored[id]; }
  function drawIsleShape(c, isl, X, Y, sx, sy) {
    c.beginPath();
    isl.pts.forEach(([x, z], i) => i ? c.lineTo(X(x), Y(z)) : c.moveTo(X(x), Y(z)));
    c.closePath();
    c.fillStyle = isleOpen(isl.id) ? ISLE_COL[isl.id] : '#8d929e';
    c.fill();
    c.strokeStyle = isleOpen(isl.id) ? 'rgba(58,44,76,.55)' : 'rgba(40,44,56,.7)';
    c.lineWidth = 1.6; c.stroke();
    if (!isleOpen(isl.id)) { // fog hatch on lost isles
      c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 5;
      for (let i = -6; i < 12; i++) {
        c.beginPath();
        c.moveTo(X(isl.x - isl.rx) + i * 18 * sx, Y(isl.z + isl.rz));
        c.lineTo(X(isl.x - isl.rx) + i * 18 * sx + 60 * sx, Y(isl.z - isl.rz));
        c.stroke();
      }
      c.restore();
    }
  }
  function drawMinimap() {
    const S = 160, k = S / 330;
    const X = x => S / 2 + x * k, Y = z => S / 2 + (z + 14) * k;
    mm.clearRect(0, 0, S, S);
    mm.fillStyle = '#2e7ab8'; mm.fillRect(0, 0, S, S);
    for (const isl of valley.islands) drawIsleShape(mm, isl, X, Y, k, k);
    const cols = { spring: '#4e9e3e', summer: '#d98a2e', autumn: '#b83a2e', winter: '#7ab8d8' };
    for (const sn in valley.towers) {
      const u = valley.towers[sn].userData;
      mm.fillStyle = isleOpen(sn) ? cols[sn] : '#5a606e'; mm.strokeStyle = '#3a2c4c'; mm.lineWidth = 2;
      mm.beginPath(); mm.arc(X(u.x), Y(u.z), 5, 0, 7); mm.fill(); mm.stroke();
    }
    const tp = currentTarget();
    if (tp && !state.won) { mm.fillStyle = '#fff'; mm.font = 'bold 14px Fredoka'; mm.fillText('★', X(tp.x) - 6, Y(tp.z) - 7); }
    mm.save(); mm.translate(X(hero.position.x), Y(hero.position.z)); mm.rotate(-hero.rotation.y + Math.PI);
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
    const cv = $('fullmapCanvas');
    const rect = cv.getBoundingClientRect();
    cv.width = Math.max(620, Math.round(rect.width));
    cv.height = Math.max(398, Math.round(rect.height));
    const c = cv.getContext('2d'), W = cv.width, H = cv.height;
    const kx = W / 620 * 1.88, ky = H / 398 * 1.48;
    const X = x => W / 2 + x * kx, Y = z => H / 2 + (z + 14) * ky;
    c.clearRect(0, 0, W, H);
    c.fillStyle = '#2e7ab8'; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2;
    for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(W / 2, H / 2, 40 + i * 34, 0, 7); c.stroke(); }
    for (const isl of valley.islands) drawIsleShape(c, isl, X, Y, kx, ky);
    c.textAlign = 'center';
    for (const isl of valley.islands) {
      c.font = 'bold 14px Fredoka';
      c.fillStyle = isleOpen(isl.id) ? '#2c2440' : '#e8ecf2';
      if (isl.id !== 'hearth') c.fillText(isleOpen(isl.id) ? isl.name.toUpperCase() : '??', X(isl.x), Y(isl.z - isl.rz * 0.6));
    }
    // opened bridge routes
    c.lineWidth = 6; c.lineCap = 'round';
    if (unlocked.leafBridge) { c.strokeStyle = '#e06a2c'; c.beginPath(); c.moveTo(X(-18), Y(-60)); c.lineTo(X(14), Y(-60)); c.stroke(); }
    if (unlocked.plantBridge) { c.strokeStyle = '#5a8a3e'; c.beginPath(); c.moveTo(X(-16), Y(36)); c.lineTo(X(16), Y(36)); c.stroke(); }
    if (unlocked.ford) { c.strokeStyle = '#d8bd8a'; c.beginPath(); c.moveTo(X(6), Y(17)); c.lineTo(X(26), Y(11)); c.stroke(); }
    if (unlocked.icePath) { c.fillStyle = 'rgba(216,242,255,.9)'; c.beginPath(); c.ellipse(X(valley.lake.x), Y(valley.lake.z), 28, 16, 0, 0, 7); c.fill(); }
    const towerNames = { spring: 'Bloomwatch', summer: 'Sunspire', autumn: 'Goldroot', winter: 'Frostbell' };
    const cols = { spring: '#4e9e3e', summer: '#d98a2e', autumn: '#b83a2e', winter: '#7ab8d8' };
    for (const sn in valley.towers) {
      const u = valley.towers[sn].userData;
      c.fillStyle = isleOpen(sn) ? cols[sn] : '#5a606e'; c.strokeStyle = '#3a2c4c'; c.lineWidth = 2;
      c.beginPath(); c.arc(X(u.x), Y(u.z), 9, 0, 7); c.fill(); c.stroke();
      c.fillStyle = isleOpen(sn) ? '#2c2440' : '#e8ecf2'; c.font = 'bold 12px Fredoka';
      c.fillText(isleOpen(sn) ? towerNames[sn] + ' ✓' : '??', X(u.x), Y(u.z) - 14);
    }
    for (const d of valley.docks) {
      c.fillStyle = '#fff'; c.font = 'bold 15px Fredoka';
      c.fillText('⚓', X(d.boatX), Y(d.boatZ) + 5);
    }
    c.fillStyle = '#5a4030'; c.font = 'bold 13px Fredoka';
    c.fillText('⌂ Hearthvale', X(-20), Y(-8));
    for (const n of valley.npcs) if (n.id && state.quests[n.id].stage !== 'done' && questUnlocked(n.id)) {
      c.fillStyle = '#fff'; c.strokeStyle = '#b83a2e'; c.lineWidth = 2;
      const x = X(n.x), y = Y(n.z);
      c.beginPath(); c.moveTo(x, y - 8); c.lineTo(x + 7, y); c.lineTo(x, y + 8); c.lineTo(x - 7, y); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#2c2440'; c.font = 'bold 11px Fredoka'; c.fillText(n.name, x, y - 12);
    }
    c.fillStyle = '#f2a7c3'; c.font = 'bold 13px Fredoka';
    for (const pk of pickups) if (pk.kind === 'memory' && !pk.taken) c.fillText('✦', X(pk.x), Y(pk.z) + 4);
    if (state.quests.quest_spring_bells.stage === 'done') {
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
    // current position + facing, always visible
    c.save(); c.translate(X(hero.position.x), Y(hero.position.z)); c.rotate(-hero.rotation.y + Math.PI);
    c.fillStyle = '#b83a2e'; c.strokeStyle = '#fff'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(0, -12); c.lineTo(8, 9); c.lineTo(-8, 9); c.closePath(); c.fill(); c.stroke(); c.restore();
    c.fillStyle = '#fff'; c.font = 'bold 11px Fredoka';
    c.fillText('YOU', X(hero.position.x), Y(hero.position.z) + 24);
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
    if (shot === 'world') { // promotional cover: heroine, stag, boat, lost isles beyond the sea
      hero.position.set(-6, 0, 10); hero.rotation.y = 0.35; hero.scale.setScalar(1.5);
      stag.position.set(4, 0, 2); stag.rotation.y = 2.9; stag.scale.setScalar(1.3);
      valley.boat.position.set(13, -0.9, -14); valley.boat.rotation.y = 0.7;
      yaw = -0.22; pitch = 0.4; camDist = 20;
      const t = document.createElement('div');
      t.innerHTML = '<div style="position:absolute;left:0;right:0;bottom:24px;text-align:center;color:#fff;pointer-events:none;text-shadow:0 3px 16px rgba(20,16,50,.95)">' +
        '<div style="font-family:Fredoka;font-size:40px;letter-spacing:3px;line-height:1">WHERE SEASONS WAIT</div>' +
        '<div style="font-size:14px;color:#ffe9bd;font-weight:700;margin-top:5px">Sail four season isles · carry each season home · ride the great stag · no combat</div></div>';
      document.body.appendChild(t);
    }
    if (shot === 'journey') { // chart half in colour, half still grey
      ['autumn', 'winter'].forEach(sn => { state.restored[sn] = true; valley.overlays[sn].visible = false; });
      valley.leafBridge.visible = true; unlocked.leafBridge = true;
      valley.icePath.visible = true; unlocked.icePath = true;
      state.task = 2; state.phase = 'item'; setCarried('spring'); refreshGems(); setTaskCard();
      hero.position.set(-8, 0, 4); hero.rotation.y = 2.6;
      stag.position.set(-1, 0, 0);
      toggleMap(true);
    }
    if (shot === 'mechanic') { // seated on Rowan, boat at the autumn dock behind
      ['autumn'].forEach(sn => { state.restored[sn] = true; valley.overlays[sn].visible = false; });
      valley.leafBridge.visible = true; unlocked.leafBridge = true;
      state.task = 1; setCarried('winter'); refreshGems(); setTaskCard();
      stag.position.set(30, 0, -44); stag.rotation.y = 0.15; stag.scale.setScalar(1.15);
      hero.position.set(30, 1.55, -44); state.riding = true;
      hp.seated.visible = true; hp.legs.forEach(l => l.visible = false);
      valley.boat.position.set(16, -0.9, -37); valley.boat.rotation.y = 0.5;
      yaw = 0.28; pitch = 0.3; camDist = 18;
    }
    if (shot === 'life') { // mid-exchange at Goldroot: wave, quest HUD, dialog
      hero.position.set(41, 0, -51); hero.rotation.y = 0.9;
      stag.position.set(35, 0, -46); stag.rotation.y = 2.6;
      valley.boat.position.set(14, -0.9, -40);
      yaw = 0.85; pitch = 0.34; camDist = 27; state.phase = 'tower'; setTaskCard();
      startExchange('autumn'); state.exchanging.t = 1.4;
      showDialog('Fenna', ['Autumn is coming home, Keeper. The orchard remembers you.']); clearTimeout(nextDialog._t);
    }
    if (shot === 'quests') { // journal open on the quest list
      ['autumn'].forEach(sn => { state.restored[sn] = true; valley.overlays[sn].visible = false; });
      state.task = 1; setCarried('winter'); refreshGems(); setTaskCard();
      toggleMenu(true, 'quests');
    }
    if (shot === 'seated') { // close side proof of the seated pose
      stag.position.set(30, 0, -44); stag.rotation.y = 0.15; stag.scale.setScalar(1.15);
      hero.position.set(30, 1.62, -44); hero.scale.setScalar(1.15); state.riding = true;
      hp.seated.visible = true; hp.legs.forEach(l => l.visible = false);
      yaw = 0.3; pitch = 0.18; camDist = 13.5;
      $('task').style.display = 'none'; $('minimapWrap').style.display = 'none';
      $('compass').style.display = 'none'; $('seasons').style.display = 'none';
      $('memories').style.display = 'none'; $('region').style.display = 'none';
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
      const mover = state.boating ? valley.boat : state.riding ? stag : hero;
      const speed = state.boating ? (keys.shift ? 21 : 14) : (keys.shift ? 16 : 9) * (state.riding ? 1.75 : 1);
      let ix = 0, iz = 0;
      if (keys.w) iz += 1; if (keys.s) iz -= 1; if (keys.a) ix -= 1; if (keys.d) ix += 1;
      const moving = (ix || iz) && !state.exchanging && state.started && !state.mapOpen && !state.menuOpen;
      if (moving) {
        if (!state.moved) { state.moved = true; clearTimeout(toastTimer); setTimeout(() => $('toast').style.opacity = '0', 2500); }
        const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx;
        let dx = fx * iz + rx * ix, dz = fz * iz + rz * ix;
        const len = Math.hypot(dx, dz); dx /= len; dz /= len;
        mover.position.x += dx * speed * dt;
        mover.position.z += dz * speed * dt;
        if (state.boating) collideBoat(mover.position);
        else collide(mover.position, state.riding ? 1.6 : 0.9);
        const targetRot = state.boating ? Math.atan2(dx, dz) - Math.PI / 2
          : state.riding ? Math.atan2(dx, dz) - Math.PI / 2 : Math.atan2(dx, dz) + Math.PI;
        let diff = targetRot - mover.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        mover.rotation.y += diff * Math.min(1, dt * 7);
      }
      // hero vertical: jump + walk bob; stag companion follow
      if (state.boating) {
        hero.position.set(valley.boat.position.x, 0.55 + Math.sin(t * 1.8) * 0.12, valley.boat.position.z);
        hero.rotation.y = valley.boat.rotation.y + Math.PI / 2 + Math.PI;
        valley.boat.position.y = -0.9 + Math.sin(t * 1.8) * 0.12;
        valley.boat.rotation.z = Math.sin(t * 1.4) * 0.035;
      } else if (state.riding) {
        // Seated in the saddle: hips low, thighs forward, shins down the stag's sides.
        hero.position.set(stag.position.x, 1.62 + (moving ? Math.abs(Math.sin(t * 6)) * 0.12 : 0), stag.position.z);
        hero.rotation.y = stag.rotation.y + Math.PI / 2 + Math.PI;
        hp.seated.visible = true;
      } else {
        if (!state.grounded) {
          hero.position.y += state.vy * dt; state.vy -= 26 * dt;
          if (hero.position.y <= 0) { hero.position.y = 0; state.grounded = true; }
        } else hero.position.y = moving ? Math.abs(Math.sin(walkPhase)) * 0.16 : Math.sin(t * 1.6) * 0.035;
        const dStag = dist2(stag.position, hero.position);
        if (dStag > 75 && !state.boating) { // Rowan crossed alone and waits nearby
          stag.position.set(hero.position.x + 5, 0, hero.position.z + 3);
          collide(stag.position, 1.6);
        } else if (dStag > 10 && !state.boating) {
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
      if (!state.riding && !state.boating) { hp.legs[0].rotation.x = swing; hp.legs[1].rotation.x = -swing; }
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
      if (!camDist) stag.scale.setScalar(1.05 + Math.sin(t * 1.7) * 0.008);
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
      // weather follows the hero, tinted and falling by isle
      const region = regionOf(hero.position.x, hero.position.z);
      const wcfg = WEATHER[region] || WEATHER.sea;
      weather.material.color.setHex(wcfg[0]); weather.material.size = wcfg[1];
      weather.position.set(hero.position.x, 0, hero.position.z);
      for (let i = 0; i < 420; i++) {
        weatherPos[i * 3 + 1] -= wcfg[2] * dt * (0.7 + (i % 5) * 0.12);
        weatherPos[i * 3] += Math.sin(t * 1.6 + i) * dt * 1.6;
        if (weatherPos[i * 3 + 1] < 0) weatherPos[i * 3 + 1] = 26;
      }
      weatherGeo.attributes.position.needsUpdate = true;
      const islNow = valley.islandAt(hero.position.x, hero.position.z, 4);
      const regionLabel = state.boating ? '⛵ OPEN SEA' : islNow ? '⌂ ' + islNow.name.toUpperCase() : '⛵ OPEN SEA';
      if ($('region').textContent !== regionLabel) $('region').textContent = regionLabel;
      valley.bells.forEach((b, i) => { b.mesh.rotation.z = Math.sin(t * 2 + i * 1.7) * 0.12; });
      if (!state.boating) valley.boat.position.y = -0.9 + Math.sin(t * 1.8) * 0.1;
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
      if (!shown && state.boating) shown = nearestDock(20) ? '<b>E</b> Step ashore — Rowan is waiting' : 'Sail to a ⚓ dock to step ashore';
      if (!shown && !state.boating && nearestDock(15) && dist2(hero.position, valley.boat.position) < 15) shown = '<b>E</b> Board the boat';
      if (!shown) for (const b of valley.bells)
        if (b.island !== 'hearth' && state.restored[b.island] && dist2(hero.position, b) < 5) shown = '<b>F</b> Ring the bell — return to Hearthvale';
      if (!shown && !state.riding && !state.boating && dist2(hero.position, stag.position) < 8) shown = '<b>E</b> Ride Rowan · <b>C</b> call';
      if (!shown && state.riding) shown = '<b>E</b> Leave Rowan';
      if (shown) { prompt.innerHTML = shown; prompt.style.display = 'block'; }
      else prompt.style.display = 'none';
    }
    // third-person camera, close and low; slight ground clamp avoids clipping
    const focus = state.boating ? valley.boat.position : state.riding ? stag.position : hero.position;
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
  window.__wsw = { state, unlocked, hero, stag, valley, interact, collide, collideBoat, TASKS, pickups, toggleMap, toggleMenu, startGame, toggleRide, boardBoat, leaveBoat, saveGame, loadGame, regionOf, isleOpen };
  if (params.get('test')) {
    const out = [];
    const probe = (x, z) => { const p = { x, z }; collide(p, 0.9); return p; };
    out.push('opening-visible:' + (getComputedStyle($('opening')).display !== 'none'));
    startGame();
    out.push('opening-dismissed:' + (getComputedStyle($('opening')).display === 'none'));
    out.push('logo-persistent:' + !!document.getElementById('title'));
    out.push('sea-blocked-walking:' + (Math.hypot(probe(2, -30).x - 2, probe(2, -30).z + 30) > 3));
    out.push('islands:' + valley.islands.length + ':' + valley.islands.map(i => i.id).join(','));
    out.push('fog-grey-before:' + (!isleOpen('autumn') && isleOpen('hearth')));
    out.push('lake-blocked-before:' + (Math.hypot(probe(-58, -48).x + 58, probe(-58, -48).z + 48) > 3));
    out.push('pier-walkable:' + (Math.hypot(probe(11, -16).x - 11, probe(11, -16).z + 16) < 0.01));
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
    // journal menu: locked quests show ??
    toggleMenu(true);
    out.push('menu-open:' + (state.menuOpen && $('menuBody').textContent.includes('??')));
    state.menuTab = 'settings'; renderMenu();
    out.push('menu-settings:' + !!$('setMusic'));
    state.menuTab = 'quests'; toggleMenu(false);
    out.push('menu-closed:' + !state.menuOpen);
    dispatchEvent(new KeyboardEvent('keydown', { key: 'm', code: 'KeyM' }));
    out.push('key-m-opens-map:' + (state.mapOpen && getComputedStyle($('fullmap')).display !== 'none'));
    dispatchEvent(new KeyboardEvent('keydown', { key: 'm', code: 'KeyM' }));
    dispatchEvent(new KeyboardEvent('keydown', { key: 'q', code: 'KeyQ' }));
    out.push('key-q-opens-quests:' + (state.menuOpen && state.menuTab === 'quests' &&
      $('menuBody').textContent.includes('MAIN STORY') && $('menuBody').textContent.includes('VOICES OF THE ISLES')));
    toggleMenu(false);
    out.push('music-regions:' + ['spring', 'summer', 'autumn', 'winter'].map(sn => {
      const isl = valley.islands.find(i => i.id === sn); return regionOf(isl.x, isl.z);
    }).join(','));
    const z0 = state.zoom;
    dispatchEvent(new WheelEvent('wheel', { deltaY: 120 }));
    out.push('zoom-out:' + (state.zoom > z0));
    dispatchEvent(new WheelEvent('wheel', { deltaY: -120 }));
    out.push('zoom-in:' + (state.zoom === z0));
    // ride: seated pose
    hero.position.set(stag.position.x + 2, 0, stag.position.z);
    toggleRide();
    out.push('riding:' + state.riding);
    out.push('seated-visible:' + hp.seated.visible);
    toggleRide();
    out.push('dismounted:' + (!state.riding && !hp.seated.visible));
    // boat: board at Hearthvale dock, sail to autumn dock, Rowan waits ashore
    hero.position.set(6, 0, -16); valley.boat.position.set(15, -0.9, -16);
    boardBoat();
    out.push('boating:' + state.boating);
    valley.boat.position.set(12, -0.9, -40); hero.position.set(12, 0, -40);
    const bp = { x: 30, z: -52 }; collideBoat(bp);
    out.push('boat-land-blocked:' + (Math.hypot(bp.x - 30, bp.z + 52) > 1));
    leaveBoat();
    out.push('ashore-autumn:' + (!state.boating && Math.hypot(hero.position.x - 20, hero.position.z + 44) < 1));
    out.push('rowan-waits-seberang:' + (Math.hypot(stag.position.x - hero.position.x, stag.position.z - hero.position.z) < 9));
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
        out.push('leaf-bridge-after:' + (Math.hypot(probe(-2, -60).x + 2, probe(-2, -60).z + 60) < 0.01));
        out.push('fog-colour-after:' + (isleOpen('autumn') && isleOpen('spring')));
        out.push('lake-walkable-after:' + (Math.hypot(probe(-58, -48).x + 58, probe(-58, -48).z + 48) < 0.01));
        out.push('house-collision:' + (Math.hypot(probe(-26, 6).x + 26, probe(-26, 6).z - 6) > 2));
        state.dialogQueue = []; $('dialog').style.display = 'none';
        hero.position.set(-16, 0, 3); interact();
        out.push('ending:' + (state.won && getComputedStyle($('ending')).display !== 'none'));
        saveGame();
        out.push('save-load:' + loadGame());
        out.push('heart-bloom:' + valley.heartBloom.visible);
        const div = document.createElement('div');
        div.id = 'testout'; div.textContent = 'TESTOUT ' + out.join(' | ');
        document.body.appendChild(div);
        document.title = 'TESTDONE';
      }
    }, 450);
  }
})();
