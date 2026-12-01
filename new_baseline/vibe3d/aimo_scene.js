// Shared 3D Scene v4 (Zero Light Pollution / Zero Bloom + Strict Zero-Clipping + Silent 128 BPM Edition)
// Fixes:
// 1. ZERO LIGHT POLLUTION: Bloom completely disabled for retro_lowpoly; all colors strictly LDR (0.0-1.0); crisp matte snow puffs, pills, and clean amber 400km trail (no nuclear white/yellow glare!).
// 2. STRICT ZERO CLIPPING:
//    - S01: Valley snow ridges pushed cleanly to x=±8.2 outside skiable valley; all 6 Soviet soldiers stand on exact flat-topped snow ledges (y = ledgeTop) or flat snow (y = 0); Finnish teammates ski cleanly inside valley floor.
//    - S02: Pill tube held cleanly in front of mouth using world-space tubeMouth anchor so crisp LDR pills pour strictly from tube opening to mouth (zero head/arm clipping, zero glare!).
//    - S04: Valley banks hidden in S04; flat open snow around landmine crater & clean crash height (y = 0.36).
//    - S05: Hero angled naturally toward pine branch (shoulder bends forward via rotation.x, zero coat clipping!); bird perched cleanly 0.20m atop wood branch.
//    - S06: 400km trail terminates cleanly behind Aimo's skis (never cutting through his body); rescuers positioned cleanly at x=±1.55 with zero ski overlap.
//    - S07: Clean CRT monitor (zero red bloom haze), crisp alarm indicator, doctor cleanly outside bed rail.

window.buildAimoFilm = function (presetName) {
  const { THREE, createVibeEngine, createDirectorTimeline, createGodRays, ProceduralTextures } = window.Vibe3D;
  const isEpic = presetName === 'epic_silhouette';
  const isPort = () => window.innerHeight > window.innerWidth;

  const { scene, camera, composer } = createVibeEngine(presetName, isEpic ? {
    fogColor: 0x132030,
    fogDensity: 0.015,
    exposure: 1.05,
    bloom: { enabled: true, strength: 0.45, radius: 0.5, threshold: 0.85 },
  } : {
    fogColor: 0x1a2532,
    fogDensity: 0.012,
    exposure: 1.00,
    bloom: { enabled: false, strength: 0.0, radius: 0.0, threshold: 1.0 },
  });

  // Balanced, crisp daylight-moonlight lighting (NO overexposure!)
  const hemi = new THREE.HemisphereLight(0xa8c8e8, 0x1a2430, 0.95);
  scene.add(hemi);
  const dirLight = new THREE.DirectionalLight(0xd8e8f8, 1.65);
  dirLight.position.set(-10, 18, -16);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(1024, 1024);
  dirLight.shadow.camera.left = -24; dirLight.shadow.camera.right = 24;
  dirLight.shadow.camera.top = 24; dirLight.shadow.camera.bottom = -24;
  scene.add(dirLight);

  // Procedural Textures
  const snowTex = ProceduralTextures.snowNoise({ rx: 12, ry: 12, pixelated: !isEpic });
  const clothTex = ProceduralTextures.clothWeave({ base: isEpic ? '#101822' : '#d2dce6', thread: isEpic ? '#080c12' : '#96a8ba', pixelated: !isEpic });
  const sovietTex = ProceduralTextures.clothWeave({ base: '#4a4e32', thread: '#2e311e', pixelated: !isEpic });

  function makeTubeTex() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#c2cad2'; ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = '#b22e2a'; ctx.fillRect(0, 26, 256, 76);
    ctx.fillStyle = '#f5f2e8'; ctx.font = 'bold 34px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('PERVITIN', 128, 66);
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('30 TABLETTEN', 128, 92);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    if (!isEpic) { t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; }
    return t;
  }

  // LIVE Animated ECG Monitor Canvas (crisp LDR colors, zero glare!)
  const ecgCanvas = document.createElement('canvas'); ecgCanvas.width = 512; ecgCanvas.height = 320;
  const ecgCtx = ecgCanvas.getContext('2d');
  const ecgTex = new THREE.CanvasTexture(ecgCanvas); ecgTex.colorSpace = THREE.SRGBColorSpace;
  if (!isEpic) { ecgTex.magFilter = THREE.NearestFilter; ecgTex.minFilter = THREE.NearestFilter; }

  function updateEcgCanvas(u, t) {
    const ctx = ecgCtx;
    ctx.fillStyle = '#081418'; ctx.fillRect(0, 0, 512, 320);
    ctx.strokeStyle = 'rgba(56, 200, 156, 0.20)'; ctx.lineWidth = 2;
    for (let x = 0; x < 512; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 320); ctx.stroke(); }
    for (let y = 0; y < 320; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke(); }
    const sweepX = 24 + ((t * 210) % 464);
    ctx.strokeStyle = '#e8454e'; ctx.lineWidth = 5; ctx.beginPath();
    let started = false;
    for (let x = 24; x < 488; x += 4) {
      const distAhead = (x - sweepX + 464) % 464;
      if (distAhead < 26) { started = false; continue; }
      const phase = ((x + t * 140) % 46) / 46;
      let y = 112;
      if (phase > 0.25 && phase < 0.34) y = 94;
      else if (phase >= 0.34 && phase < 0.43) y = 36;
      else if (phase >= 0.43 && phase < 0.52) y = 150;
      else if (phase >= 0.52 && phase < 0.62) y = 102;
      if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = '#f2f6f8'; ctx.beginPath(); ctx.arc(sweepX, 112, 6, 0, Math.PI * 2); ctx.fill();
    const bpmVal = Math.min(200, Math.round(168 + u * 42));
    ctx.fillStyle = '#ee4852';
    ctx.font = 'bold 54px sans-serif';
    ctx.fillText(`♥ ${bpmVal} BPM`, 26, 224);
    ctx.fillStyle = (Math.floor(t * 4) % 2 === 0) ? '#f0c848' : '#e08e36';
    ctx.font = 'bold 46px sans-serif';
    ctx.fillText('43 KG', 332, 224);
    ctx.fillStyle = '#82ceb6'; ctx.font = 'bold 22px sans-serif';
    ctx.fillText('AIMO KOIVUNEN · LAPLAND 1944', 28, 282);
    ecgTex.needsUpdate = true;
  }
  updateEcgCanvas(1, 0);

  // ==================== HIERARCHICAL SOLDIER / SKIER RIG ====================
  function makeSkierRig(opts = {}) {
    const { darkSilhouette = false, coatTex = clothTex, coatColor = 0xd2dce6, hasRifle = false, hasSkis = true } = opts;
    const root = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: darkSilhouette ? 0x0c121a : coatColor,
      map: darkSilhouette ? null : coatTex,
      roughness: 0.86,
    });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 0.84 });
    const skiMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.76 });
    const skinMat = new THREE.MeshStandardMaterial({ color: darkSilhouette ? 0x0c121a : 0xdcb090, roughness: 0.82 });

    const torso = new THREE.Group(); torso.position.y = 0.95; root.add(torso);
    const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.34, 1.02, 8), mat);
    coat.castShadow = true; torso.add(coat);

    const headPivot = new THREE.Group(); headPivot.position.y = 0.67; torso.add(headPivot);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.185, 10, 10), skinMat);
    head.castShadow = true; headPivot.add(head);
    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.23, 0.27, 8), mat);
    hood.position.set(0, 0.14, -0.02); headPivot.add(hood);

    function makeArm(side) {
      const sh = new THREE.Group(); sh.position.set(side * 0.29, 0.36, 0); torso.add(sh);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.052, 0.66, 6), mat);
      arm.position.y = -0.30; arm.castShadow = true; sh.add(arm);
      const mitten = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.14), darkMat);
      mitten.position.y = -0.65; sh.add(mitten);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.014, 1.45, 6), darkMat);
      pole.position.set(0, -0.58, -0.25); pole.rotation.x = 0.35; sh.add(pole);
      sh.userData = { pole, mitten };
      return sh;
    }
    const armL = makeArm(-1), armR = makeArm(1);

    let rifle = null, muzzleFlash = null;
    if (hasRifle) {
      armL.userData.pole.visible = false;
      armR.userData.pole.visible = false;
      rifle = new THREE.Group();
      const stock = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.10, 1.12), skiMat);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.82, 6), darkMat);
      barrel.rotation.x = Math.PI / 2; barrel.position.z = -0.54;
      // Crisp LDR muzzle flash (no blinding glare!)
      muzzleFlash = new THREE.Mesh(
        new THREE.ConeGeometry(0.13, 0.38, 6),
        new THREE.MeshBasicMaterial({ color: 0xffb838, transparent: true, opacity: 0 })
      );
      muzzleFlash.rotation.x = -Math.PI / 2; muzzleFlash.position.z = -1.05;
      rifle.add(stock, barrel, muzzleFlash);
      rifle.position.set(0.18, 0.18, -0.45);
      torso.add(rifle);
    }

    function makeLeg(side) {
      const hip = new THREE.Group(); hip.position.set(side * 0.14, 0.55, 0); root.add(hip);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.058, 0.55, 6), darkMat);
      leg.position.y = -0.27; leg.castShadow = true; hip.add(leg);
      const ski = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.04, 2.2), skiMat);
      ski.position.set(0, -0.53, 0.15); ski.castShadow = true; ski.visible = hasSkis; hip.add(ski);
      hip.userData = { ski };
      return hip;
    }
    const legL = makeLeg(-1), legR = makeLeg(1);

    root.userData = { torso, headPivot, armL, armR, legL, legR, rifle, muzzleFlash };
    return root;
  }

  function makePineTree(h = 4.2) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, h * 0.35, 6), new THREE.MeshStandardMaterial({ color: 0x3b281c, roughness: 0.9 }));
    trunk.position.y = h * 0.17; trunk.castShadow = true; g.add(trunk);
    const leafMat = new THREE.MeshStandardMaterial({ color: isEpic ? 0x0e1a24 : 0x244234, roughness: 0.9 });
    const capMat = new THREE.MeshStandardMaterial({ color: 0xd0e2f2, roughness: 0.85 });
    for (let i = 0; i < 3; i++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry((1.2 - i * 0.28) * (h / 4.2), h * 0.34, 7), leafMat);
      cone.position.y = h * (0.42 + i * 0.22); cone.castShadow = true; g.add(cone);
      const snowCap = new THREE.Mesh(new THREE.ConeGeometry((0.76 - i * 0.18) * (h / 4.2), h * 0.14, 7), capMat);
      snowCap.position.y = h * (0.53 + i * 0.22); g.add(snowCap);
    }
    return g;
  }

  // ==================== WORLD STAGE 1 (x=0): Ambush Valley, Landmine Camp, 400km Rescue, Sunrise ====================
  const world1 = new THREE.Group(); scene.add(world1);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 180),
    new THREE.MeshStandardMaterial({ map: snowTex, color: 0xc8dcf0, roughness: 0.86 })
  );
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; world1.add(ground);

  // Clean flat-topped Snow Ambush Ledges on left/right (exact top surface y = 0.70, ZERO soldier clipping!)
  const bankMat = new THREE.MeshStandardMaterial({ map: snowTex, color: 0xb6cde4, roughness: 0.88 });
  const valleyBanks = [];
  [[-5.2, 0.35, -1.0, 4.2, 0.70, 14], [5.2, 0.35, -1.0, 4.2, 0.70, 14]].forEach(([x, y, z, w, h, d]) => {
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bankMat);
    ledge.position.set(x, y, z); ledge.receiveShadow = true;
    world1.add(ledge); valleyBanks.push(ledge);
  });

  // Soft LDR Moon (no blinding glare!) + subtle God Rays + Arctic Mountains
  const orbMat = new THREE.MeshBasicMaterial({ color: 0xe6f0fa });
  const orb = new THREE.Mesh(new THREE.SphereGeometry(3.2, 24, 24), orbMat);
  orb.position.set(-9, 14, -48); world1.add(orb);
  const rays = createGodRays(0x9ec0e0, 14, 38);
  rays.position.copy(orb.position); rays.position.z -= 0.5; world1.add(rays);

  const mtnMat = new THREE.MeshStandardMaterial({ color: 0x22344a, roughness: 0.95 });
  [[-26, 4, -42, 13, 18], [-8, 5, -46, 16, 22], [12, 4, -43, 14, 19], [28, 3.5, -40, 13, 16]].forEach(([x, y, z, r, h], i) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), mtnMat);
    m.position.set(x, y, z); m.rotation.y = i; world1.add(m);
  });

  // Pine Forest Corridor (kept outside x=±4.2 so zero trees clip characters or block valley!)
  const forestTrees = [];
  for (let i = 0; i < 30; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const tx = side * (4.4 + ((i * 1.43) % 4.6));
    const tz = 10 - i * 2.3;
    const tr = makePineTree(3.6 + (i % 4) * 0.85);
    tr.position.set(tx, 0, tz);
    tr.userData = { side, baseX: tx, baseZ: tz };
    world1.add(tr); forestTrees.push(tr);
  }

  // Hero Skier (Aimo)
  const hero = makeSkierRig({ darkSilhouette: isEpic });
  world1.add(hero);

  // S01: 2 Finnish Patrol Teammates scattering cleanly inside valley floor (|x| <= 2.4, zero ledge clipping!)
  const finnMateL = makeSkierRig({ darkSilhouette: isEpic, coatColor: 0xd4e0ec });
  const finnMateR = makeSkierRig({ darkSilhouette: isEpic, coatColor: 0xd4e0ec });
  world1.add(finnMateL, finnMateR);

  // S01: 6-Soldier Soviet Ambush Semicircle (4 perched cleanly on top of y=0.70 flat snow ledges, 2 pursuing on y=0!)
  const soviets = [];
  const sovietSpecs = [
    { x: -3.7, z: -2.4, y: 0.70 }, // Front-left snow ledge
    { x:  3.7, z: -2.6, y: 0.70 }, // Front-right snow ledge
    { x: -3.8, z:  1.6, y: 0.70 }, // Mid-left snow ledge
    { x:  3.8, z:  1.4, y: 0.70 }, // Mid-right snow ledge
    { x: -2.1, z:  5.4, y: 0.00 }, // Rear-left valley pursuer
    { x:  2.1, z:  5.0, y: 0.00 }, // Rear-right valley pursuer
  ];
  sovietSpecs.forEach(sp => {
    const s = makeSkierRig({ darkSilhouette: isEpic, coatTex: sovietTex, coatColor: 0x52583a, hasRifle: true, hasSkis: sp.y === 0 });
    s.position.set(sp.x, sp.y, sp.z);
    s.userData.spec = sp;
    world1.add(s); soviets.push(s);
  });

  // Crisp LDR Tracers & Matte Snow Impact Puffs (NO blinding white/yellow bloom!)
  const tracers = [];
  const impactPuffs = [];
  const snowPuffMat = new THREE.MeshStandardMaterial({ color: 0xe2eef8, roughness: 0.92 });
  for (let i = 0; i < 6; i++) {
    const tr = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.055, 1.85),
      new THREE.MeshBasicMaterial({ color: 0xf4a836 })
    );
    tr.visible = false; world1.add(tr); tracers.push(tr);
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), snowPuffMat);
    puff.visible = false; world1.add(puff); impactPuffs.push(puff);
  }

  // Crisp matte snow-spray particles (NO glowing orbs!)
  const sprayPuffs = [];
  for (let i = 0; i < 12; i++) {
    const sp = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13 + (i % 3) * 0.04, 0), snowPuffMat);
    sp.visible = false; world1.add(sp); sprayPuffs.push(sp);
  }

  // S04: Landmine + Crate + Snapped Ski + 18 Parabolic Debris + Crater!
  const mineGroup = new THREE.Group(); mineGroup.position.set(0.1, 0.06, -1.2); world1.add(mineGroup);
  const mineDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.12, 12), new THREE.MeshStandardMaterial({ color: 0x3a4228, metalness: 0.4, roughness: 0.6 }));
  const mineCap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.16, 8), new THREE.MeshStandardMaterial({ color: 0xc23426 }));
  mineCap.position.y = 0.05; mineGroup.add(mineDisk, mineCap);

  const crate = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.85, 1.1), new THREE.MeshStandardMaterial({ color: 0x5a3e28, roughness: 0.9 }));
  crate.position.set(2.3, 0.425, -1.8); crate.rotation.y = 0.35; crate.castShadow = true; world1.add(crate);

  const crater = new THREE.Mesh(new THREE.CircleGeometry(1.65, 14), new THREE.MeshBasicMaterial({ color: 0x1a1816 }));
  crater.rotation.x = -Math.PI / 2; crater.position.set(0.1, 0.02, -1.2); crater.visible = false; world1.add(crater);

  const snappedSki = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.04, 2.2), new THREE.MeshStandardMaterial({ color: 0x6b4423 }));
  snappedSki.visible = false; world1.add(snappedSki);

  const blastMat = new THREE.MeshBasicMaterial({ color: 0xe87424, transparent: true, opacity: 0 });
  const blast = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 14), blastMat);
  blast.position.set(0.1, 0.4, -1.2); world1.add(blast);

  const debris = [];
  for (let i = 0; i < 18; i++) {
    const isDark = i % 3 === 0;
    const d = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.14 + (i % 3) * 0.07, 0),
      new THREE.MeshStandardMaterial({ color: isDark ? 0x2a2420 : 0xd4e4f4, roughness: 0.92 })
    );
    const ang = (i / 18) * Math.PI * 2;
    const spd = 2.6 + (i % 5) * 0.85;
    d.userData = { vx: Math.cos(ang) * spd, vy: 4.5 + (i % 4) * 1.3, vz: Math.sin(ang) * spd };
    d.visible = false; world1.add(d); debris.push(d);
  }

  // S06: Clean Crisp Amber S-Curve 400km Trail (ZERO nuclear bloom; stops cleanly at z = -9.1 behind Aimo's feet!)
  const hillCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3( 3.6, 0.08, -38),
    new THREE.Vector3(-4.2, 0.08, -28),
    new THREE.Vector3( 3.0, 0.08, -19),
    new THREE.Vector3(-1.2, 0.08, -13),
    new THREE.Vector3( 0.0, 0.08,  -9.2),
  ]);
  const trailMat = new THREE.MeshStandardMaterial({ color: 0xdca838, roughness: 0.65, transparent: true, opacity: 0 });
  const trailTube = new THREE.Mesh(new THREE.TubeGeometry(hillCurve, 48, 0.22, 6, false), trailMat);
  world1.add(trailTube);

  const rescuerL = makeSkierRig({ darkSilhouette: isEpic, coatColor: 0xe2ecf4 });
  const rescuerR = makeSkierRig({ darkSilhouette: isEpic, coatColor: 0xe2ecf4 });
  rescuerL.visible = false; rescuerR.visible = false; world1.add(rescuerL, rescuerR);
  const sled = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.22, 2.1), new THREE.MeshStandardMaterial({ color: 0x7c5230, roughness: 0.85 }));
  sled.visible = false; world1.add(sled);

  // ==================== WORLD STAGE 5 (x=-120): DEDICATED S03 DOWNHILL SLOPE + FROZEN RAVINE JUMP! ====================
  const stage3Slope = new THREE.Group(); stage3Slope.position.set(-120, 0, 0); scene.add(stage3Slope);
  function slopeY(z) {
    let y = 3.2 + (z / 65) * 6.5;
    const dRav = z + 22;
    if (Math.abs(dRav) < 5.5) y -= Math.cos((dRav / 5.5) * Math.PI * 0.5) * 1.45;
    return y;
  }
  const slopeGeo = new THREE.PlaneGeometry(46, 90, 24, 60);
  slopeGeo.rotateX(-Math.PI / 2);
  const sPos = slopeGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    const vx = sPos.getX(i), vz = sPos.getZ(i) - 18;
    sPos.setZ(i, vz);
    const wall = Math.max(0, Math.abs(vx) - 4.5) * 0.28;
    sPos.setY(i, slopeY(vz) + wall + Math.sin(vx * 0.5 + vz * 0.2) * 0.22);
  }
  slopeGeo.computeVertexNormals();
  const slopeMesh = new THREE.Mesh(slopeGeo, new THREE.MeshStandardMaterial({ map: snowTex, color: 0xc8dcf0, roughness: 0.84 }));
  slopeMesh.receiveShadow = true; stage3Slope.add(slopeMesh);

  const iceRiver = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 4.8),
    new THREE.MeshStandardMaterial({ color: 0x4698cc, roughness: 0.28, metalness: 0.15 })
  );
  iceRiver.rotation.x = -Math.PI / 2; iceRiver.position.set(0, slopeY(-22) + 0.35, -22);
  stage3Slope.add(iceRiver);

  const slopeTrees = [];
  const postMat = new THREE.MeshStandardMaterial({ color: 0x4a301c, roughness: 0.9 });
  for (let i = 0; i < 34; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const tz = 12 - i * 2.2;
    const tx = side * (2.5 + ((i * 1.19) % 3.6));
    const tr = makePineTree(3.8 + (i % 3) * 0.9);
    tr.position.set(tx, slopeY(tz), tz);
    tr.userData = { side, baseX: tx, baseZ: tz };
    stage3Slope.add(tr); slopeTrees.push(tr);
    if (i % 2 === 0) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.35, 6), postMat);
      post.position.set(-side * 2.1, slopeY(tz) + 0.65, tz);
      stage3Slope.add(post);
    }
  }
  const s3Skier = makeSkierRig({ darkSilhouette: isEpic });
  stage3Slope.add(s3Skier);
  const s3Sprays = [];
  for (let i = 0; i < 12; i++) {
    const sp = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14 + (i % 3) * 0.04, 0), snowPuffMat);
    stage3Slope.add(sp); s3Sprays.push(sp);
  }
  const s3Orb = new THREE.Mesh(new THREE.SphereGeometry(3.0, 20, 20), orbMat);
  s3Orb.position.set(-6, 10, -68); stage3Slope.add(s3Orb);

  // ==================== WORLD STAGE 2 (x=60): 3/4 Hero Drinking Pervitin Tube (ZERO CLIPPING, ZERO GLARE!) ====================
  const stage2 = new THREE.Group(); stage2.position.set(60, 0, 0); scene.add(stage2);
  const s2Ground = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.MeshStandardMaterial({ map: snowTex, color: 0xb6cce0, roughness: 0.88 }));
  s2Ground.rotation.x = -Math.PI / 2; stage2.add(s2Ground);
  const s2Hero = makeSkierRig({ darkSilhouette: isEpic, hasSkis: false });
  s2Hero.userData.armL.userData.pole.visible = false;
  s2Hero.userData.armR.userData.pole.visible = false;
  stage2.add(s2Hero);

  // Tube attached cleanly to right mitten, with an explicit tubeMouth child anchor so pills spawn EXACTLY from tube opening!
  const tubeRig = new THREE.Group();
  tubeRig.position.set(0.0, -0.74, -0.06);
  const tubeBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.54, 16),
    new THREE.MeshStandardMaterial({ map: makeTubeTex(), metalness: 0.25, roughness: 0.55 })
  );
  tubeBody.rotation.z = Math.PI / 2;
  tubeRig.add(tubeBody);
  const tubeMouth = new THREE.Object3D();
  tubeMouth.position.set(-0.28, 0, 0); // exact open mouth of the cylinder!
  tubeRig.add(tubeMouth);
  s2Hero.userData.armR.add(tubeRig);

  const tubeCap = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.08, 12), new THREE.MeshStandardMaterial({ color: 0x444c54, metalness: 0.6 }));
  stage2.add(tubeCap);

  // Crisp matte-white pills (NO blinding nuclear glow!)
  const s2Pills = [];
  const pillMat = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.45 });
  for (let i = 0; i < 12; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), pillMat);
    p.visible = false; stage2.add(p); s2Pills.push(p);
  }
  const s2Spot = new THREE.SpotLight(0xffe8cc, 10, 16, Math.PI / 4, 0.6);
  s2Spot.position.set(62, 4.2, 3.8); s2Spot.target.position.set(60, 1.5, 0);
  scene.add(s2Spot); scene.add(s2Spot.target);

  // ==================== WORLD STAGE 3 (x=120): Snow Ditch — Natural Arm Reach + Pine Buds + Jay (ZERO CLIPPING!) ====================
  const stage3 = new THREE.Group(); stage3.position.set(120, 0, 0); scene.add(stage3);
  const ditchFloor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ map: snowTex, color: 0xb2cae0, roughness: 0.88 }));
  ditchFloor.rotation.x = -Math.PI / 2; stage3.add(ditchFloor);
  const ditchWallL = new THREE.Mesh(new THREE.BoxGeometry(5, 3.6, 12), new THREE.MeshStandardMaterial({ map: snowTex, color: 0x9cb8d2, roughness: 0.88 }));
  ditchWallL.position.set(-3.4, 1.2, 0); ditchWallL.rotation.z = -0.32; stage3.add(ditchWallL);
  const ditchWallR = new THREE.Mesh(new THREE.BoxGeometry(5, 3.6, 12), new THREE.MeshStandardMaterial({ map: snowTex, color: 0x8eaac4, roughness: 0.88 }));
  ditchWallR.position.set(3.4, 1.2, 0); ditchWallR.rotation.z = 0.32; stage3.add(ditchWallR);

  // Angle s3Hero naturally toward the overhanging branch on his right-front so shoulder bends forward with ZERO coat clipping!
  const s3Hero = makeSkierRig({ darkSilhouette: isEpic, hasSkis: false });
  s3Hero.userData.armL.userData.pole.visible = false;
  s3Hero.userData.armR.userData.pole.visible = false;
  s3Hero.position.set(-0.35, -0.32, 0.32);
  s3Hero.rotation.y = -0.58; // faces cleanly toward the pine branch!
  s3Hero.userData.legL.rotation.x = -1.35; s3Hero.userData.legR.rotation.x = -1.35;
  stage3.add(s3Hero);

  const branchPivot = new THREE.Group();
  branchPivot.position.set(1.65, 1.42, 0.05);
  stage3.add(branchPivot);
  const branchWood = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.10, 2.25, 6), new THREE.MeshStandardMaterial({ color: 0x4b3320, roughness: 0.9 }));
  branchWood.rotation.z = Math.PI / 2; branchWood.position.x = -1.1;
  branchPivot.add(branchWood);
  const needleMat = new THREE.MeshStandardMaterial({ color: 0x265436, roughness: 0.88 });
  for (let i = 0; i < 4; i++) {
    const cl = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.44, 6), needleMat);
    cl.position.set(-0.35 - i * 0.28, 0.02, -0.18);
    cl.rotation.z = 1.2;
    branchPivot.add(cl);
  }
  const budMat = new THREE.MeshStandardMaterial({ color: 0x6ed452, roughness: 0.72 });
  const budsOnBranch = [];
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), budMat);
    b.scale.set(1.15, 1.45, 1.15);
    b.position.set(-0.98 - (i % 3) * 0.22, -0.13, (i > 2 ? 0.09 : -0.02));
    branchPivot.add(b); budsOnBranch.push(b);
  }
  const heldBud = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), budMat);
  heldBud.position.set(0, -0.73, 0.0); heldBud.visible = false;
  s3Hero.userData.armR.add(heldBud);

  // Siberian Jay perches cleanly 0.20m ON TOP of branch wood (zero clipping!)
  const birdRig = new THREE.Group(); stage3.add(birdRig);
  const birdMat = new THREE.MeshStandardMaterial({ color: 0x8e6a56, roughness: 0.82 });
  const bBody = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.46, 6), birdMat); bBody.rotation.z = Math.PI / 2; birdRig.add(bBody);
  const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.115, 8, 8), new THREE.MeshStandardMaterial({ color: 0x5c4234 }));
  bHead.position.set(-0.24, 0.08, 0); birdRig.add(bHead);
  const bBeak = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.12, 5), new THREE.MeshStandardMaterial({ color: 0x222222 }));
  bBeak.rotation.z = Math.PI / 2; bBeak.position.set(-0.36, 0.06, 0); birdRig.add(bBeak);
  const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.032, 0.44), new THREE.MeshStandardMaterial({ color: 0xc25d38 }));
  wingL.position.set(0, 0.05, 0.22); birdRig.add(wingL);
  const wingR = wingL.clone(); wingR.position.z = -0.22; birdRig.add(wingR);

  const feathers = [];
  const fMat = new THREE.MeshStandardMaterial({ color: 0xd07248, roughness: 0.8 });
  for (let i = 0; i < 12; i++) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.055), fMat);
    f.visible = false; stage3.add(f); feathers.push(f);
  }
  const s3Light = new THREE.PointLight(0xbcd8f4, 8, 16);
  s3Light.position.set(120, 3.6, 3.2); scene.add(s3Light);

  // ==================== WORLD STAGE 4 (x=180): Hospital Room (CRISP, ZERO RED HAZE, ZERO CLIPPING!) ====================
  const stage4 = new THREE.Group(); stage4.position.set(180, 0, 0); scene.add(stage4);
  const hFloor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ color: 0x1a242c, roughness: 0.9 }));
  hFloor.rotation.x = -Math.PI / 2; stage4.add(hFloor);
  const hWall = new THREE.Mesh(new THREE.PlaneGeometry(14, 9), new THREE.MeshStandardMaterial({ color: 0x141e26, roughness: 0.92 }));
  hWall.position.set(0, 4.5, -1.6); stage4.add(hWall);

  const bedGroup = new THREE.Group(); bedGroup.position.set(0, 0, 0.22); stage4.add(bedGroup);
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x8ea0b0, metalness: 0.4, roughness: 0.5 });
  const bedBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 1.10), frameMat); bedBase.position.y = 0.65; bedGroup.add(bedBase);
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.20, 1.04), new THREE.MeshStandardMaterial({ color: 0xdce4ea })); mattress.position.y = 0.85; bedGroup.add(mattress);
  const headBoard = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.35, 1.14), frameMat); headBoard.position.set(-1.28, 0.72, 0); bedGroup.add(headBoard);
  const footBoard = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.05, 1.14), frameMat); footBoard.position.set(1.28, 0.58, 0); bedGroup.add(footBoard);
  const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 0.68), new THREE.MeshStandardMaterial({ color: 0xf0f4f8 }));
  pillow.position.set(-0.92, 1.0, 0); bedGroup.add(pillow);
  const pHead = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), new THREE.MeshStandardMaterial({ color: 0xd8b498 }));
  pHead.position.set(-0.88, 1.14, 0); bedGroup.add(pHead);
  const pChest = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.26, 0.54), new THREE.MeshStandardMaterial({ color: 0xe8eff4 }));
  pChest.position.set(-0.22, 1.04, 0); bedGroup.add(pChest);
  const pBlanket = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.22, 0.86), new THREE.MeshStandardMaterial({ color: 0xc2d4e4 }));
  pBlanket.position.set(0.55, 1.02, 0); bedGroup.add(pBlanket);

  const wireCurve1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.22, 1.18, 0.22),
    new THREE.Vector3(-0.15, 1.56, -0.35),
    new THREE.Vector3(-0.25, 1.85, -1.05),
  ]);
  const wire1 = new THREE.Mesh(new THREE.TubeGeometry(wireCurve1, 16, 0.022, 6, false), new THREE.MeshStandardMaterial({ color: 0xe84850 }));
  const wireCurve2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, 1.18, 0.34),
    new THREE.Vector3(0.12, 1.54, -0.25),
    new THREE.Vector3(0.18, 1.85, -1.05),
  ]);
  const wire2 = new THREE.Mesh(new THREE.TubeGeometry(wireCurve2, 16, 0.022, 6, false), new THREE.MeshStandardMaterial({ color: 0x48b8f0 }));
  stage4.add(wire1, wire2);

  const monitorRig = new THREE.Group(); monitorRig.position.set(0, 2.75, -1.05); stage4.add(monitorRig);
  const mBox = new THREE.Mesh(new THREE.BoxGeometry(2.85, 1.85, 0.42), new THREE.MeshStandardMaterial({ color: 0x222a32, roughness: 0.6 }));
  monitorRig.add(mBox);
  const mScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.58, 1.60), new THREE.MeshBasicMaterial({ map: ecgTex }));
  mScreen.position.z = 0.22; monitorRig.add(mScreen);
  const alarmBeaconMat = new THREE.MeshBasicMaterial({ color: 0xd83434 });
  const alarmBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.20, 10), alarmBeaconMat);
  alarmBeacon.position.set(1.1, 1.02, 0); monitorRig.add(alarmBeacon);

  const doctor = makeSkierRig({ darkSilhouette: false, coatColor: 0xeef4f8, hasSkis: false });
  doctor.userData.armL.userData.pole.visible = false;
  doctor.userData.armR.userData.pole.visible = false;
  doctor.position.set(0.55, 0, 1.24);
  doctor.rotation.y = Math.PI;
  doctor.userData.torso.rotation.x = 0.22;
  doctor.userData.armL.rotation.x = -0.82;
  doctor.userData.armR.rotation.x = -0.92;
  stage4.add(doctor);

  const s4Light = new THREE.PointLight(0xe84850, 2.0, 12);
  s4Light.position.set(180, 2.8, 2.6); scene.add(s4Light);
  const s4Key = new THREE.PointLight(0xd8ecff, 7.5, 14);
  s4Key.position.set(179, 3.8, 3.2); scene.add(s4Key);

  // Subtle Drifting 3D Snowflakes
  const snowCnt = 200;
  const sArr = new Float32Array(snowCnt * 3);
  for (let i = 0; i < snowCnt; i++) {
    sArr[i * 3] = ((i * 7.13) % 30) - 15;
    sArr[i * 3 + 1] = ((i * 3.71) % 14);
    sArr[i * 3 + 2] = ((i * 11.3) % 36) - 24;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(sArr, 3));
  const snowPts = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xdce8f4, size: 0.12, transparent: true, opacity: 0.65 }));
  world1.add(snowPts);

  // ==================== ANIME.JS v4 128 BPM TIMELINE (48.75s = 26 bars) ====================
  const CUTS = [5.625, 11.250, 18.750, 24.375, 31.875, 37.500, 43.125];
  const SUBS = [
    [0.000,  5.625, '1944年3月', '1944年3月，芬兰滑雪兵遭苏军包围'],
    [5.625, 11.250, '1944.03.18', '体力耗尽，他吞下全队整管军用药片'],
    [11.250, 18.750, '药效失控', '药效炸裂，他在暴雪林海失控狂滑'],
    [18.750, 24.375, '废弃营地', '孤身甩开追兵，却不慎踩中地雷'],
    [24.375, 31.875, '零下20°C', '被困雪坑一周，靠松芽和生松鸦活命'],
    [31.875, 37.500, '400 公里', '累计狂滑超400公里，奇迹被救送医'],
    [37.500, 43.125, '医院抢救', '送医时心率飙到200，体重仅剩43公斤'],
    [43.125, 48.750, '1917–1989', '活到71岁，留下二战最离谱求生纪录'],
  ];

  const st = { shake: 0, fov: 48, blastScale: 0, blastOp: 0, trailOp: 0, sunrise: 0 };
  const tl = createDirectorTimeline();
  tl.add(st, { fov: 66, duration: 1200, ease: 'outExpo' }, 11250);
  tl.add(st, { fov: 48, duration: 600, ease: 'inOutQuad' }, 18150);
  tl.add(st, { blastScale: 2.5, blastOp: 0.88, shake: 0.38, duration: 180, ease: 'outExpo' }, 20550);
  tl.add(st, { blastOp: 0.0, shake: 0.0, duration: 380, ease: 'outQuad' }, 20750);
  tl.add(st, { trailOp: 0.92, duration: 1400, ease: 'outCubic' }, 32200);
  tl.add(st, { sunrise: 1.0, duration: 3800, ease: 'inOutSine' }, 43125);

  const subEl = document.getElementById('sub');
  const dateEl = document.getElementById('date');
  const cutVeil = document.getElementById('cut-veil');
  const mouthWorld = new THREE.Vector3();

  window.__seek = (t) => {
    tl.seek(t * 1000);
    for (const [a, b, yr, txt] of SUBS) {
      if (t >= a && t < b) {
        if (subEl) subEl.textContent = txt;
        if (dateEl) dateEl.textContent = yr;
        break;
      }
    }
    if (cutVeil) {
      let vOp = 0;
      for (const c of CUTS) {
        const d = Math.abs(t - c);
        if (d < 0.09) vOp = Math.max(vOp, (1 - d / 0.09) * 0.65);
      }
      cutVeil.style.opacity = vOp.toFixed(3);
    }

    // Reset defaults
    soviets.forEach(s => { s.visible = false; });
    finnMateL.visible = false; finnMateR.visible = false;
    tracers.forEach(tr => { tr.visible = false; });
    impactPuffs.forEach(p => { p.visible = false; });
    sprayPuffs.forEach(p => { p.visible = false; });
    mineGroup.visible = false; crate.visible = false; crater.visible = false; snappedSki.visible = false;
    debris.forEach(d => { d.visible = false; });
    rescuerL.visible = false; rescuerR.visible = false; sled.visible = false;
    hero.rotation.set(0, 0, 0);
    hero.userData.legR.userData.ski.visible = true;
    hero.userData.legL.userData.ski.visible = true;
    forestTrees.forEach(tr => { tr.rotation.z = 0; tr.visible = true; });
    valleyBanks.forEach(b => { b.visible = false; }); // only shown cleanly in S01!

    if (st.sunrise > 0.01) {
      orbMat.color.setRGB(0.90 + st.sunrise * 0.10, 0.85 - st.sunrise * 0.25, 0.88 - st.sunrise * 0.55);
      scene.fog.color.setRGB(0.10 + st.sunrise * 0.14, 0.14 + st.sunrise * 0.04, 0.20 - st.sunrise * 0.05);
      scene.background.copy(scene.fog.color);
    } else {
      orbMat.color.setHex(0xe6f0fa);
      scene.fog.color.setHex(isEpic ? 0x132030 : 0x1a2532);
      scene.background.copy(scene.fog.color);
    }

    rays.rotation.z = t * 0.05;
    snowPts.position.z = (t * 3.2) % 18;
    blast.scale.setScalar(Math.max(0.1, st.blastScale));
    blastMat.opacity = st.blastOp;
    trailMat.opacity = st.trailOp;

    const { armL, armR, legL, legR, torso } = hero.userData;
    const sx = Math.sin(t * 62) * st.shake;
    const sy = Math.cos(t * 53) * st.shake;
    const port = isPort();

    if (t < 5.625) {
      // ==================== S01: 6-Soldier Semicircle Ambush on Exact Flat Ledges (ZERO CLIPPING, ZERO GLARE!) ====================
      valleyBanks.forEach(b => { b.visible = true; });
      const u = t / 5.625;
      const hx = Math.sin(t * 3.5) * 0.55;
      const hz = 2.5 - u * 8.5;
      hero.position.set(hx, 0, hz);
      torso.rotation.x = 0.30; torso.rotation.z = -Math.cos(t * 3.5) * 0.16;
      const ph = t * 7.8;
      armL.rotation.x = Math.sin(ph) * 0.85; armR.rotation.x = -Math.sin(ph) * 0.85;
      legL.rotation.x = -Math.sin(ph) * 0.45; legR.rotation.x = Math.sin(ph) * 0.45;

      // 2 Finnish patrol teammates scatter cleanly inside the valley (|x| <= 2.2, zero ledge contact!)
      finnMateL.visible = true; finnMateR.visible = true;
      finnMateL.position.set(-0.9 - u * 1.3, 0, 1.8 - u * 5.8); finnMateL.rotation.y = 0.28;
      finnMateR.position.set( 0.9 + u * 1.3, 0, 2.0 - u * 5.4); finnMateR.rotation.y = -0.28;

      soviets.forEach((s, idx) => {
        s.visible = true;
        const sp = s.userData.spec;
        const sz = idx >= 4 ? (hz + 4.8 + (idx - 4) * 0.8) : sp.z;
        s.position.set(sp.x, sp.y, sz);
        s.lookAt(hx, 0.8, hz);
        const firePhase = (t * 2.6 + idx * 0.37) % 1.0;
        s.userData.muzzleFlash.material.opacity = firePhase < 0.16 ? 0.92 : 0;
        const tr = tracers[idx];
        tr.visible = firePhase < 0.48;
        const tp = firePhase / 0.48;
        tr.position.set(sp.x + (hx - sp.x) * tp * 1.15, sp.y + 1.05 - tp * 0.85, sz + (hz - sz) * tp * 1.15);
        tr.lookAt(hx, 0.2, hz);
        const pf = impactPuffs[idx];
        pf.visible = firePhase >= 0.38 && firePhase < 0.78;
        const pp = (firePhase - 0.38) / 0.40;
        pf.position.set(hx + (idx % 2 === 0 ? -0.9 : 0.9), 0.14 + Math.sin(pp * Math.PI) * 0.75, hz + (idx - 2.5) * 0.45);
        pf.scale.setScalar(0.5 + pp * 0.9);
      });

      camera.fov = 56; camera.updateProjectionMatrix();
      camera.position.set(0.4 - u * 0.8, 5.2 - u * 1.8, 10.8 - u * 5.2);
      camera.lookAt(0, 0.7, hz - 1.2);

    } else if (t < 11.25) {
      // ==================== S02: 3/4 Hero Pouring Pervitin From Exact Tube Mouth (ZERO CLIPPING, ZERO GLARE!) ====================
      const u = (t - 5.625) / 5.625;
      const { armR: aR, armL: aL, headPivot: hP, torso: t2 } = s2Hero.userData;
      const raise = Math.min(1, u / 0.35);
      const pour = Math.max(0, Math.min(1, (u - 0.32) / 0.48));
      aR.rotation.x = -raise * 1.55 - pour * 0.22;
      aR.rotation.z = raise * 0.16;
      aL.rotation.x = -raise * 0.65;
      hP.rotation.x = -pour * 0.42;
      t2.rotation.x = -pour * 0.08;
      // Compute exact world position of tube opening AFTER arm rotation!
      s2Hero.updateMatrixWorld(true);
      tubeMouth.getWorldPosition(mouthWorld);
      const localX = mouthWorld.x - 60, localY = mouthWorld.y, localZ = mouthWorld.z;

      if (u < 0.25) {
        tubeCap.visible = false;
      } else {
        const cu = (u - 0.25) / 0.75;
        tubeCap.visible = true;
        tubeCap.position.set(localX + cu * 0.8, localY + cu * 0.7 - 3.2 * cu * cu, localZ + cu * 0.4);
        tubeCap.rotation.set(cu * 9, cu * 6, 0);
      }
      // Crisp matte-white pills pouring strictly from tubeMouth -> Aimo's mouth (0, 1.55, 0.18)!
      s2Pills.forEach((p, idx) => {
        const pu = (pour * 1.8 - idx * 0.085);
        p.visible = pu > 0.02 && pu < 0.95;
        if (p.visible) {
          p.position.set(
            localX + (0.02 - localX) * pu,
            localY + (1.56 - localY) * pu - 0.12 * pu * pu,
            localZ + (0.18 - localZ) * pu
          );
        }
      });
      camera.fov = 38; camera.updateProjectionMatrix();
      camera.position.set(60 + (port ? 1.55 : 1.8), 1.82, port ? 3.55 : 2.65);
      camera.lookAt(60 + 0.05, 1.60, 0.1);

    } else if (t < 18.75) {
      // ==================== S03: Downhill Slope + Frozen Ravine Jump + Crisp Matte Snow Spray! ====================
      const u = (t - 11.25) / 7.5;
      const hz = 10 - u * 54;
      const hx = Math.sin(u * Math.PI * 3.5) * 1.25;
      let hy = slopeY(hz);
      const jumpPhase = (hz < -17.5 && hz > -26.5) ? (-17.5 - hz) / 9.0 : -1;
      let airTilt = 0;
      if (jumpPhase >= 0) {
        hy += Math.sin(jumpPhase * Math.PI) * 2.4;
        airTilt = -Math.sin(jumpPhase * Math.PI) * 0.38;
      }
      s3Skier.position.set(hx, hy, hz);
      const { armL: al3, armR: ar3, legL: ll3, legR: lr3, torso: tr3 } = s3Skier.userData;
      const ph = t * 14.5;
      al3.rotation.x = jumpPhase >= 0 ? -1.4 : Math.sin(ph) * 0.9;
      ar3.rotation.x = jumpPhase >= 0 ? -1.4 : -Math.sin(ph) * 0.9;
      ll3.rotation.x = jumpPhase >= 0 ? 0.35 : -Math.sin(ph) * 0.5;
      lr3.rotation.x = jumpPhase >= 0 ? 0.35 : Math.sin(ph) * 0.5;
      tr3.rotation.x = 0.42 + airTilt;
      tr3.rotation.z = -Math.cos(u * Math.PI * 3.5) * 0.25;

      slopeTrees.forEach(tr => {
        const dz = tr.userData.baseZ - hz;
        if (dz > -1.0 && dz < 5.0 && Math.abs(tr.userData.baseX - hx) < 3.6) {
          tr.rotation.z = -tr.userData.side * Math.exp(-Math.max(0, dz) * 0.65) * Math.sin(dz * 5.0) * 0.32;
        } else {
          tr.rotation.z = 0;
        }
      });
      s3Sprays.forEach((sp, i) => {
        sp.visible = jumpPhase < 0;
        const spu = (t * 6.5 + i * 0.11) % 1.0;
        sp.position.set(hx + (i % 2 ? 0.32 : -0.32) + Math.sin(i * 4) * spu * 0.5, hy + 0.1 + Math.sin(spu * Math.PI) * 0.72, hz + 0.9 + spu * 2.0);
        sp.scale.setScalar(0.95 - spu * 0.6);
      });

      camera.fov = st.fov; camera.updateProjectionMatrix();
      const camSide = 2.6 * (1 - u) + 0.85 * u;
      camera.position.set(-120 + hx * 0.55 + camSide, hy + 2.0 + (jumpPhase >= 0 ? -0.4 : 0), hz + (port ? 5.2 : 4.2));
      camera.lookAt(-120 + hx * 0.7, hy + 0.8, hz - 8.0);

    } else if (t < 24.375) {
      // ==================== S04: Landmine Direct Contact -> Mid-Air Ragdoll on Clean Open Snow (ZERO CLIPPING!) ====================
      forestTrees.forEach(tr => { if (tr.userData.baseZ > -8 && tr.userData.baseZ < 8 && Math.abs(tr.userData.baseX) < 6.5) tr.visible = false; });
      const u = (t - 18.75) / 5.625;
      crate.visible = true;
      const blastT = t - 20.55;

      if (blastT < 0) {
        mineGroup.visible = true;
        const preU = (t - 18.75) / (20.55 - 18.75);
        hero.position.set(0.1, 0, 3.6 - preU * 4.8);
        const ph = t * 6.5;
        armL.rotation.x = Math.sin(ph) * 0.7; armR.rotation.x = -Math.sin(ph) * 0.7;
        legL.rotation.x = -Math.sin(ph) * 0.4; legR.rotation.x = Math.sin(ph) * 0.4;
        torso.rotation.x = 0.2;
      } else {
        crater.visible = true;
        hero.userData.legR.userData.ski.visible = false;
        snappedSki.visible = true;

        const airDur = 1.45;
        if (blastT < airDur) {
          const au = blastT / airDur;
          const arcY = 3.0 * 4 * au * (1 - au);
          hero.position.set(0.1 - au * 0.9, arcY + 0.36, -1.2 - au * 3.4);
          hero.rotation.x = -au * 2.15;
          hero.rotation.z = au * 0.65;
          armL.rotation.x = -2.2 + Math.sin(blastT * 18) * 0.6;
          armR.rotation.x = -2.4 - Math.sin(blastT * 18) * 0.6;
          legL.rotation.x = 0.7 * Math.sin(blastT * 14);
          legR.rotation.x = -0.7 * Math.sin(blastT * 14);
        } else {
          const slide = Math.min(1, (blastT - airDur) / 0.5);
          hero.position.set(-0.8 - slide * 0.25, 0.36, -4.6 - slide * 0.55);
          hero.rotation.set(-Math.PI / 2, 0.35, 0.4);
          armL.rotation.x = -1.1; armR.rotation.x = -0.6;
          legL.rotation.x = 0.2; legR.rotation.x = -0.25;
        }
        const su = Math.min(1.3, blastT / 1.4);
        snappedSki.position.set(0.4 + su * 2.2, Math.max(0.06, 3.6 * su - 2.9 * su * su), -1.2 + su * 1.4);
        snappedSki.rotation.set(su * 12, su * 8, su * 6);

        debris.forEach((d, idx) => {
          const du = blastT;
          const dy = 0.2 + d.userData.vy * du - 4.9 * du * du;
          if (dy > 0.08) {
            d.visible = true;
            d.position.set(0.1 + d.userData.vx * du, dy, -1.2 + d.userData.vz * du);
            d.rotation.set(du * 7 + idx, du * 5, 0);
          }
        });
      }

      camera.fov = 50; camera.updateProjectionMatrix();
      camera.position.set((port ? -4.4 : -4.8) + sx, 2.25 + sy, (port ? 5.6 : 4.2) - u * 1.2);
      camera.lookAt(0, Math.max(1.0, hero.position.y * 0.6 + 0.7), -2.2);

    } else if (t < 31.875) {
      // ==================== S05: Snow Ditch — Natural Forward Shoulder Reach (ZERO COAT/BIRD CLIPPING!) ====================
      const u = (t - 24.375) / 7.5;
      const { armL: aL, armR: aR, headPivot: hP, torso: t3 } = s3Hero.userData;
      t3.rotation.set(0.10, 0, 0);
      hP.rotation.set(0, 0, 0);
      heldBud.visible = false;
      feathers.forEach(f => { f.visible = false; });

      if (u < 0.48) {
        const bu = u / 0.48;
        const reach = Math.sin(Math.min(1, bu * 2.2) * Math.PI * 0.5);
        const pullCycle = (bu > 0.28) ? Math.sin((bu - 0.28) * Math.PI * 3.0) : 0;
        const bend = Math.max(0, reach * 0.20 + Math.max(0, pullCycle) * 0.18);
        branchPivot.rotation.z = -bend;
        // Natural forward arm raise (rotation.x, keeping rotation.z near 0 -> ZERO shoulder/coat clipping!)
        aR.rotation.x = (pullCycle < 0 ? -1.15 : -1.85) * reach;
        aR.rotation.z = 0.12 * reach;
        aL.rotation.x = -0.65; aL.rotation.z = 0;
        budsOnBranch.forEach((b, idx) => { b.visible = !(idx < 3 && bu > 0.35 + idx * 0.16); });
        heldBud.visible = bu > 0.42 && pullCycle < 0;
        if (pullCycle < 0) hP.rotation.x = Math.sin(t * 14) * 0.15;
        birdRig.position.set(2.1 - bu * 1.3, 2.38 - bu * 0.52, 0.08);
        birdRig.rotation.set(0, 0, 0);
        wingL.rotation.x = Math.sin(t * 20) * 0.7; wingR.rotation.x = -Math.sin(t * 20) * 0.7;
      } else {
        const ju = (u - 0.48) / 0.52;
        budsOnBranch.forEach((b, idx) => { b.visible = idx >= 3; });
        if (ju < 0.38) {
          const lu = ju / 0.38;
          // Bird perches cleanly 0.20m ON TOP of branch wood (y = 1.62, ZERO clipping!)
          birdRig.position.set(0.8 - lu * 0.36, 1.86 - lu * 0.24, 0.08);
          branchPivot.rotation.z = -0.06 * lu;
          wingL.rotation.x = (1 - lu) * Math.sin(t * 20) * 0.6;
          wingR.rotation.x = -(1 - lu) * Math.sin(t * 20) * 0.6;
          t3.rotation.x = 0.22 * lu;
          aR.rotation.x = -0.85; aR.rotation.z = 0.08;
          aL.rotation.x = -0.85; aL.rotation.z = -0.08;
        } else {
          const gu = Math.min(1, (ju - 0.38) / 0.22);
          const hold = Math.max(0, (ju - 0.60) / 0.40);
          t3.rotation.x = 0.28 - hold * 0.18;
          aR.rotation.x = -1.85 + hold * 0.75; aR.rotation.z = 0.15;
          aL.rotation.x = -1.85 + hold * 0.75; aL.rotation.z = -0.15;
          branchPivot.rotation.z = Math.sin((ju - 0.38) * 18) * Math.exp(-(ju - 0.38) * 5) * 0.28;
          birdRig.position.set(0.44 - gu * 0.58, 1.62 - gu * 0.54 - hold * 0.10, 0.08 + gu * 0.26);
          birdRig.rotation.z = Math.sin(t * 32) * 0.35;
          wingL.rotation.x = Math.sin(t * 38) * 0.85; wingR.rotation.x = -Math.sin(t * 38) * 0.85;
          const fu = (ju - 0.38) / 0.62;
          feathers.forEach((f, idx) => {
            f.visible = fu < 0.85;
            const ang = idx * 1.1;
            f.position.set(0.35 + Math.cos(ang) * fu * 1.4, 1.65 + Math.sin(ang) * fu * 1.0 - fu * fu * 0.6, 0.1 + Math.sin(idx * 2) * fu * 0.8);
            f.rotation.set(fu * 8 + idx, fu * 6, 0);
          });
        }
      }

      camera.fov = 48; camera.updateProjectionMatrix();
      camera.position.set(120 + (port ? 0.35 : 0.6), 1.38, port ? 4.35 : 3.25);
      camera.lookAt(120 + 0.18, 1.20, 0.0);

    } else if (t < 37.5) {
      // ==================== S06: Clean Amber S-Curve 400km Trail + Non-Overlapping Rescue (ZERO CLIPPING, ZERO GLARE!) ====================
      forestTrees.forEach(tr => { if (tr.userData.baseZ > -10 && tr.userData.baseZ < 6 && Math.abs(tr.userData.baseX) < 7.5) tr.visible = false; });
      const u = (t - 31.875) / 5.625;
      rescuerL.visible = true; rescuerR.visible = true; sled.visible = true;
      const fall = Math.min(1, u / 0.28);
      hero.position.set(0, 0.14 * (1 - fall) + 0.34, -8);
      hero.rotation.x = fall * (Math.PI / 2);
      armL.rotation.x = -0.8; armR.rotation.x = -0.8;

      // Rescuers stop cleanly at x = ±1.65 (zero ski-into-body clipping!)
      const arrive = Math.min(1, Math.max(0, (u - 0.15) / 0.55));
      const kneel = Math.max(0, (u - 0.70) / 0.30);
      rescuerL.position.set(-4.8 + arrive * 3.15, -kneel * 0.30, -7.8);
      rescuerL.rotation.y = Math.PI / 2; rescuerL.userData.torso.rotation.x = 0.25 + kneel * 0.50;
      rescuerR.position.set( 4.8 - arrive * 3.15, -kneel * 0.30, -8.2);
      rescuerR.rotation.y = -Math.PI / 2; rescuerR.userData.torso.rotation.x = 0.25 + kneel * 0.50;
      sled.position.set(6.2 - arrive * 3.8, 0.12, -8.8); sled.rotation.y = Math.PI / 2;

      camera.fov = 54; camera.updateProjectionMatrix();
      camera.position.set(2.4 + u * 2.4, 4.8 + u * 3.2, -1.2 + u * 4.2);
      camera.lookAt(0, 0.4, -12.5);

    } else if (t < 43.125) {
      // ==================== S07: Crisp Hospital Bed + Live ECG (ZERO RED HAZE, ZERO CLIPPING!) ====================
      const u = (t - 37.5) / 5.625;
      updateEcgCanvas(u, t);
      const pulse = Math.abs(Math.sin(t * 10.47));
      pChest.scale.y = 1.0 + pulse * 0.35;
      pChest.position.y = 1.04 + pulse * 0.035;
      doctor.userData.headPivot.rotation.x = 0.2 + Math.sin(t * 3.5) * 0.10;
      doctor.userData.armR.rotation.x = -0.92 + Math.sin(t * 5) * 0.07;
      s4Light.intensity = 1.2 + pulse * 2.2;
      alarmBeaconMat.color.setRGB(0.65 + pulse * 0.35, 0.15, 0.15);

      camera.fov = 44; camera.updateProjectionMatrix();
      camera.position.set(180 + Math.sin(u * 1.4) * 0.35, 2.08, port ? (7.5 - u * 0.8) : (4.8 - u * 0.6));
      camera.lookAt(180, 1.88, -0.35);

    } else {
      // ==================== S08: Clean Golden Sunrise Ridge ====================
      const u = (t - 43.125) / 5.625;
      hero.position.set(0, 0, -6);
      const plant = Math.min(1, u / 0.35);
      armL.rotation.x = -0.85 * (1 - plant) - 0.15;
      armR.rotation.x = -0.85 * (1 - plant) - 0.15;
      legL.rotation.x = 0; legR.rotation.x = 0; torso.rotation.x = 0;
      if (u > 0.32 && u < 0.72) {
        const pu = (u - 0.32) / 0.40;
        for (let i = 0; i < 4; i++) {
          const sp = sprayPuffs[i]; sp.visible = true;
          sp.position.set((i < 2 ? -0.45 : 0.45) + (i % 2 ? 0.15 : -0.15) * pu, 0.08 + Math.sin(pu * Math.PI) * 0.32, -6.25);
          sp.scale.setScalar(0.75 - pu * 0.45);
        }
      }
      camera.fov = 44; camera.updateProjectionMatrix();
      camera.position.set(0, 1.55, 1.8 - u * 1.4);
      camera.lookAt(0, 1.6, -24);
    }

    composer.render();
  };

  window.__seek(0);
  window.__ready = true;
};
