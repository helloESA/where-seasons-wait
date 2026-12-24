// main.js — mockup scene, third-person camera, WASD + mouse, minimap.
(function () {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.className = 'webgl';
  document.getElementById('scene').appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9fc7e8);
  scene.fog = new THREE.Fog(0xbcd4ea, 130, 260);
  const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 420);

  const sun = new THREE.DirectionalLight(0xfff0d0, 2.6);
  sun.position.set(-38, 52, 26); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -75; sun.shadow.camera.right = 75;
  sun.shadow.camera.top = 75; sun.shadow.camera.bottom = -75;
  scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xcfe4ff, 0x7a8a5a, 1.15));
  const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(7, 32), new THREE.MeshBasicMaterial({ color: 0xfff3cf, fog: false }));
  sunDisc.position.set(-72, 58, -190); scene.add(sunDisc);

  const valley = buildValley(scene);
  const hero = buildHeroine(); hero.position.set(-7, 0, 28); hero.scale.setScalar(1.42); scene.add(hero);
  const stag = buildStag(); stag.position.set(4.5, 0, 23); stag.rotation.y = 2.25; stag.scale.setScalar(1.12); scene.add(stag);

  let yaw = 0.04, pitch = 0.5, riding = false;
  const keys = {};
  addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; if (e.key.toLowerCase() === 'e') riding = !riding; });
  addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
  let drag = null;
  addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; });
  addEventListener('pointerup', () => { drag = null; });
  addEventListener('pointermove', e => {
    if (!drag) return;
    yaw -= (e.clientX - drag[0]) * 0.005;
    pitch = Math.max(0.08, Math.min(0.95, pitch + (e.clientY - drag[1]) * 0.004));
    drag = [e.clientX, e.clientY];
  });
  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  // Minimap: four season quadrants, river, towers, hero arrow, task star.
  const mm = document.getElementById('minimap').getContext('2d');
  function drawMinimap() {
    const S = 208, C = S / 2, k = S / 240;
    mm.clearRect(0, 0, S, S);
    const quad = [['#7ec850', 0, C], ['#e8c95e', C, C], ['#dfeaf2', 0, 0], ['#e08a44', C, 0]];
    for (const [c, x, y] of quad) { mm.fillStyle = c; mm.fillRect(x, y, C, C); }
    mm.strokeStyle = '#3f9fd8'; mm.lineWidth = 7; mm.beginPath();
    mm.moveTo(C + 12 * k, S); mm.quadraticCurveTo(C + 4 * k, C, C + 14 * k, 0); mm.stroke();
    const towerAt = [[-33, -54, '#bcd9ea'], [11, -66, '#ff9a3c'], [-54, -12, '#9fe870'], [56, -14, '#ffd23c']];
    for (const [x, z, c] of towerAt) {
      mm.fillStyle = c; mm.strokeStyle = '#3a2c4c'; mm.lineWidth = 2;
      mm.beginPath(); mm.arc(C + x * k, C + z * k, 8, 0, 7); mm.fill(); mm.stroke();
    }
    mm.fillStyle = '#fff'; mm.font = 'bold 20px Fredoka'; mm.fillText('★', C + 11 * k - 9, C - 66 * k - 12);
    const hx = C + hero.position.x * k, hy = C + hero.position.z * k;
    mm.save(); mm.translate(hx, hy); mm.rotate(-hero.rotation.y);
    mm.fillStyle = '#b83a2e'; mm.strokeStyle = '#fff'; mm.lineWidth = 2;
    mm.beginPath(); mm.moveTo(0, -11); mm.lineTo(7, 8); mm.lineTo(-7, 8); mm.closePath(); mm.fill(); mm.stroke();
    mm.restore();
  }

  const clock = new THREE.Clock();
  const hp = hero.userData.parts, sp = stag.userData.parts;
  function tick() {
    requestAnimationFrame(tick);
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    const mover = riding ? stag : hero;
    const speed = (keys.shift ? 17 : 9) * (riding ? 1.7 : 1);
    let mx = 0, mz = 0;
    if (keys.w) mz -= 1; if (keys.s) mz += 1; if (keys.a) mx -= 1; if (keys.d) mx += 1;
    const moving = mx || mz;
    if (moving) {
      const ang = Math.atan2(mx, mz) + yaw;
      mover.position.x += Math.sin(ang) * speed * dt * -1;
      mover.position.z += Math.cos(ang) * speed * dt * -1;
      mover.position.x = Math.max(-95, Math.min(95, mover.position.x));
      mover.position.z = Math.max(-95, Math.min(58, mover.position.z));
      const targetRot = riding ? -ang + Math.PI / 2 : -ang + Math.PI;
      mover.rotation.y += (targetRot - mover.rotation.y) * Math.min(1, dt * 8);
    }
    if (riding) { hero.position.set(stag.position.x, 4.55, stag.position.z); hero.rotation.y = stag.rotation.y - Math.PI / 2 + Math.PI; }
    else hero.position.y = moving ? Math.abs(Math.sin(t * 9)) * 0.14 : Math.sin(t * 1.6) * 0.04;
    // Life: scarf, banner, bells, braid, stag tail, route pulse, beacon orbs.
    hp.scarf.rotation.y = Math.sin(t * 2.2) * 0.24; hp.scarf.rotation.x = Math.sin(t * 3.1) * 0.1;
    hp.braid.rotation.x = Math.sin(t * 1.8) * 0.07;
    hp.bells.forEach((b, i) => { b.position.x = -0.72 + i * 0.48 + Math.sin(t * 3 + i) * 0.05; });
    hp.core.material.emissiveIntensity = 1.35 + Math.sin(t * 2.6) * 0.4;
    const bp = hp.banner.geometry.attributes.position;
    for (let i = 0; i < bp.count; i++) bp.setZ(i, Math.sin(t * 4 + bp.getX(i) * 3) * 0.14 * (0.75 - bp.getX(i)));
    bp.needsUpdate = true;
    sp.tail.rotation.x = Math.sin(t * 2.4) * 0.35;
    if (riding && moving) sp.legs.forEach((l, i) => { l.rotation.z = Math.sin(t * 7 + (i % 2) * Math.PI) * 0.42; });
    valley.dots.forEach((d, i) => { const s = 1 + Math.sin(t * 4 - i * 0.55) * 0.45; d.scale.setScalar(s); });
    valley.towers.forEach((tw, i) => { tw.userData.orb.scale.setScalar(1 + Math.sin(t * 2 + i * 1.7) * 0.14); });
    valley.motes.rotation.y = t * 0.008;
    // Third-person camera behind the hero (or stag while riding).
    const focus = riding ? stag.position : hero.position;
    const dist = riding ? 22 : 20.5;
    camera.position.set(
      focus.x + Math.sin(yaw) * Math.cos(pitch) * dist,
      focus.y + 3.4 + Math.sin(pitch) * dist,
      focus.z + Math.cos(yaw) * Math.cos(pitch) * dist);
    camera.lookAt(focus.x, focus.y + 2.6, focus.z - 13);
    drawMinimap();
    renderer.render(scene, camera);
  }
  tick();
})();
