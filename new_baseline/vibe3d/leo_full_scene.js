// 超级士兵 No.06《独眼战神 · 里奥·马乔尔》Full 10-Shot Chronological Epic (1944.06 -> 2008)
// 56.25s exact = 10 shots × 3 bars @ 128.0 BPM (Beat 5 = 1.875s CLIMAX SNAP, Beat 9 = 3.750s SECOND ACCENT)
// Upgrades:
// - Detailed Low-Poly Character Modeling (collar, webbing cross-straps, ammo pouches, backpack, brows, nose, eyepatch, chinstrap, Brodie/Stahlhelm/beret caps, side-mag Sten SMG aligned cleanly along -Y -> forward +Z!)
// - 3-Layer Depth (Foreground framing, Midground hero action, Background sea/windmills/mountains/14-building Zwolle skyline/clouds)
// - ZERO Bloom, 100% LDR, Strict Facing & Zero Clipping!

window.buildLeoFull = function (presetName) {
  const { THREE, createVibeEngine, ProceduralTextures } = window.Vibe3D;
  const clamp01 = v => Math.max(0, Math.min(1, v));
  const easeOutExpo = t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp01(t));
  const easeOutBack = t => { const x = clamp01(t) - 1; const c1 = 1.55, c3 = c1 + 1; return 1 + c3*x*x*x + c1*x*x; };
  const easeInOutCubic = t => { t = clamp01(t); return t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2; };

  const { scene, camera, composer } = createVibeEngine(presetName, {
    fogColor: 0x263648,
    fogDensity: 0.0085,
    exposure: 1.14,
    bloom: { enabled: false, strength: 0.0, radius: 0.0, threshold: 1.0 },
  });

  const hemi = new THREE.HemisphereLight(0xc8e0f8, 0x3e4854, 1.55);
  scene.add(hemi);
  const dirLight = new THREE.DirectionalLight(0xfff0d8, 2.35);
  dirLight.position.set(-10, 22, 16);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(1024, 1024);
  dirLight.shadow.camera.left = -28; dirLight.shadow.camera.right = 28;
  dirLight.shadow.camera.top = 28; dirLight.shadow.camera.bottom = -28;
  scene.add(dirLight);

  const groundTex = ProceduralTextures.snowNoise({ rx: 10, ry: 10, pixelated: true });
  const khakiTex = ProceduralTextures.clothWeave({ base: '#786e50', thread: '#564e38', pixelated: true });
  const feldgrauTex = ProceduralTextures.clothWeave({ base: '#4e5850', thread: '#343c36', pixelated: true });
  const brickTex = ProceduralTextures.clothWeave({ base: '#a05644', thread: '#70382a', pixelated: true });

  function makeSignTex(bg, border, line1, line2, fg = '#f4f2ea') {
    const c = document.createElement('canvas'); c.width = 512; c.height = 192;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 192);
    ctx.strokeStyle = border; ctx.lineWidth = 10; ctx.strokeRect(10, 10, 492, 172);
    ctx.fillStyle = fg; ctx.font = 'bold 52px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(line1, 256, 86);
    ctx.font = 'bold 34px sans-serif'; ctx.fillStyle = border;
    ctx.fillText(line2, 256, 146);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter;
    return t;
  }

  // ==================== UPGRADED DETAILED LOW-POLY SOLDIER MODEL (LOCAL FRONT = +Z) ====================
  function makeSoldier(opts = {}) {
    const { isHero = false, isGerman = false, isBeret = false, hasPack = true } = opts;
    const root = new THREE.Group();
    const uniMat = new THREE.MeshStandardMaterial({
      color: isGerman ? 0x505a52 : (isBeret ? 0x847a58 : 0x7e7456),
      map: isGerman ? feldgrauTex : khakiTex,
      roughness: 0.85,
    });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e2228, roughness: 0.84 });
    const webMat = new THREE.MeshStandardMaterial({ color: isGerman ? 0x262420 : 0x9c8e68, roughness: 0.88 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xe0b494, roughness: 0.80 });
    const helmMat = new THREE.MeshStandardMaterial({ color: isGerman ? 0x363e3a : (isBeret ? 0x22262c : 0x4d563a), roughness: 0.72 });

    // Sculpted Torso + Collar + Cross-Straps + Ammo Pouches + Backpack
    const torso = new THREE.Group(); torso.position.y = 0.94; root.add(torso);
    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.28), uniMat);
    chest.position.y = 0.16; chest.castShadow = true; torso.add(chest);
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.42, 8), uniMat);
    skirt.position.y = -0.26; skirt.castShadow = true; torso.add(skirt);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.10, 8), uniMat);
    collar.position.y = 0.44; torso.add(collar);
    // Webbing belt & twin chest ammo pouches
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.10, 0.31), webMat);
    belt.position.y = -0.06; torso.add(belt);
    [-0.14, 0.14].forEach(px => {
      const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.08), webMat);
      pouch.position.set(px, -0.02, 0.16); torso.add(pouch);
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.48, 0.30), webMat);
      strap.position.set(px, 0.16, 0); torso.add(strap);
    });
    if (hasPack) {
      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.40, 0.18), webMat);
      pack.position.set(0, 0.14, -0.22); torso.add(pack);
    }

    // Detailed Head + Nose + Brows + Helmet/Beret + Iconic Eyepatch
    const headPivot = new THREE.Group(); headPivot.position.y = 0.64; torso.add(headPivot);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), skinMat);
    head.castShadow = true; headPivot.add(head);
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.06, 0.06), skinMat);
    nose.position.set(0, -0.01, 0.185); headPivot.add(nose);
    const browR = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.02, 0.03), darkMat);
    browR.position.set(0.07, 0.065, 0.178); headPivot.add(browR);
    const browL = browR.clone(); browL.position.x = -0.07; headPivot.add(browL);
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), darkMat);
    eyeR.position.set(0.07, 0.02, 0.176); headPivot.add(eyeR);
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), darkMat);
    eyeL.position.set(-0.07, 0.02, 0.176); headPivot.add(eyeL);

    if (isBeret) {
      const beret = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.10, 10), helmMat);
      beret.position.set(0.03, 0.14, 0); beret.rotation.z = -0.22; headPivot.add(beret);
      const badge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.03), new THREE.MeshBasicMaterial({ color: 0xf0c248 }));
      badge.position.set(-0.06, 0.15, 0.19); headPivot.add(badge);
    } else if (isGerman) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.19, 8), helmMat);
      pot.position.y = 0.11; headPivot.add(pot);
    } else {
      const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.30, 0.11, 10), helmMat);
      dish.position.y = 0.13; headPivot.add(dish);
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.175, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), helmMat);
      crown.position.y = 0.13; headPivot.add(crown);
    }

    let eyepatch = null;
    if (isHero) {
      eyepatch = new THREE.Group();
      const patch = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.088, 0.04), darkMat);
      patch.position.set(-0.075, 0.02, 0.184);
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.025, 0.39), darkMat);
      strap.position.set(0, 0.04, 0); strap.rotation.z = -0.28;
      eyepatch.add(patch, strap);
      headPivot.add(eyepatch);
    }

    function makeArm(side) {
      const sh = new THREE.Group(); sh.position.set(side * 0.29, 0.34, 0); torso.add(sh);
      const pad = new THREE.Mesh(new THREE.SphereGeometry(0.075, 6, 6), uniMat); sh.add(pad);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.052, 0.60, 6), uniMat);
      arm.position.y = -0.30; arm.castShadow = true; sh.add(arm);
      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.115, 0.115), skinMat);
      hand.position.y = -0.60; sh.add(hand);
      // Sten SMG with side magazine aligned along local -Y -> points STRAIGHT FORWARD (+Z) when arm.rotation.x = -1.52!
      const smg = new THREE.Group(); smg.position.set(0, -0.62, 0.04);
      const gunBody = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.68, 0.08), darkMat); gunBody.position.y = -0.24;
      const sideMag = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.055), darkMat); sideMag.position.set(-0.14, -0.20, 0);
      const flash = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 6), new THREE.MeshBasicMaterial({ color: 0xf4a836, transparent: true, opacity: 0 }));
      flash.rotation.x = Math.PI; flash.position.y = -0.74;
      smg.add(gunBody, sideMag, flash); smg.visible = false;
      sh.add(smg);
      sh.userData = { hand, smg, flash };
      return sh;
    }
    const armL = makeArm(-1), armR = makeArm(1);

    function makeLeg(side) {
      const hip = new THREE.Group(); hip.position.set(side * 0.13, 0.54, 0); root.add(hip);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.064, 0.52, 6), uniMat);
      leg.position.y = -0.26; leg.castShadow = true; hip.add(leg);
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.12, 0.24), darkMat);
      boot.position.set(0, -0.49, 0.05); hip.add(boot);
      return hip;
    }
    const legL = makeLeg(-1), legR = makeLeg(1);

    // Optional Twin Gold DCM Medals on Hero Chest (lit up in S10!)
    let medals = null;
    if (isHero) {
      medals = new THREE.Group();
      [-0.08, 0.02].forEach(mx => {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.02), new THREE.MeshBasicMaterial({ color: 0xc82c2c }));
        rib.position.set(mx, 0.25, 0.155);
        const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.015, 8), new THREE.MeshBasicMaterial({ color: 0xf4c442 }));
        coin.rotation.x = Math.PI / 2; coin.position.set(mx, 0.19, 0.158);
        medals.add(rib, coin);
      });
      medals.visible = false; torso.add(medals);
    }

    root.userData = { torso, headPivot, armL, armR, legL, legR, eyepatch, medals };
    return root;
  }

  function makeDutchHouse(w = 3.2, h = 5.4, d = 3.6, tint = 0xa65846) {
    const g = new THREE.Group();
    const bMat = new THREE.MeshStandardMaterial({ color: tint, map: brickTex, roughness: 0.88 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xdcd4c0, roughness: 0.85 });
    const winMat = new THREE.MeshStandardMaterial({ color: 0x1a222c, roughness: 0.4 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bMat); body.position.y = h / 2; body.castShadow = true; g.add(body);
    const g1 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 0.75, d * 0.96), bMat); g1.position.y = h + 0.37; g.add(g1);
    const g2 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.42, 0.65, d * 0.92), bMat); g2.position.y = h + 1.05; g.add(g2);
    for (let row = 0; row < 2; row++) {
      for (let col = -1; col <= 1; col += 2) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.85, 0.08), winMat);
        win.position.set(col * w * 0.25, 1.9 + row * 1.8, d / 2 + 0.03); g.add(win);
      }
    }
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.55, 0.08), new THREE.MeshStandardMaterial({ color: 0x3b281c }));
    door.position.set(0, 0.78, d / 2 + 0.03); g.add(door);
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, 0.14, d + 0.14), trimMat); cornice.position.y = h; g.add(cornice);
    return g;
  }

  function makeSassenpoort() {
    const g = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x945c48, map: brickTex, roughness: 0.88 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x2c4054, roughness: 0.75 });
    const leftP = new THREE.Mesh(new THREE.BoxGeometry(1.8, 5.2, 2.2), stoneMat); leftP.position.set(-2.2, 2.6, 0); g.add(leftP);
    const rightP = new THREE.Mesh(new THREE.BoxGeometry(1.8, 5.2, 2.2), stoneMat); rightP.position.set(2.2, 2.6, 0); g.add(rightP);
    const archTop = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.2, 2.2), stoneMat); archTop.position.set(0, 4.4, 0); g.add(archTop);
    [-2.2, 2.2].forEach(tx => { const sp = new THREE.Mesh(new THREE.ConeGeometry(1.2, 3.0, 8), roofMat); sp.position.set(tx, 6.7, 0); g.add(sp); });
    const cSp = new THREE.Mesh(new THREE.ConeGeometry(0.85, 2.6, 8), roofMat); cSp.position.set(0, 6.8, 0); g.add(cSp);
    return g;
  }

  function makeCannon() {
    const g = new THREE.Group();
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x424e3c, roughness: 0.72 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1e2226, roughness: 0.9 });
    [-0.65, 0.65].forEach(wx => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.16, 12), wheelMat); w.rotation.z = Math.PI / 2; w.position.set(wx, 0.45, 0); g.add(w); });
    const axle = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, 0.25), metalMat); axle.position.y = 0.45; g.add(axle);
    const barrelPivot = new THREE.Group(); barrelPivot.position.set(0, 0.65, 0); g.add(barrelPivot);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 2.7, 10), metalMat); barrel.rotation.x = Math.PI / 2; barrel.position.z = -1.15; barrelPivot.add(barrel);
    const shield = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.95, 0.08), metalMat); shield.position.set(0, 0.15, -0.35); barrelPivot.add(shield);
    g.userData = { barrelPivot };
    return g;
  }

  function makeSmokeColumn(count = 6) {
    const g = new THREE.Group();
    const sMat = new THREE.MeshStandardMaterial({ color: 0x262b32, roughness: 0.95 });
    for (let i = 0; i < count; i++) {
      const p = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55 + i * 0.16, 0), sMat);
      p.position.set(Math.sin(i) * 0.4, 1.0 + i * 1.15, Math.cos(i) * 0.3); g.add(p);
    }
    return g;
  }

  function makeBgHills(parent, zPos, color = 0x2a3a4a) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.95 });
    [[-16, -2, 10, 8], [-4, -1.5, 12, 10], [8, -2, 11, 9], [20, -2, 10, 7]].forEach(([x, y, r, h], i) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), m);
      cone.position.set(x, y + h / 2 - 2, zPos); cone.rotation.y = i; parent.add(cone);
    });
  }

  // ==================== STAGE 0 (x=-50): S01 EPIC D-DAY WIDE ORBIT -> EXPLOSIVE HALFTRACK RAID & ENIGMA CAPTURE! ====================
  const st0 = new THREE.Group(); st0.position.set(-50, 0, 0); scene.add(st0);
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(110, 110), new THREE.MeshStandardMaterial({ color: 0xa69472, map: groundTex, roughness: 0.92 }));
  sand.rotation.x = -Math.PI / 2; sand.receiveShadow = true; st0.add(sand);
  // English Channel + 4 Higgins Landing Crafts + 3 War Smoke Columns + Concrete Beach Bunkers!
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(130, 55), new THREE.MeshStandardMaterial({ color: 0x284e6e, roughness: 0.55 }));
  sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.03, -30); st0.add(sea);
  [[-12, -18], [-4, -22], [6, -20], [14, -24]].forEach(([lx, lz]) => {
    const boat = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.1, 5.2), new THREE.MeshStandardMaterial({ color: 0x5c646c }));
    boat.position.set(lx, 0.55, lz); st0.add(boat);
  });
  [[-9, -12], [8, -15], [-2, -20]].forEach(([sx, sz]) => { const sm = makeSmokeColumn(7); sm.position.set(sx, 0, sz); st0.add(sm); });
  // Concrete German beach bunker firing tracers!
  const bunker = new THREE.Mesh(new THREE.BoxGeometry(6.5, 2.8, 4.2), new THREE.MeshStandardMaterial({ color: 0x6c6e68, roughness: 0.92 }));
  bunker.position.set(-9.5, 1.4, 6.5); bunker.rotation.y = 0.45; st0.add(bunker);
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x383e44, roughness: 0.8 });
  [[-3.6, 3.8], [3.8, 3.2], [-5.2, -5.5], [5.4, -6.0], [-8.2, -2.0], [8.5, 1.5], [0.5, -10.5]].forEach(([hx, hz]) => {
    const hh = new THREE.Group(); hh.position.set(hx, 0.65, hz);
    for (let a = 0; a < 3; a++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.75, 0.14), steelMat);
      bar.rotation.set(a === 0 ? 0.7 : -0.7, a * 1.1, a === 1 ? 0.7 : -0.7); hh.add(bar);
    }
    st0.add(hh);
  });
  // Detailed German Hanomag Halftrack + Blown-Off Rear Hatch Door + Crewman + Flying Blast Debris!
  const halftrack = new THREE.Group(); halftrack.position.set(0.4, 0, -2.2); halftrack.rotation.y = -0.35; st0.add(halftrack);
  const htBody = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.25, 4.4), new THREE.MeshStandardMaterial({ color: 0x4c524a, roughness: 0.82 }));
  htBody.position.y = 0.95; halftrack.add(htBody);
  const htCab = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.65, 1.6), new THREE.MeshStandardMaterial({ color: 0x3c423a }));
  htCab.position.set(0, 1.72, -1.1); halftrack.add(htCab);
  [-1.12, 1.12].forEach(tx => { const trk = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.6, 2.9), new THREE.MeshStandardMaterial({ color: 0x202226 })); trk.position.set(tx, 0.35, -0.5); halftrack.add(trk); });
  const htHatch = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.05, 0.14), new THREE.MeshStandardMaterial({ color: 0x3a4038 }));
  htHatch.position.set(0.9, 1.1, -0.1); st0.add(htHatch);
  const s0Blast = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 0), new THREE.MeshBasicMaterial({ color: 0xe87c24, transparent: true, opacity: 0 }));
  s0Blast.position.set(0.8, 1.4, -0.6); st0.add(s0Blast);
  const s0Debris = [];
  for (let i = 0; i < 12; i++) {
    const d = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x363430 : 0xa69472 }));
    const ang = (i / 12) * Math.PI * 2;
    d.userData = { vx: Math.cos(ang) * (2.2 + i % 3), vy: 4.2 + (i % 4), vz: Math.sin(ang) * (2.2 + i % 3) };
    d.visible = false; st0.add(d); s0Debris.push(d);
  }
  const s0Tracers = [];
  for (let i = 0; i < 6; i++) {
    const tr = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 2.6), new THREE.MeshBasicMaterial({ color: i < 3 ? 0xe84c38 : 0xf4b638 }));
    tr.visible = false; st0.add(tr); s0Tracers.push(tr);
  }
  const codeBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.96, 0.56, 0.60),
    new THREE.MeshBasicMaterial({ map: makeSignTex('#24201c', '#f2c444', 'ENIGMA', 'SECRET CODES') })
  );
  codeBox.position.set(0.4, 1.85, -2.2); st0.add(codeBox);
  const s0Hero = makeSoldier({ isHero: true }); s0Hero.userData.eyepatch.visible = false;
  s0Hero.userData.armR.userData.smg.visible = true; st0.add(s0Hero);

  // ==================== STAGE 1 (x=0): S02 NORMANDY — PHOSPHORUS GRENADE -> EYEPATCH SNAPS ON! ====================
  const st1 = new THREE.Group(); scene.add(st1);
  const s1Ground = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), new THREE.MeshStandardMaterial({ color: 0x526450, map: groundTex, roughness: 0.9 }));
  s1Ground.rotation.x = -Math.PI / 2; st1.add(s1Ground);
  makeBgHills(st1, -16, 0x28362e);
  const s1Smoke = makeSmokeColumn(6); s1Smoke.position.set(-2.5, 0, -6); st1.add(s1Smoke);
  // Normandy hedgerow wall & 3 SS patrol soldiers in background!
  const hedge = new THREE.Mesh(new THREE.BoxGeometry(14, 1.8, 1.4), new THREE.MeshStandardMaterial({ color: 0x30482e, roughness: 0.95 }));
  hedge.position.set(0, 0.9, -4.5); st1.add(hedge);
  const s1SS = [];
  [-2.2, 0.4, 2.5].forEach(sx => { const ss = makeSoldier({ isGerman: true }); ss.position.set(sx, 0, -3.2); st1.add(ss); s1SS.push(ss); });
  const s1Hero = makeSoldier({ isHero: true }); st1.add(s1Hero);
  const s1Grenade = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshStandardMaterial({ color: 0x3c4832 })); st1.add(s1Grenade);
  const s1Burst = new THREE.Mesh(new THREE.DodecahedronGeometry(0.35, 0), new THREE.MeshBasicMaterial({ color: 0xe88a32, transparent: true, opacity: 0 }));
  s1Burst.position.set(-0.55, 1.45, 0.95); st1.add(s1Burst);

  // ==================== STAGE 2 (x=50): S03 SCHELDT DIKE — 24-SOLDIER GERMAN SURRENDER COLUMN + DUTCH WINDMILL! ====================
  const st2 = new THREE.Group(); st2.position.set(50, 0, 0); scene.add(st2);
  const s2Road = new THREE.Mesh(new THREE.PlaneGeometry(60, 140), new THREE.MeshStandardMaterial({ color: 0x566452, map: groundTex, roughness: 0.9 }));
  s2Road.rotation.x = -Math.PI / 2; st2.add(s2Road);
  const s2Path = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 140), new THREE.MeshStandardMaterial({ color: 0x5e5446, roughness: 0.92 }));
  s2Path.rotation.x = -Math.PI / 2; s2Path.position.y = 0.02; st2.add(s2Path);
  for (let i = 0; i < 28; i++) {
    const pz = 18 - i * 3.0;
    [-3.1, 3.1].forEach(px => { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.25, 6), new THREE.MeshStandardMaterial({ color: 0x4a3424 })); post.position.set(px, 0.62, pz); st2.add(post); });
  }
  // Distant Dutch Windmill silhouette in background!
  const mill = new THREE.Group(); mill.position.set(8.5, 0, -24);
  const mTower = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.6, 6.5, 8), new THREE.MeshStandardMaterial({ color: 0x7c503e })); mTower.position.y = 3.25; mill.add(mTower);
  const mBlades = new THREE.Group(); mBlades.position.set(0, 5.2, 1.1);
  [0, Math.PI / 2].forEach(a => { const bl = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5.8, 0.08), new THREE.MeshStandardMaterial({ color: 0xd8d0be })); bl.rotation.z = a; mBlades.add(bl); });
  mill.add(mBlades); st2.add(mill);
  const s2Smoke = makeSmokeColumn(6); s2Smoke.position.set(-7.0, 0, -16); st2.add(s2Smoke);
  const s2Hero = makeSoldier({ isHero: true }); s2Hero.userData.armR.userData.smg.visible = true; st2.add(s2Hero);
  const s2Germans = [];
  for (let i = 0; i < 24; i++) {
    const g = makeSoldier({ isGerman: true });
    g.position.set(((i % 3) - 1) * 1.15, 0, -2.5 - Math.floor(i / 3) * 1.55);
    g.userData.baseZ = g.position.z; st2.add(g); s2Germans.push(g);
  }
  const s2Tracers = [];
  for (let i = 0; i < 4; i++) { const tr = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 2.2), new THREE.MeshBasicMaterial({ color: 0xf4a836 })); tr.visible = false; st2.add(tr); s2Tracers.push(tr); }

  // ==================== STAGE 2B (x=78): S04 REFUSING MONTGOMERY'S MEDAL! ====================
  const st2b = new THREE.Group(); st2b.position.set(78, 0, 0); scene.add(st2b);
  const s2bGround = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0x5c6854, map: groundTex, roughness: 0.9 }));
  s2bGround.rotation.x = -Math.PI / 2; st2b.add(s2bGround);
  makeBgHills(st2b, -18, 0x324038);
  // Stone Ceremonial Podium + Fluttering Red/Blue Flags + 10 Allied Parade Soldiers!
  const podium = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.35, 3.2), new THREE.MeshStandardMaterial({ color: 0x8a8880, roughness: 0.88 }));
  podium.position.set(0, 0.175, 0); st2b.add(podium);
  [-2.6, 2.6].forEach((fx, fi) => {
    const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 4.2, 6), new THREE.MeshStandardMaterial({ color: 0x30343a }));
    fp.position.set(fx, 2.1, -1.5); st2b.add(fp);
    const flg = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.72, 0.05), new THREE.MeshStandardMaterial({ color: fi === 0 ? 0xb82e2a : 0x244c8a }));
    flg.position.set(fx + 0.62, 3.7, -1.5); st2b.add(flg);
  });
  for (let i = 0; i < 10; i++) {
    const ps = makeSoldier({ isHero: false, hasPack: false });
    ps.position.set(-4.5 + (i % 5) * 2.2, 0, -4.5 - Math.floor(i / 5) * 1.8); st2b.add(ps);
  }
  // Montgomery in beret holding golden DCM medal box!
  const monty = makeSoldier({ isBeret: true, hasPack: false });
  monty.position.set(-0.9, 0, 0); monty.rotation.y = Math.PI / 2; st2b.add(monty);
  const medalBox = new THREE.Group();
  const mCase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.10, 0.24), new THREE.MeshStandardMaterial({ color: 0x8a1e24 }));
  const mGold = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 10), new THREE.MeshBasicMaterial({ color: 0xf4c442 }));
  mGold.position.y = 0.06; medalBox.add(mCase, mGold);
  medalBox.position.set(-0.22, 1.18, 0); st2b.add(medalBox);
  const s2bHero = makeSoldier({ isHero: true });
  s2bHero.position.set(0.85, 0, 0); s2bHero.rotation.y = -Math.PI / 2; st2b.add(s2bHero);

  // ==================== STAGE 3 (x=115): S05 ARMORED CARRIER HITS LANDMINE -> LEO GETS UP! ====================
  const st3 = new THREE.Group(); st3.position.set(115, 0, 0); scene.add(st3);
  const s3Ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 100), new THREE.MeshStandardMaterial({ color: 0x6c6656, map: groundTex, roughness: 0.92 }));
  s3Ground.rotation.x = -Math.PI / 2; st3.add(s3Ground);
  makeBgHills(st3, -24, 0x383e3a);
  for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.8, 0.45), new THREE.MeshStandardMaterial({ color: 0x7a7870 })); m.position.set(i % 2 === 0 ? -3.4 : 3.4, 0.4, 10 - i * 3.5); st3.add(m); }
  const carrier = new THREE.Group(); st3.add(carrier);
  const cHull = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.85, 3.2), new THREE.MeshStandardMaterial({ color: 0x4c543c, roughness: 0.8 })); cHull.position.y = 0.65; carrier.add(cHull);
  [-1.05, 1.05].forEach(tx => { const trk = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.55, 3.0), new THREE.MeshStandardMaterial({ color: 0x202226 })); trk.position.set(tx, 0.28, 0); carrier.add(trk); });
  const s3Mine = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.40, 0.14, 10), new THREE.MeshStandardMaterial({ color: 0xc23426 })); s3Mine.position.set(0, 0.07, -1.5); st3.add(s3Mine);
  const s3Crater = new THREE.Mesh(new THREE.CircleGeometry(1.7, 14), new THREE.MeshBasicMaterial({ color: 0x181614 })); s3Crater.rotation.x = -Math.PI / 2; s3Crater.position.set(0, 0.03, -1.5); s3Crater.visible = false; st3.add(s3Crater);
  const s3Hero = makeSoldier({ isHero: true }); st3.add(s3Hero);
  const s3Debris = [];
  for (let i = 0; i < 16; i++) {
    const d = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x2e2822 : 0x5c5244 }));
    const ang = (i / 16) * Math.PI * 2; d.userData = { vx: Math.cos(ang) * (2.5 + i % 3), vy: 4.5 + (i % 4), vz: Math.sin(ang) * (2.5 + i % 3) };
    d.visible = false; st3.add(d); s3Debris.push(d);
  }

  // ==================== STAGE 4 (x=165): S06 & S08 — 6 ALLIED CANNONS + ZWOLLE SKYLINE! ====================
  const st4 = new THREE.Group(); st4.position.set(165, 0, 0); scene.add(st4);
  const s4Ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 110), new THREE.MeshStandardMaterial({ color: 0x4e624e, map: groundTex, roughness: 0.9 }));
  s4Ground.rotation.x = -Math.PI / 2; st4.add(s4Ground);
  const cannons = [];
  [[-4.4, 2.2], [-2.2, 2.2], [0, 2.2], [2.2, 2.2], [4.4, 2.2], [-1.1, 4.4]].forEach(([cx, cz]) => {
    const c = makeCannon(); c.position.set(cx, 0, cz); st4.add(c); cannons.push(c);
    const crew = makeSoldier({ isHero: false }); crew.position.set(cx + 0.85, 0, cz + 0.6); crew.rotation.y = Math.PI; st4.add(crew);
  });
  const distantGate = makeSassenpoort(); distantGate.position.set(0, 0, -14); st4.add(distantGate);
  [[-5.2, -15, 4.8], [5.2, -15, 4.8], [-8.8, -17, 5.6], [8.8, -17, 5.4], [-3.2, -21, 6.2], [3.5, -21, 6.0]].forEach(([hx, hz, hh], i) => {
    const h = makeDutchHouse(3.1, hh, 3.2, i % 2 === 0 ? 0xa65846 : 0x8c4e3e); h.position.set(hx, 0, hz); st4.add(h);
  });
  const spireBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 8.5, 2.6), new THREE.MeshStandardMaterial({ color: 0x8e5644, map: brickTex })); spireBase.position.set(-4.5, 4.25, -26); st4.add(spireBase);
  const spireTop = new THREE.Mesh(new THREE.ConeGeometry(1.7, 5.2, 6), new THREE.MeshStandardMaterial({ color: 0x2c4254 })); spireTop.position.set(-4.5, 11.1, -26); st4.add(spireTop);
  const s4Smoke = makeSmokeColumn(6); s4Smoke.position.set(5.5, 0, -24); st4.add(s4Smoke);
  const s4Hero = makeSoldier({ isHero: true }); st4.add(s4Hero);

  // ==================== STAGE 5 (x=220): S07 FIERCE ZWOLLE STREET ASSAULT + BURNING GESTAPO HQ! ====================
  const st5 = new THREE.Group(); st5.position.set(220, 0, 0); scene.add(st5);
  const s5Street = new THREE.Mesh(new THREE.PlaneGeometry(16, 120), new THREE.MeshStandardMaterial({ color: 0x606874, map: groundTex, roughness: 0.88 }));
  s5Street.rotation.x = -Math.PI / 2; st5.add(s5Street);
  for (let i = 0; i < 12; i++) {
    const hz = 10 - i * 4.8;
    const hL = makeDutchHouse(3.2, 5.2 + (i % 2) * 0.9, 3.8, i % 2 === 0 ? 0xa65846 : 0x8a4e3e); hL.position.set(-4.8, 0, hz); hL.rotation.y = Math.PI / 2; st5.add(hL);
    const hR = makeDutchHouse(3.2, 5.0 + ((i + 1) % 2) * 1.1, 3.8, i % 2 === 0 ? 0x945c48 : 0xaa604a); hR.position.set(4.8, 0, hz); hR.rotation.y = -Math.PI / 2; st5.add(hR);
  }
  // Gestapo HQ at the end of the battle street (z = -28) bursting into flames on Beat 5!
  const hqEnd = makeDutchHouse(6.2, 6.2, 4.2, 0x8a4e40); hqEnd.position.set(0, 0, -28); st5.add(hqEnd);
  const hqSign = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.2), new THREE.MeshBasicMaterial({ map: makeSignTex('#1e2228', '#d84038', 'GESTAPO HQ', 'ZWOLLE 1945') }));
  hqSign.position.set(0, 4.6, -25.85); st5.add(hqSign);
  const s5Flames = [];
  for (let i = 0; i < 8; i++) {
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.5, 6), new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xe86c24 : 0xf4b238 }));
    fl.position.set(-1.6 + (i % 4) * 1.05, 1.4 + Math.floor(i / 4) * 1.1, -25.6); fl.visible = false; st5.add(fl); s5Flames.push(fl);
  }
  const s5Smoke = makeSmokeColumn(7); s5Smoke.position.set(0, 5.0, -27); s5Smoke.visible = false; st5.add(s5Smoke);
  const s5Barricade = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.95, 0.85), new THREE.MeshStandardMaterial({ color: 0x8a7c60 }));
  s5Barricade.position.set(-1.2, 0.48, -11); st5.add(s5Barricade);
  const s5Hero = makeSoldier({ isHero: true });
  s5Hero.userData.armL.userData.smg.visible = true; s5Hero.userData.armR.userData.smg.visible = true; st5.add(s5Hero);
  const s5Germans = [];
  for (let i = 0; i < 8; i++) {
    const g = makeSoldier({ isGerman: true });
    g.position.set(-2.0 + (i % 4) * 1.3, 0, -16 - Math.floor(i / 4) * 4); st5.add(g); s5Germans.push(g);
  }
  const s5Tracers = [];
  for (let i = 0; i < 8; i++) {
    const tr = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.065, 2.4), new THREE.MeshBasicMaterial({ color: i < 4 ? 0xf4b638 : 0xe84c38 }));
    tr.visible = false; st5.add(tr); s5Tracers.push(tr);
  }

  // ==================== STAGE 6 (x=275): S09 1951 HILL 355 NIGHT RIDGE DEFENSE (SECOND DCM!) ====================
  const st6 = new THREE.Group(); st6.position.set(275, 0, 0); scene.add(st6);
  const s6Hill = new THREE.Mesh(new THREE.PlaneGeometry(80, 90), new THREE.MeshStandardMaterial({ color: 0xbcd0e2, map: groundTex, roughness: 0.88 }));
  s6Hill.rotation.x = -Math.PI / 2; st6.add(s6Hill);
  makeBgHills(st6, -26, 0x485a6c);
  // Snow-dusted stone ridge breastwork
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x4a525a, roughness: 0.92 });
  for (let i = 0; i < 9; i++) {
    const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65 + (i % 2) * 0.2, 0), rockMat);
    rk.position.set(-4.0 + i * 1.0, 0.45, -1.8); st6.add(rk);
  }
  // Hero calling mortar barrage on radio + 5 scout-snipers holding the snowy ridge!
  const s6Hero = makeSoldier({ isHero: true }); s6Hero.position.set(0, 0, 0.2); s6Hero.rotation.y = Math.PI; st6.add(s6Hero);
  const radio = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.16), new THREE.MeshStandardMaterial({ color: 0x2e362c }));
  radio.position.set(0.55, 0.22, -0.2); st6.add(radio);
  const s6Scouts = [];
  [[-2.8, -0.6], [-1.4, -0.8], [1.4, -0.8], [2.8, -0.6], [0.8, 0.8]].forEach(([sx, sz]) => {
    const sc = makeSoldier({ isHero: false }); sc.position.set(sx, 0, sz); sc.rotation.y = Math.PI;
    sc.userData.armR.userData.smg.visible = true; sc.userData.armR.rotation.x = -1.52;
    st6.add(sc); s6Scouts.push(sc);
  });
  // Mortar shell bursts erupting cleanly in front of the ridge on Beat 5!
  const s6Bursts = [];
  [[-3.0, -7.5], [0.5, -9.0], [3.2, -6.8], [-1.2, -11.0]].forEach(([bx, bz]) => {
    const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 0), new THREE.MeshBasicMaterial({ color: 0xe87828, transparent: true, opacity: 0 }));
    b.position.set(bx, 0.9, bz); st6.add(b); s6Bursts.push(b);
  });
  const s6Tracers = [];
  for (let i = 0; i < 6; i++) {
    const tr = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 2.2), new THREE.MeshBasicMaterial({ color: 0xf4b638 }));
    tr.visible = false; st6.add(tr); s6Tracers.push(tr);
  }

  // ==================== STAGE 7 (x=335): S10 30 YEARS QUIET -> ZWOLLE STREET SIGN + TWIN DCM MEDALS! ====================
  const st7 = new THREE.Group(); st7.position.set(335, 0, 0); scene.add(st7);
  const s7Floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 70), new THREE.MeshStandardMaterial({ color: 0x6c727c, map: groundTex, roughness: 0.9 }));
  s7Floor.rotation.x = -Math.PI / 2; st7.add(s7Floor);
  const s7Gate = makeSassenpoort(); s7Gate.position.set(0, 0, -10); st7.add(s7Gate);
  [[-5.2, -11, 4.8], [5.2, -11, 4.8]].forEach(([hx, hz, hh]) => { const h = makeDutchHouse(3.0, hh, 3.2, 0x9c5442); h.position.set(hx, 0, hz); st7.add(h); });
  const s7Hero = makeSoldier({ isHero: true, hasPack: false }); s7Hero.position.set(-0.92, 0, 0.35); s7Hero.rotation.y = 0.18;
  s7Hero.userData.medals.visible = true; st7.add(s7Hero);
  const signPost = new THREE.Group(); signPost.position.set(0.45, 0, -0.5); st7.add(signPost);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.5, 8), new THREE.MeshStandardMaterial({ color: 0x262c34 })); pole.position.y = 1.25; signPost.add(pole);
  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.74, 0.08), new THREE.MeshBasicMaterial({ map: makeSignTex('#163c78', '#f2f6fc', 'LÉO MAJORLAAN', 'DCM ×2 · 1921-2008') }));
  signBoard.position.set(0, 2.25, 0.09); signPost.add(signBoard);
  const s7Sun = new THREE.Mesh(new THREE.SphereGeometry(2.8, 20, 20), new THREE.MeshBasicMaterial({ color: 0xf4c268 })); s7Sun.position.set(-4, 8.5, -28); st7.add(s7Sun);

  // ==================== 10 SHOTS × 5.625s = 56.25s EXACT @ 128.0 BPM ====================
  const SUBS = [
    [0.000,  5.625, '1944.06.06', '诺曼底当天，他单人缴获德军密码装甲车'],
    [5.625, 11.250, '1944年6月',  '几天后左眼被炸瞎，他戴上眼罩拒绝退役'],
    [11.250, 16.875, '1944年秋',  '孤身潜入斯海尔德敌营，一人押回93名德军'],
    [16.875, 22.500, '1944年末',  '部队要颁勋章，他竟嫌蒙哥马利无能拒领'],
    [22.500, 28.125, '1945年2月', '装甲车触雷炸断脊背，他咬牙重返前线'],
    [28.125, 33.750, '1945.04.13', '盟军6门重炮瞄准兹沃勒，天亮就要夷平全城'],
    [33.750, 39.375, '孤身入城',  '挚友战死，他双枪狂扫烧毁总部吓退驻军'],
    [39.375, 45.000, '凌晨4:30',  '凌晨走出城门拦下炮击，救下5万荷兰市民'],
    [45.000, 50.625, '1951年11月', '1951年率18人夜袭高地守三天，再夺DCM勋章'],
    [50.625, 56.250, '1921–2008', '战后瞒了家人30年，兹沃勒至今以他命名街道'],
  ];

  const subEl = document.getElementById('sub');
  const dateEl = document.getElementById('date');
  const cutVeil = document.getElementById('cut-veil');

  window.__seek = (t) => {
    const idx = Math.min(9, Math.floor(t / 5.625));
    const lt = t - idx * 5.625;
    const u = clamp01(lt / 5.625);

    if (subEl) subEl.textContent = SUBS[idx][3];
    if (dateEl) dateEl.textContent = SUBS[idx][2];
    if (cutVeil) {
      let vOp = 0;
      for (let k = 1; k < 10; k++) {
        const d = Math.abs(t - k * 5.625);
        if (d < 0.08) vOp = Math.max(vOp, (1 - d / 0.08) * 0.68);
      }
      cutVeil.style.opacity = vOp.toFixed(3);
    }

    if (idx === 9) scene.fog.color.setHex(0x4e404c);
    else if (idx === 7) scene.fog.color.setHex(0x364458);
    else if (idx === 8) scene.fog.color.setHex(0x1e2c3e);
    else if (idx === 0) scene.fog.color.setHex(0x3a4a5a);
    else scene.fog.color.setHex(0x263648);
    scene.background.copy(scene.fog.color);

    if (idx === 0) {
      // S01: EPIC D-DAY WIDE AERIAL ORBIT SWOOPING DOWN -> BEAT 5 EXPLOSIVE HATCH BREACH & ENIGMA GRAB!
      const runU = easeInOutCubic(clamp01(lt / 1.875));
      s0Hero.position.set(-1.4 + runU * 1.7, runU > 0.82 ? (runU - 0.82) * 3.5 : 0, 4.6 - runU * 5.6);
      s0Hero.rotation.y = Math.PI - 0.25;
      const ph = lt * 13;
      s0Hero.userData.legL.rotation.x = lt < 1.875 ? Math.sin(ph) * 0.6 : 0;
      s0Hero.userData.legR.rotation.x = lt < 1.875 ? -Math.sin(ph) * 0.6 : 0;
      // Beach battle crossfire tracers zipping continuously!
      s0Tracers.forEach((tr, k) => {
        const sub = (lt * 3.8 + k * 0.2) % 1.0; tr.visible = sub < 0.7;
        tr.position.set(-8.5 + sub * 16.0, 1.6 + (k % 3) * 0.5 - sub * 0.8, 5.5 - k * 2.4 - sub * 8.0);
      });
      // BEAT 5 (1.875s): EXPLOSIVE HATCH BREACH + FLYING HATCH DOOR + 12 DEBRIS CHUNKS + ENIGMA GRAB!
      const bT = lt - 1.875;
      const grabU = easeOutBack(clamp01(bT / 0.45));
      let shake = 0;
      if (bT < 0) {
        htHatch.position.set(0.9, 1.05, -0.1); htHatch.rotation.set(0, -0.35, 0);
        s0Blast.material.opacity = 0; s0Debris.forEach(d => { d.visible = false; });
        s0Hero.userData.armR.rotation.x = -1.52;
        s0Hero.userData.armR.userData.flash.material.opacity = (lt % 0.35 < 0.14) ? 0.92 : 0;
        codeBox.position.set(0.4, 1.72, -2.2);
      } else {
        const bu = clamp01(bT / 0.55);
        s0Blast.material.opacity = (1 - bu) * 0.92;
        s0Blast.scale.setScalar(0.4 + easeOutExpo(bu) * 1.45);
        if (bT < 0.30) shake = Math.sin(bT * 95) * 0.22 * (1 - bT / 0.30);
        // Blown-off rear hatch door helicoptering through the air!
        const hu = clamp01(bT / 1.2);
        htHatch.position.set(0.9 + hu * 3.6, Math.max(0.15, 1.05 + 4.8 * hu - 4.6 * hu * hu), -0.1 + hu * 2.8);
        htHatch.rotation.set(hu * 11, hu * 7, hu * 5);
        s0Debris.forEach((d, k) => {
          const dy = 0.8 + d.userData.vy * bT - 5.2 * bT * bT;
          d.visible = dy > 0.08;
          if (d.visible) { d.position.set(0.8 + d.userData.vx * bT, dy, -0.6 + d.userData.vz * bT); d.rotation.set(bT * 9 + k, bT * 6, 0); }
        });
        s0Hero.userData.armR.userData.flash.material.opacity = 0;
        s0Hero.userData.armR.rotation.x = -2.4 * grabU;
        s0Hero.userData.armL.rotation.x = -2.1 * grabU;
        codeBox.position.set(0.4, 1.72 + grabU * 0.42, -2.1 + grabU * 0.65);
        codeBox.rotation.y = grabU * 0.45;
      }
      // SWEEPING 105-DEGREE WIDE AERIAL ORBIT -> TIGHT LOW-ANGLE CLOSE-UP ON BEAT 5!
      const swoop = easeInOutCubic(clamp01(lt / 2.2));
      const ang = -1.15 + swoop * 1.45; // sweeps dramatically around Juno Beach!
      const rad = 18.5 * (1 - swoop) + 6.2 * swoop;
      const camY = 11.2 * (1 - swoop) + 2.35 * swoop;
      camera.fov = 58 - swoop * 10; camera.updateProjectionMatrix();
      camera.position.set(-50 + 0.4 + Math.sin(ang) * rad + shake, camY + shake * 0.5, -2.2 + Math.cos(ang) * rad);
      camera.lookAt(-50 + 0.4, 1.55 + (1 - swoop) * 0.6, -2.2);

    } else if (idx === 1) {
      // S02: Normandy Phosphorus Grenade -> Beat 5 Eyepatch SNAPS On!
      const { armL, armR, headPivot, eyepatch } = s1Hero.userData;
      s1Hero.rotation.y = 0;
      let shakeX = 0, fov = 42;
      if (lt < 1.875) {
        eyepatch.visible = false;
        const gu = clamp01(lt / 0.94);
        s1Grenade.visible = lt < 0.94;
        s1Grenade.position.set(-1.8 + gu * 1.25, 1.1 + Math.sin(gu * Math.PI) * 1.1, 2.2 - gu * 1.25);
        const bu = clamp01((lt - 0.94) / 0.55);
        s1Burst.material.opacity = lt >= 0.94 ? (1 - bu) * 0.9 : 0;
        s1Burst.scale.setScalar(0.5 + easeOutExpo(bu) * 2.2);
        if (lt >= 0.94 && lt < 1.35) shakeX = Math.sin(lt * 90) * 0.14 * (1 - bu);
        headPivot.rotation.y = lt >= 0.94 ? -0.35 * (1 - bu) : 0;
        armL.rotation.x = lt >= 0.94 ? -1.4 * easeOutExpo(bu) : -0.2;
        armR.rotation.x = -0.2; armR.userData.smg.visible = false;
      } else {
        s1Grenade.visible = false; s1Burst.material.opacity = 0;
        const su = clamp01((lt - 1.875) / 0.35);
        eyepatch.visible = true; eyepatch.scale.setScalar(0.2 + 0.8 * easeOutBack(su));
        fov = 42 - easeOutExpo(su) * 5;
        if (lt < 2.15) shakeX = Math.sin(lt * 85) * 0.08;
        headPivot.rotation.y = 0.16 * easeOutExpo(su);
        armL.rotation.x = -1.6 * (1 - easeOutExpo(clamp01((lt - 2.3) / 0.6)));
        const r9 = easeOutBack(clamp01((lt - 3.75) / 0.38));
        armR.userData.smg.visible = lt >= 3.75; armR.rotation.x = -1.52 * r9;
      }
      const orbA = -0.35 + easeInOutCubic(u) * 0.72;
      const orbR = 3.15 - easeOutExpo(clamp01((lt - 1.875) / 0.5)) * 0.55;
      camera.fov = fov; camera.updateProjectionMatrix();
      camera.position.set(Math.sin(orbA) * orbR + shakeX, 1.58, Math.cos(orbA) * orbR);
      camera.lookAt(0, 1.48, 0);

    } else if (idx === 2) {
      // S03: Scheldt Dike Road — 24 Germans Surrender & March + Spinning Dutch Windmill!
      mBlades.rotation.z = t * 0.8;
      const sprintZ = 9.0 - easeInOutCubic(u) * 14.0;
      s2Hero.position.set(-1.6, 0, sprintZ); s2Hero.rotation.y = Math.PI - 0.18;
      const ph = lt * 9.5;
      s2Hero.userData.legL.rotation.x = Math.sin(ph) * 0.55; s2Hero.userData.legR.rotation.x = -Math.sin(ph) * 0.55;
      s2Hero.userData.armR.rotation.x = -1.52; s2Hero.userData.armL.rotation.x = Math.sin(ph) * 0.5;
      let firing = false;
      s2Tracers.forEach((tr, k) => {
        const dt = lt - (1.875 + k * 0.46875);
        tr.visible = dt >= 0 && dt < 0.26;
        if (tr.visible) { firing = true; tr.position.set(-1.35 + (dt / 0.26) * 0.8, 1.22, sprintZ - 1.2 - (dt / 0.26) * 9.5); }
      });
      s2Hero.userData.armR.userData.flash.material.opacity = firing ? 0.92 : 0;
      const surU = easeOutBack(clamp01((lt - 2.34) / 0.32));
      const march = easeInOutCubic(clamp01((lt - 2.95) / 2.6));
      s2Germans.forEach((g, k) => {
        g.position.z = g.userData.baseZ - march * 7.5;
        g.rotation.y = march > 0.05 ? Math.PI : 0;
        g.userData.armL.rotation.x = -2.95 * surU; g.userData.armR.rotation.x = -2.95 * surU;
        g.userData.legL.rotation.x = march > 0 ? Math.sin(ph + k) * 0.45 : 0;
        g.userData.legR.rotation.x = march > 0 ? -Math.sin(ph + k) * 0.45 : 0;
      });
      camera.fov = firing ? 50 : 54; camera.updateProjectionMatrix();
      camera.position.set(50 + 2.8, 3.4, sprintZ + 6.8);
      camera.lookAt(50, 1.05, sprintZ - 7.5);

    } else if (idx === 3) {
      // S04: Ceremonial Podium Over-the-Shoulder Orbit -> Beat 5 Léo Shoves Medal Box Back & Strides Toward Lens!
      monty.position.set(-0.95, 0.35, 0);
      const offerU = easeOutExpo(clamp01(lt / 1.5));
      monty.userData.armR.rotation.x = -1.35 * offerU;
      let camShake = 0;
      if (lt < 1.875) {
        medalBox.position.set(-0.22 + offerU * 0.18, 1.53, 0);
        s2bHero.position.set(0.85, 0.35, 0); s2bHero.rotation.y = -Math.PI / 2;
        s2bHero.userData.armL.rotation.x = 0; s2bHero.userData.armR.rotation.x = 0;
      } else {
        const pushU = easeOutBack(clamp01((lt - 1.875) / 0.30));
        const walkU = easeInOutCubic(clamp01((lt - 2.30) / 3.0));
        if (lt < 2.15) camShake = Math.sin(lt * 85) * 0.10;
        medalBox.position.set(-0.04 - pushU * 0.48, 1.53, 0);
        s2bHero.userData.armR.rotation.x = lt < 2.30 ? -1.52 * pushU : Math.sin(lt * 11) * 0.45;
        // Turns dramatically toward camera (+Z/+X) showing eyepatch as he walks off podium!
        s2bHero.rotation.y = -Math.PI / 2 + easeOutExpo(clamp01((lt - 2.22) / 0.35)) * (Math.PI * 0.72);
        s2bHero.position.set(0.85 + walkU * 1.4, 0.35 * (1 - clamp01(walkU * 2.5)), walkU * 2.4);
        s2bHero.userData.legL.rotation.x = walkU > 0 ? Math.sin(lt * 11) * 0.55 : 0;
        s2bHero.userData.legR.rotation.x = walkU > 0 ? -Math.sin(lt * 11) * 0.55 : 0;
      }
      const cA = -0.32 + easeInOutCubic(u) * 0.68;
      camera.fov = 46 - (lt >= 1.875 && lt < 2.3 ? 4 : 0); camera.updateProjectionMatrix();
      camera.position.set(78 + Math.sin(cA) * 4.8 + camShake, 2.05, Math.cos(cA) * 4.8);
      camera.lookAt(78 + 0.15, 1.55, 0);

    } else if (idx === 4) {
      // S05: Armored Carrier Hits Mine on Beat 5 -> Leo Gets Back Up on Beat 9!
      const blastT = lt - 1.875;
      let shake = 0;
      if (blastT < 0) {
        const approach = lt / 1.875;
        carrier.position.set(0, 0, 7.5 - approach * 9.0); carrier.rotation.set(0, 0, 0);
        s3Hero.position.set(0, 0.72, carrier.position.z + 0.5); s3Hero.rotation.set(0, Math.PI, 0);
        s3Mine.visible = true; s3Crater.visible = false; s3Debris.forEach(d => { d.visible = false; });
      } else {
        s3Mine.visible = false; s3Crater.visible = true;
        if (blastT < 0.35) shake = Math.sin(blastT * 95) * 0.25 * (1 - blastT / 0.35);
        const flip = easeOutExpo(clamp01(blastT / 0.75));
        carrier.position.set(-flip * 1.8, Math.sin(clamp01(blastT / 0.75) * Math.PI) * 1.8, -1.5 - flip * 1.2);
        carrier.rotation.set(flip * 0.6, flip * 0.5, flip * 2.2);
        s3Debris.forEach((d, k) => {
          const dy = 0.2 + d.userData.vy * blastT - 5.2 * blastT * blastT;
          d.visible = dy > 0.08;
          if (d.visible) { d.position.set(d.userData.vx * blastT, dy, -1.5 + d.userData.vz * blastT); d.rotation.set(blastT * 8 + k, blastT * 6, 0); }
        });
        if (lt < 3.75) {
          const au = clamp01(blastT / 1.15);
          s3Hero.position.set(au * 1.9, Math.sin(au * Math.PI) * 2.6 + 0.34, -1.0 + au * 1.4);
          s3Hero.rotation.set(au * (Math.PI / 2), Math.PI, -au * 0.4);
        } else {
          const riseU = easeOutBack(clamp01((lt - 3.75) / 0.55));
          const walkU = clamp01((lt - 4.3) / 1.3);
          s3Hero.position.set(1.9, 0.34 * (1 - riseU), 0.4 - walkU * 2.6);
          s3Hero.rotation.set((Math.PI / 2) * (1 - riseU), Math.PI, -0.4 * (1 - riseU));
          s3Hero.userData.legL.rotation.x = Math.sin(walkU * 14) * 0.45; s3Hero.userData.legR.rotation.x = -Math.sin(walkU * 14) * 0.45;
        }
      }
      camera.fov = 52; camera.updateProjectionMatrix();
      camera.position.set(115 + 4.4 + shake, 2.35 + shake * 0.5, 4.6 - u * 1.2);
      camera.lookAt(115 + 0.4, 1.0, -0.8);

    } else if (idx === 5) {
      // S06: 6 Allied Cannons Lock Onto Sprawling Zwolle Skyline on Beat 5!
      const aimU = easeOutBack(clamp01((lt - 1.875) / 0.42));
      cannons.forEach(c => { c.userData.barrelPivot.rotation.x = 0.05 + aimU * 0.48; });
      s4Hero.position.set(-1.8, 0, -2.5); s4Hero.rotation.y = Math.PI;
      s4Hero.userData.armL.rotation.x = 0; s4Hero.userData.armR.rotation.x = 0;
      camera.fov = 58 - aimU * 4; camera.updateProjectionMatrix();
      camera.position.set(165 + 1.2 - u * 1.4, 4.4 - u * 0.7, 9.8 - u * 2.0);
      camera.lookAt(165, 1.8, -14.0);

    } else if (idx === 6) {
      // S07: Fierce Zwolle Street Assault + Burning GESTAPO HQ + Panicked Germans Fleeing!
      const runZ = 5.0 - u * 20.0;
      const weaveX = Math.sin(lt * 3.6) * 0.95;
      s5Hero.position.set(weaveX, 0, runZ); s5Hero.rotation.y = Math.PI;
      const ph = lt * 14.5;
      s5Hero.userData.legL.rotation.x = Math.sin(ph) * 0.65; s5Hero.userData.legR.rotation.x = -Math.sin(ph) * 0.65;
      s5Hero.userData.armL.rotation.x = -1.52; s5Hero.userData.armR.rotation.x = -1.52;
      const bf = (lt % 0.46875) / 0.46875;
      s5Hero.userData.armL.userData.flash.material.opacity = bf < 0.35 ? 0.92 : 0;
      s5Hero.userData.armR.userData.flash.material.opacity = (bf >= 0.5 && bf < 0.85) ? 0.92 : 0;
      s5Tracers.forEach((tr, k) => {
        const sub = ((lt * 4.2 + k * 0.25) % 1.0); tr.visible = sub < 0.65;
        if (k < 4) tr.position.set(weaveX + (k % 2 === 0 ? -0.35 : 0.35), 1.18, runZ - 1.4 - sub * 14.0);
        else tr.position.set((k % 2 === 0 ? -1.4 : 1.4), 1.15, -16 + sub * 14.0);
      });
      // Beat 5: Barricade blasts airborne + GESTAPO HQ erupts in flames + Germans sprint away!
      const fireOn = lt >= 1.875;
      const fu = easeOutBack(clamp01((lt - 1.875) / 0.45));
      s5Flames.forEach((fl, k) => { fl.visible = fireOn; if (fireOn) fl.scale.y = fu * (0.9 + 0.35 * Math.sin(lt * 18 + k)); });
      s5Smoke.visible = fireOn;
      if (fireOn) {
        s5Barricade.position.y = 0.48 + Math.sin(clamp01((lt - 1.875) / 0.7) * Math.PI) * 2.4;
        s5Barricade.rotation.z = fu * 1.5;
      } else { s5Barricade.position.y = 0.48; s5Barricade.rotation.z = 0; }
      const fleeU = easeInOutCubic(clamp01((lt - 2.0) / 3.4));
      s5Germans.forEach((g, k) => {
        g.position.set(-2.0 + (k % 4) * 1.3 + (k % 2 === 0 ? -fleeU * 5.0 : fleeU * 5.0), 0, -16 - Math.floor(k / 4) * 4 - fleeU * 5.0);
        g.rotation.y = fleeU > 0.05 ? Math.PI : 0;
        g.userData.armL.rotation.x = fleeU > 0 ? -2.2 : -1.5; g.userData.armR.rotation.x = fleeU > 0 ? -2.2 : -1.5;
        g.userData.legL.rotation.x = fleeU > 0 ? Math.sin(ph + k) * 0.6 : 0; g.userData.legR.rotation.x = fleeU > 0 ? -Math.sin(ph + k) * 0.6 : 0;
      });
      camera.fov = 60 + (lt >= 1.875 && lt < 2.25 ? 5 : 0); camera.updateProjectionMatrix();
      camera.position.set(220 + weaveX * 0.4 + 0.75, 2.3, runZ + 5.2);
      camera.lookAt(220, 2.2, -26.0);

    } else if (idx === 7) {
      // S08: Dawn Run Out Sassenpoort Gate (+Z) -> Beat 5 Waves "HOLD FIRE!" -> All 6 Cannons Lower!
      const runU = easeInOutCubic(clamp01(lt / 1.875));
      const heroZ = -13.0 + runU * 11.2;
      s4Hero.position.set(0, 0, heroZ); s4Hero.rotation.y = 0;
      if (lt < 1.875) {
        const ph = lt * 14.0;
        s4Hero.userData.legL.rotation.x = Math.sin(ph) * 0.6; s4Hero.userData.legR.rotation.x = -Math.sin(ph) * 0.6;
        s4Hero.userData.armL.rotation.x = -Math.sin(ph) * 0.6; s4Hero.userData.armR.rotation.x = Math.sin(ph) * 0.6;
        cannons.forEach(c => { c.userData.barrelPivot.rotation.x = 0.53; });
      } else {
        s4Hero.userData.legL.rotation.x = 0; s4Hero.userData.legR.rotation.x = 0;
        const wave = Math.sin((lt - 1.875) * 14.0) * 0.55;
        s4Hero.userData.armL.rotation.x = -2.8; s4Hero.userData.armL.rotation.z = -0.35 + wave;
        s4Hero.userData.armR.rotation.x = -2.8; s4Hero.userData.armR.rotation.z = 0.35 - wave;
        const lowerU = easeOutExpo(clamp01((lt - 2.34) / 1.4));
        cannons.forEach(c => { c.userData.barrelPivot.rotation.x = 0.53 * (1 - lowerU); });
      }
      camera.fov = 54; camera.updateProjectionMatrix();
      camera.position.set(165 + 3.0 - u * 1.2, 2.6, heroZ + 6.0);
      camera.lookAt(165, 1.35, heroZ - 4.0);

    } else if (idx === 8) {
      // S09: 1951 Snowy Ridge Defense — Radio Mortar Barrage Exploding on Beat 5 While 18-Man Team Holds!
      s6Hero.userData.armR.rotation.x = -1.65; // holding radio handset!
      s6Scouts.forEach((sc, k) => {
        sc.userData.armR.userData.flash.material.opacity = ((lt * 5.2 + k * 0.3) % 1.0) < 0.28 ? 0.92 : 0;
      });
      s6Tracers.forEach((tr, k) => {
        const sub = ((lt * 4.5 + k * 0.2) % 1.0); tr.visible = sub < 0.6;
        tr.position.set(-2.5 + k * 1.0, 1.15, -1.6 - sub * 12.0);
      });
      let shake = 0;
      s6Bursts.forEach((b, k) => {
        const bt = lt - (1.875 + k * 0.46875);
        const bu = clamp01(bt / 0.65);
        b.material.opacity = bt >= 0 ? (1 - bu) * 0.92 : 0;
        b.scale.setScalar(0.5 + easeOutExpo(bu) * 2.4);
        if (bt >= 0 && bt < 0.22) shake = Math.sin(bt * 95) * 0.16;
      });
      camera.fov = 54; camera.updateProjectionMatrix();
      camera.position.set(275 + 1.4 - u * 1.6 + shake, 2.8 + shake * 0.5, 5.4 - u * 0.8);
      camera.lookAt(275, 1.2, -8.5);

    } else {
      // S10: Sunrise Closure — Léo Majorlaan Street Sign + Twin Gold DCM Medals on Chest + Salute!
      const s5 = easeOutBack(clamp01((lt - 1.875) / 0.45));
      signPost.scale.setScalar(lt >= 1.875 ? (0.4 + 0.6 * s5) : 0.4);
      s7Hero.userData.armR.rotation.x = lt >= 1.875 ? -2.45 * easeOutExpo(clamp01((lt - 1.875) / 0.35)) : 0;
      camera.fov = 46; camera.updateProjectionMatrix();
      camera.position.set(335, 1.85, 6.0 - u * 0.65);
      camera.lookAt(335 + 0.05, 1.65, -2.0);
    }

    composer.render();
  };

  window.__seek(0);
  window.__ready = true;
};
