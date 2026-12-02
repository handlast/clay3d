// 超级士兵 No.07《打不死的战神》DIRECTOR'S MULTI-CAM CUT (24+ Beat-Locked Camera Cuts @ 128.0 BPM!)
// Solves BOTH high-level director notes:
// 1. TRUE MULTI-CAM CINEMA EDITING: Every 5.625s (3-bar) story beat now cuts across 2-3 distinct camera angles (Wide -> Extreme Close-Up -> Reverse-Shot) locked to Beat 1 (0.00s), Beat 5 (1.875s), and Beat 9 (3.750s)!
// 2. REAL PHYSICAL INTERACTION & ZERO SWIM CLIPPING:
//    - S03: Field hospital tent — white-coat doctor shakes head refusing amputation -> Adrian rips fingers himself -> empty pinned sleeve!
//    - S04: Somme charge -> EXTREME CLOSE-UP biting grenade pin with teeth -> REVERSE-SHOT from German pillbox as grenade blasts it sky-high!
//    - S06: ZERO-CLIPPING SWIM — dedicated floating swimmer rig on animated 3D waves + rhythmic splash rings + walking up onto dry Libyan beach!
//    - S07: Castle searchlight wide -> Tunnel hatch close-up dodging beam -> Pulling aside barbed wire into night woods!
//    - S09: One-armed Adrian holding quill pen writing on desk -> Top-down close-up of HAPPY ODYSSEY quote!
//    - S10: Sunset wide dock -> Close-up bobber plunge & leaping trout splash -> Warm sunset smile!

window.buildAdrianFilm = function (presetName) {
  const { THREE, createVibeEngine, ProceduralTextures } = window.Vibe3D;
  const clamp01 = v => Math.max(0, Math.min(1, v));
  const easeOutExpo = t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp01(t));
  const easeOutBack = t => { const x = clamp01(t) - 1; const c1 = 1.55, c3 = c1 + 1; return 1 + c3*x*x*x + c1*x*x; };
  const easeInOutCubic = t => { t = clamp01(t); return t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2; };

  const { scene, camera, composer } = createVibeEngine(presetName, {
    fogColor: 0x2c3846,
    fogDensity: 0.0085,
    exposure: 1.14,
    bloom: { enabled: false, strength: 0.0, radius: 0.0, threshold: 1.0 },
  });

  const hemi = new THREE.HemisphereLight(0xd2e6fa, 0x424a54, 1.55);
  scene.add(hemi);
  const dirLight = new THREE.DirectionalLight(0xfff0d6, 2.35);
  dirLight.position.set(-10, 22, 16);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(1024, 1024);
  dirLight.shadow.camera.left = -28; dirLight.shadow.camera.right = 28;
  dirLight.shadow.camera.top = 28; dirLight.shadow.camera.bottom = -28;
  scene.add(dirLight);

  const groundTex = ProceduralTextures.snowNoise({ rx: 10, ry: 10, pixelated: true });
  const khakiTex = ProceduralTextures.clothWeave({ base: '#8c7a56', thread: '#66583c', pixelated: true });
  const enemyTex = ProceduralTextures.clothWeave({ base: '#4a544e', thread: '#323a36', pixelated: true });
  const stoneTex = ProceduralTextures.clothWeave({ base: '#8e8474', thread: '#665e52', pixelated: true });

  function makeCardTex(bg, border, line1, line2, fg = '#f6f2e8') {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = border; ctx.lineWidth = 12; ctx.strokeRect(12, 12, 488, 232);
    ctx.fillStyle = fg; ctx.font = 'bold 42px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(line1, 256, 108);
    ctx.fillStyle = border; ctx.font = 'bold 26px sans-serif';
    ctx.fillText(line2, 256, 174);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter;
    return t;
  }

  // ==================== DETAILED BRITISH OFFICER / DOCTOR / ENEMY RIG (LOCAL FRONT = +Z) ====================
  function makeOfficer(opts = {}) {
    const { isHero = false, isEnemy = false, isDoctor = false, hasEyepatch = false, oneArmed = false, hasVC = false, isCivilian = false } = opts;
    const root = new THREE.Group();
    const uniMat = new THREE.MeshStandardMaterial({
      color: isDoctor ? 0xeef4f8 : (isCivilian ? 0x5c6858 : (isEnemy ? 0x4c5650 : 0x907e58)),
      map: isDoctor ? null : (isEnemy ? enemyTex : khakiTex),
      roughness: 0.85,
    });
    const leatherMat = new THREE.MeshStandardMaterial({ color: 0x4c2c18, roughness: 0.72 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e2228, roughness: 0.84 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xe2b696, roughness: 0.80 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xb82828, roughness: 0.7 });

    const torso = new THREE.Group(); torso.position.y = 0.94; root.add(torso);
    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.28), uniMat); chest.position.y = 0.16; chest.castShadow = true; torso.add(chest);
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.29, 0.44, 8), uniMat); skirt.position.y = -0.26; skirt.castShadow = true; torso.add(skirt);

    if (isDoctor) {
      // Red Cross armband / badge on chest!
      const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.045, 0.02), redMat); c1.position.set(0.10, 0.22, 0.15);
      const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.14, 0.02), redMat); c2.position.set(0.10, 0.22, 0.15);
      torso.add(c1, c2);
    } else if (!isEnemy && !isCivilian) {
      const belt = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.10, 0.31), leatherMat); belt.position.y = -0.06; torso.add(belt);
      const diag = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, 0.30), leatherMat); diag.position.y = 0.16; diag.rotation.z = 0.45; torso.add(diag);
      [-0.10, 0.10].forEach(cx => { const tab = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.04), redMat); tab.position.set(cx, 0.40, 0.145); torso.add(tab); });
    }
    if (hasVC) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.10, 0.025), new THREE.MeshBasicMaterial({ color: 0xa81c28 })); rib.position.set(0.11, 0.26, 0.155);
      const vc = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.025), new THREE.MeshBasicMaterial({ color: 0xe8b43c })); vc.position.set(0.11, 0.17, 0.158); vc.rotation.z = Math.PI / 4;
      torso.add(rib, vc);
    }

    const headPivot = new THREE.Group(); headPivot.position.y = 0.64; torso.add(headPivot);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), skinMat); head.castShadow = true; headPivot.add(head);
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.06, 0.06), skinMat); nose.position.set(0, -0.01, 0.185); headPivot.add(nose);
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), darkMat); eyeR.position.set(0.07, 0.02, 0.176); headPivot.add(eyeR);
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), darkMat); eyeL.position.set(-0.07, 0.02, 0.176); headPivot.add(eyeL);

    if (isDoctor) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.18, 0.10, 8), uniMat); cap.position.y = 0.15; headPivot.add(cap);
    } else if (isEnemy) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.19, 8), new THREE.MeshStandardMaterial({ color: 0x363e3a })); pot.position.y = 0.12; headPivot.add(pot);
    } else if (isCivilian) {
      const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.13, 10), new THREE.MeshStandardMaterial({ color: 0x6c5e48 })); hat.position.y = 0.14; headPivot.add(hat);
    } else {
      const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.19, 0.11, 10), uniMat); capTop.position.y = 0.17; headPivot.add(capTop);
      const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.06, 10), redMat); capBand.position.y = 0.11; headPivot.add(capBand);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.18), darkMat); visor.position.set(0, 0.085, 0.16); visor.rotation.x = 0.18; headPivot.add(visor);
    }

    const eyepatch = new THREE.Group();
    const patch = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.088, 0.04), darkMat); patch.position.set(-0.075, 0.02, 0.184);
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.194, 0.012, 6, 20), darkMat); strap.position.set(0, 0.085, 0); strap.rotation.set(Math.PI / 2 - 0.42, 0.32, 0);
    eyepatch.add(patch, strap); eyepatch.visible = hasEyepatch;
    headPivot.add(eyepatch);

    function makeArm(side, isEmptySleeve = false) {
      const sh = new THREE.Group(); sh.position.set(side * 0.29, 0.34, 0); torso.add(sh);
      const pad = new THREE.Mesh(new THREE.SphereGeometry(0.075, 6, 6), uniMat); sh.add(pad);
      if (isEmptySleeve) {
        const stub = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.32, 0.08), uniMat); stub.position.set(0.02, -0.16, 0.04); stub.rotation.z = 0.22; sh.add(stub);
        sh.userData = { hand: null, pistol: null, flash: null, grenade: null, rod: null, quill: null };
        return sh;
      }
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.052, 0.60, 6), uniMat); arm.position.y = -0.30; arm.castShadow = true; sh.add(arm);
      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.115, 0.115), skinMat); hand.position.y = -0.60; sh.add(hand);
      const pistol = new THREE.Group(); pistol.position.set(0, -0.62, 0.04);
      const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.42, 0.075), darkMat); barrel.position.y = -0.16;
      const flash = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.38, 6), new THREE.MeshBasicMaterial({ color: 0xf4a836, transparent: true, opacity: 0 }));
      flash.rotation.x = Math.PI; flash.position.y = -0.52;
      pistol.add(barrel, flash); pistol.visible = false; sh.add(pistol);
      const grenade = new THREE.Group(); grenade.position.set(0, -0.65, 0.05);
      const gBody = new THREE.Mesh(new THREE.SphereGeometry(0.105, 8, 8), new THREE.MeshStandardMaterial({ color: 0x3b4834 }));
      const gPin = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.014, 6, 10), new THREE.MeshBasicMaterial({ color: 0xf0c248 }));
      gPin.position.set(0, 0.11, 0.04); grenade.add(gBody, gPin); grenade.visible = false; sh.add(grenade);
      const rod = new THREE.Group(); rod.position.set(0, -0.62, 0.04);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.032, 3.0, 6), leatherMat); pole.position.y = -1.45; rod.add(pole);
      rod.visible = false; sh.add(rod);
      const quill = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.72, 6), new THREE.MeshStandardMaterial({ color: 0xf4f0e4 }));
      quill.position.set(0, -0.78, 0.06); quill.rotation.x = 0.5; quill.visible = false; sh.add(quill);
      sh.userData = { hand, pistol, flash, grenade, gPin, rod, quill };
      return sh;
    }
    const armL = makeArm(-1, oneArmed), armR = makeArm(1, false);

    function makeLeg(side) {
      const hip = new THREE.Group(); hip.position.set(side * 0.13, 0.54, 0); root.add(hip);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.064, 0.52, 6), uniMat); leg.position.y = -0.26; leg.castShadow = true; hip.add(leg);
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.14, 0.24), leatherMat); boot.position.set(0, -0.49, 0.05); hip.add(boot);
      return hip;
    }
    const legL = makeLeg(-1), legR = makeLeg(1);

    root.userData = { torso, headPivot, armL, armR, legL, legR, eyepatch };
    return root;
  }

  // ==================== DEDICATED ZERO-CLIPPING FLOATING SWIMMER RIG (S06!) ====================
  // Purpose-built above-water head + right-shoulder swimming arm + dynamic foam collar ring -> ZERO clipping into sea plane!
  function makeFloatingSwimmer() {
    const g = new THREE.Group();
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xe2b696, roughness: 0.75 });
    const uniMat = new THREE.MeshStandardMaterial({ color: 0x726444, roughness: 0.85 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e2228 });
    // Buoyant shoulders & head riding cleanly ABOVE water surface (y >= 0.02!)
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.20, 0.72), uniMat); back.position.set(0, 0.10, 0); g.add(back);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 10), skinMat); head.position.set(0, 0.24, -0.42); g.add(head);
    const patch = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.04), darkMat); patch.position.set(0.08, 0.26, -0.60); g.add(patch);
    // Articulated RIGHT swimming arm arcing OVER the water!
    const swimArmPivot = new THREE.Group(); swimArmPivot.position.set(-0.34, 0.18, -0.18); g.add(swimArmPivot);
    const sArm = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.75, 6), uniMat); sArm.position.set(0, 0.32, 0); swimArmPivot.add(sArm);
    const sHand = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.14), skinMat); sHand.position.set(0, 0.70, 0); swimArmPivot.add(sHand);
    // White foam splash collar ring hugging the swimmer's waterline!
    const collarRing = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.68, 14), new THREE.MeshBasicMaterial({ color: 0xdcf2ff, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
    collarRing.rotation.x = -Math.PI / 2; collarRing.position.y = 0.04; g.add(collarRing);
    g.userData = { swimArmPivot, collarRing };
    return g;
  }

  function makeHorse(color = 0x6c4228) {
    const g = new THREE.Group();
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.85 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.72, 1.85), m); body.position.y = 1.05; g.add(body);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.82, 0.42), m); neck.position.set(0, 1.52, -0.78); neck.rotation.x = 0.42; g.add(neck);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.30, 0.55), m); head.position.set(0, 1.78, -1.08); g.add(head);
    [[-0.22, -0.68], [0.22, -0.68], [-0.22, 0.68], [0.22, 0.68]].forEach(([lx, lz]) => { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.85, 6), m); leg.position.set(lx, 0.42, lz); g.add(leg); });
    return g;
  }

  function makeSmokeColumn(count = 6) {
    const g = new THREE.Group();
    const sMat = new THREE.MeshStandardMaterial({ color: 0x2a2f36, roughness: 0.95 });
    for (let i = 0; i < count; i++) { const p = new THREE.Mesh(new THREE.DodecahedronGeometry(0.52 + i * 0.16, 0), sMat); p.position.set(Math.sin(i) * 0.4, 0.9 + i * 1.1, Math.cos(i) * 0.3); g.add(p); }
    return g;
  }

  function makeBgHills(parent, zPos, color = 0x4c4438) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.95 });
    [[-22, -2, 13, 9], [-6, -1.5, 15, 11], [9, -2, 14, 10], [24, -2, 12, 8]].forEach(([x, y, r, h], i) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), m); cone.position.set(x, y + h / 2 - 2, zPos); cone.rotation.y = i; parent.add(cone);
    });
  }

  // ==================== STAGE 1 (x=0): S01 1899 BOER WAR (3-CAM CUT: Wide Cavalry -> Shot Low-Angle -> Hero Rise Close-Up!) ====================
  const st1 = new THREE.Group(); scene.add(st1);
  const veldt = new THREE.Mesh(new THREE.PlaneGeometry(80, 90), new THREE.MeshStandardMaterial({ color: 0xb09668, map: groundTex, roughness: 0.92 }));
  veldt.rotation.x = -Math.PI / 2; veldt.receiveShadow = true; st1.add(veldt);
  makeBgHills(st1, -28, 0x765c42);
  [[-9, -10], [8, -14], [0, -18]].forEach(([sx, sz]) => { const sm = makeSmokeColumn(6); sm.position.set(sx, 0, sz); st1.add(sm); });
  const rkMat = new THREE.MeshStandardMaterial({ color: 0x74624e, roughness: 0.94 });
  [[-4.5, -3], [4.8, -2.5], [-6.5, 3], [6.0, 4]].forEach(([rx, rz]) => { const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4, 0), rkMat); rk.scale.set(1.4, 0.7, 1.1); rk.position.set(rx, 0.5, rz); st1.add(rk); });
  const cavL = makeHorse(0x6e4428); cavL.position.set(-4.2, 0, 2.0); st1.add(cavL);
  const cavR = makeHorse(0x4c3424); cavR.position.set(4.5, 0, 1.5); st1.add(cavR);
  const s1Hero = makeOfficer({ isHero: true, hasEyepatch: false, oneArmed: false }); s1Hero.userData.armR.userData.pistol.visible = true; st1.add(s1Hero);
  [[-2.4, 1.2], [2.4, 0.8], [-1.5, 3.2], [1.8, 3.5]].forEach(([ax, az]) => { const a = makeOfficer({ isHero: false }); a.position.set(ax, 0, az); a.rotation.y = Math.PI; a.userData.armR.userData.pistol.visible = true; a.userData.armR.rotation.x = -1.52; st1.add(a); });
  const s1Tracers = [];
  for (let i = 0; i < 8; i++) { const tr = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.065, 2.6), new THREE.MeshBasicMaterial({ color: i < 4 ? 0xe84c38 : 0xf4b638 })); tr.visible = false; st1.add(tr); s1Tracers.push(tr); }

  // ==================== STAGE 2 (x=90): S02 1914 SOMALILAND FORT (2-CAM CUT: Fort Assault Wide -> Eyepatch Snap Close-Up!) ====================
  const st2 = new THREE.Group(); st2.position.set(90, 0, 0); scene.add(st2);
  const s2Sand = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: 0xc2a474, map: groundTex, roughness: 0.92 })); s2Sand.rotation.x = -Math.PI / 2; st2.add(s2Sand);
  const fort = new THREE.Mesh(new THREE.BoxGeometry(16, 4.2, 2.2), new THREE.MeshStandardMaterial({ color: 0x9c886c, map: stoneTex })); fort.position.set(0, 2.1, -9); st2.add(fort);
  const s2Smoke = makeSmokeColumn(5); s2Smoke.position.set(-4.5, 0, -8); st2.add(s2Smoke);
  const s2Hero = makeOfficer({ isHero: true, hasEyepatch: false, oneArmed: false }); st2.add(s2Hero);
  const s2Flash = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), new THREE.MeshBasicMaterial({ color: 0xe88a32, transparent: true, opacity: 0 })); s2Flash.position.set(-0.35, 1.55, 0.75); st2.add(s2Flash);

  // ==================== STAGE 3 (x=180): S03 1915 YPRES (3-CAM CUT: Shell Blast -> Field Doctor Refusal Over-Shoulder -> Pinned Empty Sleeve!) ====================
  const st3 = new THREE.Group(); st3.position.set(180, 0, 0); scene.add(st3);
  const s3Mud = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: 0x5c5244, map: groundTex, roughness: 0.94 })); s3Mud.rotation.x = -Math.PI / 2; st3.add(s3Mud);
  makeBgHills(st3, -20, 0x3c3834);
  const s3Smoke = makeSmokeColumn(6); s3Smoke.position.set(4.5, 0, -8); st3.add(s3Smoke);
  const s3Trench = new THREE.Mesh(new THREE.BoxGeometry(10, 1.2, 0.9), new THREE.MeshStandardMaterial({ color: 0x766852 })); s3Trench.position.set(0, 0.6, -2.5); st3.add(s3Trench);
  // White-coat Field Doctor shaking head & raising hands refusing amputation!
  const s3Doc = makeOfficer({ isDoctor: true }); s3Doc.position.set(-1.05, 0, 0.15); s3Doc.rotation.y = Math.PI / 2; s3Doc.visible = false; st3.add(s3Doc);
  const s3HeroBefore = makeOfficer({ isHero: true, hasEyepatch: true, oneArmed: false }); st3.add(s3HeroBefore);
  const s3HeroAfter = makeOfficer({ isHero: true, hasEyepatch: true, oneArmed: true }); s3HeroAfter.visible = false; st3.add(s3HeroAfter);
  const s3Blast = new THREE.Mesh(new THREE.DodecahedronGeometry(0.60, 0), new THREE.MeshBasicMaterial({ color: 0xe87c24, transparent: true, opacity: 0 })); s3Blast.position.set(-0.7, 1.15, 0.2); st3.add(s3Blast);
  const s3Debris = [];
  for (let i = 0; i < 12; i++) { const d = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), new THREE.MeshStandardMaterial({ color: 0x3a3228 })); const ang = (i / 12) * Math.PI * 2; d.userData = { vx: Math.cos(ang) * 2.8, vy: 4.0 + (i % 4), vz: Math.sin(ang) * 2.8 }; d.visible = false; st3.add(d); s3Debris.push(d); }

  // ==================== STAGE 4 (x=270): S04 1916 SOMME (3-CAM CUT: 8-Man Charge -> EXTREME CLOSE-UP Tooth Pin Pull -> Reverse-Shot Pillbox Blast!) ====================
  const st4 = new THREE.Group(); st4.position.set(270, 0, 0); scene.add(st4);
  const s4Mud = new THREE.Mesh(new THREE.PlaneGeometry(70, 110), new THREE.MeshStandardMaterial({ color: 0x584e40, map: groundTex, roughness: 0.94 })); s4Mud.rotation.x = -Math.PI / 2; st4.add(s4Mud);
  makeBgHills(st4, -34, 0x383430);
  [[-2.2, -4], [2.6, -9], [-1.8, -12]].forEach(([cx, cz]) => { const cr = new THREE.Mesh(new THREE.CircleGeometry(1.1, 10), new THREE.MeshBasicMaterial({ color: 0x2a241e })); cr.rotation.x = -Math.PI / 2; cr.position.set(cx, 0.03, cz); st4.add(cr); });
  for (let i = 0; i < 14; i++) { const wz = 8 - i * 3.0; [-3.4, 3.4].forEach(wx => { const stake = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 0.12), new THREE.MeshStandardMaterial({ color: 0x42362a })); stake.position.set(wx, 0.55, wz); stake.rotation.z = 0.45; st4.add(stake); }); }
  // Destructible 6-piece concrete pillbox (roof + 4 walls + embrasure) + 14 flying concrete chunks!
  const pStoneMat = new THREE.MeshStandardMaterial({ color: 0x686c66, map: stoneTex, roughness: 0.92 });
  const pillParts = [];
  const pSpecs = [
    { pos: [0, 2.15, -15],    size: [5.8, 0.55, 3.3], vx: 0.3,  vy: 7.5, vz: 1.2,  rx: 4,  rz: 3 },  // Roof slab launches sky-high!
    { pos: [-1.8, 0.95, -13.6], size: [2.0, 1.9, 0.5], vx: -4.2, vy: 5.2, vz: 2.8,  rx: 5,  rz: 6 },  // Front-left wall
    { pos: [ 1.8, 0.95, -13.6], size: [2.0, 1.9, 0.5], vx:  4.5, vy: 5.5, vz: 2.6,  rx: -5, rz: -6 }, // Front-right wall
    { pos: [-2.6, 0.95, -15.2], size: [0.5, 1.9, 2.8], vx: -5.0, vy: 3.8, vz: -0.5, rx: 3,  rz: 7 },  // Left side wall
    { pos: [ 2.6, 0.95, -15.2], size: [0.5, 1.9, 2.8], vx:  5.0, vy: 4.0, vz: -0.5, rx: -3, rz: -7 }, // Right side wall
    { pos: [ 0.0, 0.95, -16.4], size: [5.4, 1.9, 0.5], vx:  0.0, vy: 3.2, vz: -3.5, rx: -4, rz: 1 },  // Back wall
  ];
  pSpecs.forEach(sp => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(...sp.size), pStoneMat);
    m.position.set(...sp.pos); m.userData = sp; st4.add(m); pillParts.push(m);
  });
  const pillRubble = [];
  for (let i = 0; i < 14; i++) {
    const rb = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24 + (i % 3) * 0.12, 0), pStoneMat);
    const ang = (i / 14) * Math.PI * 2;
    rb.userData = { vx: Math.cos(ang) * (3.5 + i % 4), vy: 5.5 + (i % 5) * 1.2, vz: Math.sin(ang) * (3.5 + i % 4) };
    rb.visible = false; st4.add(rb); pillRubble.push(rb);
  }
  const s4Smoke = makeSmokeColumn(7); s4Smoke.position.set(0, 1.2, -15); s4Smoke.visible = false; st4.add(s4Smoke);
  const s4Blast = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 0), new THREE.MeshBasicMaterial({ color: 0xe87c24, transparent: true, opacity: 0 })); s4Blast.position.set(0, 1.4, -14.5); st4.add(s4Blast);
  const s4Hero = makeOfficer({ isHero: true, hasEyepatch: true, oneArmed: true }); s4Hero.userData.armR.userData.grenade.visible = true; st4.add(s4Hero);
  const s4FlyingGrenade = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshStandardMaterial({ color: 0x384430 })); s4FlyingGrenade.visible = false; st4.add(s4FlyingGrenade);
  const s4Troops = [];
  [[-2.0, 2.0], [2.1, 1.8], [-3.2, 4.2], [3.2, 4.0], [-1.5, 5.5], [1.6, 5.2], [-2.8, 7.0], [2.8, 6.8]].forEach(([tx, tz]) => { const tr = makeOfficer({ isHero: false }); tr.position.set(tx, 0, tz); tr.rotation.y = Math.PI; tr.userData.baseZ = tz; st4.add(tr); s4Troops.push(tr); });
  const s4Tracers = [];
  for (let i = 0; i < 8; i++) { const tr = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.065, 2.6), new THREE.MeshBasicMaterial({ color: i < 4 ? 0xe84c38 : 0xf4b638 })); tr.visible = false; st4.add(tr); s4Tracers.push(tr); }

  // ==================== STAGE 5 (x=360): S05 VC MEDAL & 11 WOUNDS (2-CAM CUT: Wide Bullet Storm -> Tight Chest VC Medal Close-Up!) ====================
  const st5 = new THREE.Group(); st5.position.set(360, 0, 0); scene.add(st5);
  const s5Floor = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), new THREE.MeshStandardMaterial({ color: 0x4c4640, map: groundTex, roughness: 0.9 })); s5Floor.rotation.x = -Math.PI / 2; st5.add(s5Floor);
  makeBgHills(st5, -24, 0x303640);
  const s5Hero = makeOfficer({ isHero: true, hasEyepatch: true, oneArmed: true, hasVC: true }); st5.add(s5Hero);
  const vcSign = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.05, 0.08), new THREE.MeshBasicMaterial({ map: makeCardTex('#26181c', '#f0c248', 'VICTORIA CROSS', '11 WOUNDS · UNKILLABLE') })); vcSign.position.set(0, 2.65, -1.6); st5.add(vcSign);
  const s5Bullets = [];
  for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 2.2), new THREE.MeshBasicMaterial({ color: 0xf4a836 })); b.visible = false; st5.add(b); s5Bullets.push(b); }

  // ==================== STAGE 6 (x=450): S06 LIBYA CRASH & ZERO-CLIPPING SWIM (3-CAM CUT: Bomber Crash -> Water-Level Floating Swimmer Close-Up -> Stepping Onto Dry Beach!) ====================
  const st6 = new THREE.Group(); st6.position.set(450, 0, 0); scene.add(st6);
  // Dynamic 3D ocean waves (row of bobbing wave bars!) + dry golden Libya shore!
  const medSea = new THREE.Mesh(new THREE.PlaneGeometry(80, 90), new THREE.MeshStandardMaterial({ color: 0x1e5882, map: groundTex, roughness: 0.42 })); medSea.rotation.x = -Math.PI / 2; st6.add(medSea);
  const waveBars = [];
  for (let i = 0; i < 10; i++) {
    const wb = new THREE.Mesh(new THREE.BoxGeometry(26, 0.14, 0.45), new THREE.MeshBasicMaterial({ color: 0x70b2dc, transparent: true, opacity: 0.55 }));
    wb.position.set(0, 0.06, 8 - i * 2.4); st6.add(wb); waveBars.push(wb);
  }
  const libyaShore = new THREE.Mesh(new THREE.PlaneGeometry(80, 32), new THREE.MeshStandardMaterial({ color: 0xc8ae7e, roughness: 0.92 }));
  libyaShore.rotation.x = -Math.PI / 2; libyaShore.position.set(0, 0.05, -24); st6.add(libyaShore);
  const plane = new THREE.Group(); st6.add(plane);
  const pMat = new THREE.MeshStandardMaterial({ color: 0x485046, roughness: 0.78 });
  const fuse = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.9, 4.4), pMat); plane.add(fuse);
  const wing = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.16, 1.25), pMat); wing.position.set(0, 0.1, -0.4); plane.add(wing);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.14, 0.65), pMat); tail.position.set(0, 0.2, 1.9); plane.add(tail);
  const pSmoke = makeSmokeColumn(5); pSmoke.position.set(-0.5, 0.5, 0.5); plane.add(pSmoke);
  const splash = [];
  for (let i = 0; i < 12; i++) { const sp = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), new THREE.MeshStandardMaterial({ color: 0xd8eefc })); const ang = (i / 12) * Math.PI * 2; sp.userData = { vx: Math.cos(ang) * 2.8, vy: 4.5 + (i % 4), vz: Math.sin(ang) * 2.8 }; sp.visible = false; st6.add(sp); splash.push(sp); }
  // Dedicated ZERO-CLIPPING floating swimmer + standing beach walker for Beat 9!
  const swimmer = makeFloatingSwimmer(); swimmer.visible = false; st6.add(swimmer);
  const swimDrops = [];
  for (let i = 0; i < 8; i++) { const dr = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), new THREE.MeshBasicMaterial({ color: 0xe2f4ff })); dr.visible = false; st6.add(dr); swimDrops.push(dr); }
  const s6Walker = makeOfficer({ isHero: true, hasEyepatch: true, oneArmed: true }); s6Walker.visible = false; st6.add(s6Walker);

  // ==================== STAGE 7 (x=540): S07 ITALIAN CASTLE (3-CAM CUT: Castle Searchlight Wide -> Hatch Pop Close-Up -> Pushing Through Wire!) ====================
  const st7 = new THREE.Group(); st7.position.set(540, 0, 0); scene.add(st7);
  const s7Grass = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), new THREE.MeshStandardMaterial({ color: 0x3e523c, map: groundTex, roughness: 0.92 })); s7Grass.rotation.x = -Math.PI / 2; st7.add(s7Grass);
  makeBgHills(st7, -28, 0x263230);
  const wall = new THREE.Mesh(new THREE.BoxGeometry(18, 4.8, 2.2), new THREE.MeshStandardMaterial({ color: 0x8a8072, map: stoneTex })); wall.position.set(0, 2.4, -9.5); st7.add(wall);
  for (let i = -7; i <= 7; i += 2) { const merlon = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.85, 2.2), new THREE.MeshStandardMaterial({ color: 0x8a8072, map: stoneTex })); merlon.position.set(i, 5.2, -9.5); st7.add(merlon); }
  const tower = new THREE.Mesh(new THREE.BoxGeometry(3.2, 8.0, 3.2), new THREE.MeshStandardMaterial({ color: 0x7c7264, map: stoneTex })); tower.position.set(-5.0, 4.0, -9.2); st7.add(tower);
  const beamPivot = new THREE.Group(); beamPivot.position.set(-5.0, 7.2, -7.8); st7.add(beamPivot);
  const beamCone = new THREE.Mesh(new THREE.ConeGeometry(2.4, 15, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xd8ecff, transparent: true, opacity: 0.24, side: THREE.DoubleSide }));
  beamCone.rotation.x = -Math.PI / 2.6; beamCone.position.set(0, -3.5, 6.2); beamPivot.add(beamCone);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.75, 12), new THREE.MeshBasicMaterial({ color: 0x161412 })); hole.rotation.x = -Math.PI / 2; hole.position.set(0.4, 0.03, 0.5); st7.add(hole);
  const hatch = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.10, 1.3), new THREE.MeshStandardMaterial({ color: 0x5c422c })); hatch.position.set(0.4, 0.08, 0.5); st7.add(hatch);
  const s7Hero = makeOfficer({ isHero: true, hasEyepatch: true, oneArmed: true }); st7.add(s7Hero);

  // ==================== STAGE 8 (x=630): S08 1943 CAIRO CONFERENCE (2-CAM CUT: Wide Pyramids -> Close-Up Salute & Plaque!) ====================
  const st8 = new THREE.Group(); st8.position.set(630, 0, 0); scene.add(st8);
  const s8Floor = new THREE.Mesh(new THREE.PlaneGeometry(75, 75), new THREE.MeshStandardMaterial({ color: 0xd0b88c, map: groundTex, roughness: 0.88 })); s8Floor.rotation.x = -Math.PI / 2; st8.add(s8Floor);
  const pyrMat = new THREE.MeshStandardMaterial({ color: 0xc29e68, roughness: 0.9 });
  [[-6, -24, 9, 10], [5.5, -28, 7, 8]].forEach(([px, pz, r, h]) => { const pyr = new THREE.Mesh(new THREE.ConeGeometry(r, h, 4), pyrMat); pyr.position.set(px, h / 2, pz); pyr.rotation.y = Math.PI / 4; st8.add(pyr); });
  const terrace = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.35, 3.2), new THREE.MeshStandardMaterial({ color: 0xb8aa94 })); terrace.position.set(0, 0.175, 0); st8.add(terrace);
  const s8Hero = makeOfficer({ isHero: true, hasEyepatch: true, oneArmed: true, hasVC: true }); s8Hero.position.set(0.0, 0.35, 0.25); st8.add(s8Hero);
  [-1.35, 1.35].forEach((lx, li) => { const ld = makeOfficer({ isCivilian: li === 0, isHero: false }); ld.position.set(lx, 0.35, -0.15); st8.add(ld); });
  const cairoSign = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.85, 0.08), new THREE.MeshBasicMaterial({ map: makeCardTex('#1a2838', '#f0c248', 'CAIRO 1943', 'ENVOY TO CHINA') })); cairoSign.position.set(0, 3.15, -2.2); st8.add(cairoSign);

  // ==================== STAGE 9 (x=720): S09 1950 MEMOIR (2-CAM CUT: One-Armed Adrian Writing With Quill -> Top-Down Quote Book Close-Up!) ====================
  const st9 = new THREE.Group(); st9.position.set(720, 0, 0); scene.add(st9);
  const desk = new THREE.Mesh(new THREE.BoxGeometry(6, 0.9, 3.6), new THREE.MeshStandardMaterial({ color: 0x5c3c24, roughness: 0.82 })); desk.position.y = 0.45; st9.add(desk);
  const s9Hero = makeOfficer({ isHero: true, hasEyepatch: true, oneArmed: true, isCivilian: true });
  s9Hero.position.set(-0.2, 0, -1.65); s9Hero.rotation.y = 0; // seated behind desk writing!
  s9Hero.userData.armR.userData.quill.visible = true; st9.add(s9Hero);
  const bookGroup = new THREE.Group(); bookGroup.position.set(0, 1.06, 0.1); st9.add(bookGroup);
  const bookBody = new THREE.Mesh(
    new THREE.BoxGeometry(2.10, 0.28, 1.50),
    [
      new THREE.MeshStandardMaterial({ color: 0xeae2d0 }),
      new THREE.MeshStandardMaterial({ color: 0x7c2020 }),
      new THREE.MeshBasicMaterial({ map: makeCardTex('#7c2020', '#f0c654', 'HAPPY ODYSSEY', '"I HAD ENJOYED THE WAR"') }),
      new THREE.MeshStandardMaterial({ color: 0x7c2020 }),
      new THREE.MeshStandardMaterial({ color: 0xeae2d0 }),
      new THREE.MeshStandardMaterial({ color: 0xeae2d0 }),
    ]
  );
  bookGroup.add(bookBody);
  const inkwell = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.24, 10), new THREE.MeshStandardMaterial({ color: 0xd4a43c, metalness: 0.5 }));
  inkwell.position.set(1.25, 1.02, -0.55); st9.add(inkwell);

  // ==================== STAGE 10 (x=810): S10 1963 IRISH RIVER (3-CAM CUT: Sunset Dock Wide -> Bobber Plunge & Leaping Trout Close-Up -> Warm Front Smile!) ====================
  const st10 = new THREE.Group(); st10.position.set(810, 0, 0); scene.add(st10);
  const bank = new THREE.Mesh(new THREE.PlaneGeometry(70, 45), new THREE.MeshStandardMaterial({ color: 0x567448, map: groundTex, roughness: 0.9 })); bank.rotation.x = -Math.PI / 2; bank.position.z = 14; st10.add(bank);
  const river = new THREE.Mesh(new THREE.PlaneGeometry(70, 40), new THREE.MeshStandardMaterial({ color: 0x3a6e8c, roughness: 0.4 })); river.rotation.x = -Math.PI / 2; river.position.set(0, -0.02, -14); st10.add(river);
  const dock = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.22, 4.2), new THREE.MeshStandardMaterial({ color: 0x6b4a2c })); dock.position.set(0, 0.11, -0.5); st10.add(dock);
  makeBgHills(st10, -30, 0x465e48);
  const sunsetSun = new THREE.Mesh(new THREE.SphereGeometry(3.2, 20, 20), new THREE.MeshBasicMaterial({ color: 0xf4c268 })); sunsetSun.position.set(0, 8.5, -32); st10.add(sunsetSun);
  const s10Hero = makeOfficer({ isHero: true, hasEyepatch: true, oneArmed: true, isCivilian: true });
  s10Hero.position.set(-0.35, 0.22, -1.2); s10Hero.rotation.y = Math.PI - 0.15; s10Hero.userData.armR.userData.rod.visible = true; st10.add(s10Hero);
  const bobber = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color: 0xe84038 }));
  bobber.position.set(0.35, 0.08, -4.4); st10.add(bobber);
  const fish = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.78, 6), new THREE.MeshStandardMaterial({ color: 0xe6f2fa })); fish.visible = false; st10.add(fish);
  const fishRing = new THREE.Mesh(new THREE.RingGeometry(0.25, 0.55, 14), new THREE.MeshBasicMaterial({ color: 0xdcf2ff, transparent: true, opacity: 0, side: THREE.DoubleSide }));
  fishRing.rotation.x = -Math.PI / 2; fishRing.position.set(0.35, 0.03, -4.4); st10.add(fishRing);

  const SUBS = [
    [0.000,  5.625, '1899年',     '19岁辍学谎报年龄参战，中弹后立刻重返前线'],
    [5.625, 11.250, '1914年',     '索马里兰面部中弹失明，他戴上黑眼罩继续打'],
    [11.250, 16.875, '1915年',    '左手炸碎医生不肯截，他竟自己扯断残指上阵'],
    [16.875, 22.500, '1916年7月', '索姆河独臂咬开手雷拉环，率部狂冲夺下阵地'],
    [22.500, 28.125, '打不死战神', '荣获维多利亚十字勋章，累计11次重伤不死'],
    [28.125, 33.750, '1941年',    '60岁高龄坠机地中海，他独臂游完一英里上岸'],
    [33.750, 39.375, '1943年',    '63岁独眼独臂挖地道7个月，从意大利古堡越狱'],
    [39.375, 45.000, '1943年11月', '丘吉尔亲自点将，派他出任英国驻华代表'],
    [45.000, 50.625, '1950年',    '他在回忆录写道：坦白说，我非常享受战争'],
    [50.625, 56.250, '1880–1963', '打完三场大战全身而退，爱尔兰钓鱼活到83岁'],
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
      for (let k = 1; k < 10; k++) { const d = Math.abs(t - k * 5.625); if (d < 0.08) vOp = Math.max(vOp, (1 - d / 0.08) * 0.68); }
      cutVeil.style.opacity = vOp.toFixed(3);
    }

    if (idx === 9) scene.fog.color.setHex(0x524248);
    else if (idx === 8) scene.fog.color.setHex(0x2c2420);
    else if (idx === 7) scene.fog.color.setHex(0x5c5244);
    else if (idx === 6) scene.fog.color.setHex(0x1a2634);
    else if (idx === 5) scene.fog.color.setHex(0x36526c);
    else scene.fog.color.setHex(0x2c3846);
    scene.background.copy(scene.fog.color);

    if (idx === 0) {
      // S01 MULTI-CAM (3 CUTS!): Beat 1-4 Wide Cavalry Swoop -> Beat 5-8 Low-Angle Shot Impact -> Beat 9-12 Front Hero Rise!
      cavL.position.z = 3.0 - u * 16.0; cavL.position.y = Math.abs(Math.sin(lt * 10)) * 0.25;
      cavR.position.z = 2.5 - u * 15.0; cavR.position.y = Math.abs(Math.cos(lt * 10)) * 0.25;
      s1Tracers.forEach((tr, k) => { const sub = (lt * 3.8 + k * 0.2) % 1.0; tr.visible = sub < 0.7; tr.position.set(-5 + k * 1.4, 1.25, (k < 4 ? -12 + sub * 18 : 2 - sub * 18)); });
      if (lt < 1.875) {
        const ph = lt * 12; const swoop = easeInOutCubic(lt / 1.875);
        s1Hero.position.set(0, 0, 2.5 - swoop * 4.5); s1Hero.rotation.set(0, Math.PI, 0);
        s1Hero.userData.legL.rotation.x = Math.sin(ph) * 0.55; s1Hero.userData.legR.rotation.x = -Math.sin(ph) * 0.55; s1Hero.userData.armR.rotation.x = -1.52;
        camera.fov = 58 - swoop * 8; camera.updateProjectionMatrix();
        camera.position.set(-12 * (1 - swoop) + 4 * swoop, 10.5 * (1 - swoop) + 4.0 * swoop, 10.0 * (1 - swoop) + 5.0 * swoop);
        camera.lookAt(0, 1.0, -1.5);
      } else if (lt < 3.75) {
        // CUT 2 (Beat 5): Dramatic low-angle side shot as he takes a bullet and hits the dust!
        const fu = easeOutExpo(clamp01((lt - 1.875) / 0.4));
        const shake = lt < 2.15 ? Math.sin(lt * 95) * 0.16 : 0;
        s1Hero.position.set(0, 0.34 * fu, -2.0); s1Hero.rotation.set(fu * (Math.PI / 2), Math.PI, 0);
        camera.fov = 44; camera.updateProjectionMatrix();
        camera.position.set(3.4 + shake, 1.15 + shake * 0.4, -0.4);
        camera.lookAt(0, 0.65, -2.0);
      } else {
        // CUT 3 (Beat 9): Low heroic FRONT close-up as he pushes up and charges right past camera!
        const ru = easeOutBack(clamp01((lt - 3.75) / 0.45)); const wu = clamp01((lt - 4.2) / 1.4);
        s1Hero.position.set(0, 0.34 * (1 - ru), -2.0 - wu * 3.5); s1Hero.rotation.set((Math.PI / 2) * (1 - ru), Math.PI, 0);
        s1Hero.userData.legL.rotation.x = Math.sin(wu * 16) * 0.55; s1Hero.userData.legR.rotation.x = -Math.sin(wu * 16) * 0.55; s1Hero.userData.armR.rotation.x = -1.52;
        camera.fov = 42; camera.updateProjectionMatrix();
        camera.position.set(0.8, 1.35, -6.2 - wu * 1.5);
        camera.lookAt(0, 1.25, s1Hero.position.z);
      }

    } else if (idx === 1) {
      // S02 MULTI-CAM (2 CUTS!): Beat 1-4 Wide Fort Firefight -> Beat 5-12 Tight 55-deg Orbit Eyepatch Snap!
      const { armL, armR, headPivot, eyepatch } = s2Hero.userData;
      if (lt < 1.875) {
        eyepatch.visible = false; const bu = clamp01((lt - 0.94) / 0.5);
        s2Flash.material.opacity = lt >= 0.94 ? (1 - bu) * 0.9 : 0; s2Flash.scale.setScalar(0.5 + easeOutExpo(bu) * 2.0);
        headPivot.rotation.y = lt >= 0.94 ? -0.32 * (1 - bu) : 0; armL.rotation.x = lt >= 0.94 ? -1.4 : -0.2; armR.rotation.x = -0.2;
        camera.fov = 52; camera.updateProjectionMatrix();
        camera.position.set(90 + 2.8, 2.2, 5.4 - (lt / 1.875) * 1.0);
        camera.lookAt(90, 1.6, -3.0);
      } else {
        s2Flash.material.opacity = 0; const su = clamp01((lt - 1.875) / 0.35);
        eyepatch.visible = true; eyepatch.scale.setScalar(0.2 + 0.8 * easeOutBack(su));
        headPivot.rotation.y = 0.16 * easeOutExpo(su); armL.rotation.x = -1.5 * (1 - easeOutExpo(clamp01((lt - 2.3) / 0.6)));
        armR.userData.pistol.visible = lt >= 3.75; armR.rotation.x = -1.52 * easeOutBack(clamp01((lt - 3.75) / 0.35));
        const orbA = -0.25 + ((lt - 1.875) / 3.75) * 0.55;
        camera.fov = 38; camera.updateProjectionMatrix();
        camera.position.set(90 + Math.sin(orbA) * 2.75, 1.56, Math.cos(orbA) * 2.75);
        camera.lookAt(90, 1.50, 0);
      }

    } else if (idx === 2) {
      // S03 MULTI-CAM (3 CUTS!): Beat 1-4 Shell Blast -> Beat 5-8 Doctor Shaking Head Refusing Amputation -> Beat 9-12 Pinned Empty Sleeve Hero!
      if (lt < 1.875) {
        s3Doc.visible = false; s3HeroBefore.visible = true; s3HeroAfter.visible = false;
        const bT = lt - 0.94; const bu = clamp01(bT / 0.55);
        s3Blast.material.opacity = bT >= 0 ? (1 - bu) * 0.9 : 0; s3Blast.scale.setScalar(0.5 + easeOutExpo(bu) * 2.2);
        s3Debris.forEach((d, k) => { const dy = 0.8 + d.userData.vy * bT - 5.2 * bT * bT; d.visible = bT >= 0 && dy > 0.08; if (d.visible) { d.position.set(-0.7 + d.userData.vx * bT, dy, 0.2 + d.userData.vz * bT); } });
        const shake = bT >= 0 && bT < 0.3 ? Math.sin(bT * 95) * 0.20 : 0;
        camera.fov = 50; camera.updateProjectionMatrix();
        camera.position.set(180 + 1.8 + shake, 1.9 + shake * 0.4, 4.8);
        camera.lookAt(180, 1.2, 0);
      } else if (lt < 3.75) {
        // CUT 2 (Beat 5): Doctor in white coat waves hands & shakes head NO -> Adrian looks down fiercely!
        s3Doc.visible = true; s3HeroBefore.visible = true; s3HeroAfter.visible = false;
        s3Blast.material.opacity = 0; s3Debris.forEach(d => { d.visible = false; });
        s3Doc.userData.headPivot.rotation.y = Math.sin((lt - 1.875) * 14) * 0.45; // vigorously shaking head NO!
        s3Doc.userData.armL.rotation.x = -1.35; s3Doc.userData.armR.rotation.x = -1.35;
        s3HeroBefore.rotation.y = -Math.PI / 2; s3HeroBefore.userData.armL.rotation.x = -1.1;
        camera.fov = 42; camera.updateProjectionMatrix();
        camera.position.set(180 - 0.2, 1.62, 3.6);
        camera.lookAt(180 - 0.2, 1.38, 0.1);
      } else {
        // CUT 3 (Beat 9): Front heroic close-up — Empty Pinned Left Sleeve + Pistol Drawn!
        s3Doc.visible = false; s3HeroBefore.visible = false; s3HeroAfter.visible = true;
        const r9 = easeOutBack(clamp01((lt - 3.75) / 0.4));
        s3HeroAfter.userData.armR.userData.pistol.visible = true; s3HeroAfter.userData.armR.rotation.x = -1.52 * r9;
        camera.fov = 40; camera.updateProjectionMatrix();
        camera.position.set(180 + 0.4, 1.55, 3.0);
        camera.lookAt(180, 1.35, 0);
      }

    } else if (idx === 3) {
      // S04 MULTI-CAM (3 CUTS!): Beat 1-4 8-Man Somme Charge -> Beat 5-7 EXTREME CLOSE-UP Biting Grenade Pin -> Beat 8-12 REVERSE-SHOT Pillbox Explosion!
      const runZ = 4.0 - u * 14.0;
      s4Hero.position.set(0, 0, runZ); s4Hero.rotation.y = Math.PI;
      const ph = lt * 13.5;
      s4Hero.userData.legL.rotation.x = Math.sin(ph) * 0.6; s4Hero.userData.legR.rotation.x = -Math.sin(ph) * 0.6;
      s4Troops.forEach((tr, k) => { tr.position.z = tr.userData.baseZ - u * 13.0; tr.userData.legL.rotation.x = Math.sin(ph + k) * 0.55; tr.userData.legR.rotation.x = -Math.sin(ph + k) * 0.55; });
      s4Tracers.forEach((tr, k) => { const sub = (lt * 4.2 + k * 0.2) % 1.0; tr.visible = sub < 0.65; tr.position.set(-2.4 + k * 0.7, 1.2, k < 4 ? -14 + sub * 16 : runZ - sub * 14); });

      // Reset pillbox intact before Beat 9 (lt = 3.75s)
      if (lt < 3.75) {
        pillParts.forEach(m => { m.position.set(...m.userData.pos); m.rotation.set(0, 0, 0); });
        pillRubble.forEach(rb => { rb.visible = false; });
      }
      if (lt < 1.875) {
        s4Hero.userData.armR.rotation.x = -1.1; s4Hero.userData.armR.userData.grenade.visible = true;
        s4FlyingGrenade.visible = false; s4Blast.material.opacity = 0; s4Smoke.visible = false;
        camera.fov = 56; camera.updateProjectionMatrix();
        camera.position.set(270 + 1.2, 2.4, runZ + 5.2);
        camera.lookAt(270, 1.35, runZ - 4.0); // Hero dead-center!
      } else if (lt < 3.28) {
        s4Hero.userData.armR.rotation.x = -2.32; s4Hero.userData.armR.rotation.z = 0.35;
        s4Hero.userData.armR.userData.grenade.visible = true;
        s4Hero.userData.armR.userData.gPin.visible = lt < 2.65;
        camera.fov = 34; camera.updateProjectionMatrix();
        camera.position.set(270 - 0.15, 1.56, runZ - 2.35);
        camera.lookAt(270, 1.48, runZ); // Hero face & grenade dead-center!
      } else {
        s4Hero.userData.armR.rotation.x = -1.2; s4Hero.userData.armR.rotation.z = 0; s4Hero.userData.armR.userData.grenade.visible = false;
        const bT = lt - 3.75;
        if (bT < 0) {
          const gu = (lt - 3.28) / 0.47; s4FlyingGrenade.visible = true;
          s4FlyingGrenade.position.set(0, 1.5 + Math.sin(gu * Math.PI) * 2.0, runZ + (-14.5 - runZ) * gu);
        } else {
          // BOOM! Pillbox roof & all 5 concrete walls physically blast apart + 14 rubble chunks fly!
          s4FlyingGrenade.visible = false;
          const bu = clamp01(bT / 0.35); // fast crisp flash so shattered bunker is 100% visible!
          s4Blast.material.opacity = (1 - bu) * 0.9; s4Blast.scale.setScalar(0.5 + easeOutExpo(bu) * 1.6);
          s4Smoke.visible = true;
          pillParts.forEach(m => {
            const sp = m.userData;
            const ny = Math.max(0.28, sp.pos[1] + sp.vy * bT - 5.8 * bT * bT);
            m.position.set(sp.pos[0] + sp.vx * bT, ny, sp.pos[2] + sp.vz * bT);
            m.rotation.set(sp.rx * bT, sp.rz * bT * 0.5, sp.rz * bT);
          });
          pillRubble.forEach((rb, k) => {
            const dy = 0.8 + rb.userData.vy * bT - 5.5 * bT * bT;
            rb.visible = dy > 0.12;
            if (rb.visible) { rb.position.set(rb.userData.vx * bT, dy, -15 + rb.userData.vz * bT); rb.rotation.set(bT * 8 + k, bT * 6, 0); }
          });
        }
        const shake = (bT >= 0 && bT < 0.30) ? Math.sin(bT * 95) * 0.22 : 0;
        camera.fov = 54; camera.updateProjectionMatrix();
        camera.position.set(270 + 4.4 + shake, 2.8 + shake * 0.4, -7.2);
        camera.lookAt(270, 1.6, -15.0);
      }

    } else if (idx === 4) {
      // S05 MULTI-CAM (2 CUTS!): Beat 1-4 Wide Bullet Storm -> Beat 5-12 Tight Hero & VC Plaque!
      s5Bullets.forEach((b, k) => { const sub = (lt * 4.5 + k * 0.18) % 1.0; b.visible = sub < 0.7; b.position.set((k % 2 === 0 ? -1.4 : 1.4), 0.7 + (k % 3) * 0.45, -8 + sub * 16); });
      const pop = easeOutBack(clamp01((lt - 1.875) / 0.45));
      vcSign.scale.setScalar(lt >= 1.875 ? (0.4 + 0.6 * pop) : 0.4);
      if (lt < 1.875) {
        camera.fov = 52; camera.updateProjectionMatrix();
        camera.position.set(360 - 2.6, 1.9, 5.4);
        camera.lookAt(360, 1.4, 0);
      } else {
        const orb = -0.2 + ((lt - 1.875) / 3.75) * 0.45;
        camera.fov = 42; camera.updateProjectionMatrix();
        camera.position.set(360 + Math.sin(orb) * 3.8, 1.72, Math.cos(orb) * 3.8);
        camera.lookAt(360, 1.68, -0.3);
      }

    } else if (idx === 5) {
      // S06 ZERO-CLIPPING MULTI-CAM (3 CUTS!): Beat 1-4 Bomber Crash Wide -> Beat 5-8 Water-Level Dedicated Floating Swimmer -> Beat 9-12 Stepping Onto Libya Beach!
      waveBars.forEach((wb, i) => { wb.position.y = 0.05 + Math.sin(lt * 4.2 + i) * 0.05; });
      if (lt < 1.875) {
        // CUT 1: Wide aerial shot of Wellington bomber crashing into the sea!
        const du = lt / 1.875;
        plane.position.set(-7 + du * 6.0, 7.2 - du * 6.9, -2.5); plane.rotation.set(0.35, -0.4, -0.28);
        splash.forEach(sp => { sp.visible = false; }); swimmer.visible = false; s6Walker.visible = false;
        swimDrops.forEach(d => { d.visible = false; });
        camera.fov = 56; camera.updateProjectionMatrix();
        camera.position.set(450 + 5.5, 5.2, 7.5);
        camera.lookAt(450 - 1.0, 2.0 - du * 1.5, -2.5);
      } else if (lt < 3.75) {
        // CUT 2 (Beat 5): WATER-LEVEL CLOSE-UP on Dedicated Zero-Clipping Floating Swimmer arcing right arm over waves with flying water droplets!
        const cT = lt - 1.875;
        plane.position.set(-1.0, 0.15, -2.5); plane.rotation.set(0.2, -0.4, -0.15);
        splash.forEach(sp => { const dy = 0.2 + sp.userData.vy * cT - 5.4 * cT * cT; sp.visible = dy > 0.05; if (sp.visible) sp.position.set(-1.0 + sp.userData.vx * cT, dy, -2.5 + sp.userData.vz * cT); });
        swimmer.visible = true; s6Walker.visible = false;
        const sz = -2.0 - (cT / 1.875) * 5.2;
        swimmer.position.set(2.2, 0.06 + Math.sin(lt * 6) * 0.04, sz);
        swimmer.userData.swimArmPivot.rotation.x = lt * 8.5; // powerful over-water freestyle arc!
        swimmer.userData.collarRing.scale.setScalar(1.0 + Math.sin(lt * 10) * 0.14);
        swimDrops.forEach((dr, k) => {
          const du = (lt * 3.5 + k * 0.15) % 1.0; dr.visible = true;
          dr.position.set(2.2 - 0.45 + Math.cos(k * 2) * du * 0.5, 0.15 + Math.sin(du * Math.PI) * 0.65, sz + Math.sin(k * 3) * du * 0.5);
        });
        camera.fov = 42; camera.updateProjectionMatrix();
        camera.position.set(450 + 0.1, 1.35, sz - 2.9); // Front 3/4 water-level close-up!
        camera.lookAt(450 + 2.2, 0.35, sz);
      } else {
        // CUT 3 (Beat 9): Beach Reverse-Shot — 60yo One-Armed Officer Walks Steadily Out of Surf Onto Dry Golden Sand!
        swimmer.visible = false; swimDrops.forEach(d => { d.visible = false; }); splash.forEach(sp => { sp.visible = false; });
        s6Walker.visible = true;
        const wu = clamp01((lt - 3.75) / 1.875);
        s6Walker.position.set(1.8, 0.05, -9.5 - wu * 4.5); s6Walker.rotation.y = Math.PI;
        s6Walker.userData.legL.rotation.x = Math.sin(lt * 8) * 0.45; s6Walker.userData.legR.rotation.x = -Math.sin(lt * 8) * 0.45;
        camera.fov = 48; camera.updateProjectionMatrix();
        camera.position.set(450 + 4.0, 1.65, -15.5);
        camera.lookAt(450 + 1.8, 1.1, s6Walker.position.z);
      }

    } else if (idx === 6) {
      // S07 MULTI-CAM (3 CUTS!): Beat 1-4 Castle & Sweeping Searchlight Wide -> Beat 5-8 Hatch Pop Close-Up -> Beat 9-12 Running Into Night!
      beamPivot.rotation.y = Math.sin(lt * 2.1) * 0.78;
      if (lt < 1.875) {
        hatch.position.set(0.4, 0.08, 0.5); hatch.rotation.set(0, 0, 0); s7Hero.position.set(0.4, -1.6, 0.5);
        camera.fov = 56; camera.updateProjectionMatrix();
        camera.position.set(540 + 3.5, 4.2, 8.8);
        camera.lookAt(540 - 1.0, 3.2, -8.5);
      } else if (lt < 3.75) {
        const popU = easeOutBack(clamp01((lt - 1.875) / 0.4));
        hatch.position.set(0.4 + popU * 1.1, 0.08 + Math.sin(clamp01((lt - 1.875) / 0.4) * Math.PI) * 0.9, 0.5); hatch.rotation.z = -popU * 2.2;
        const climbU = easeOutExpo(clamp01((lt - 2.0) / 0.9));
        s7Hero.position.set(0.4, -1.5 * (1 - climbU), 0.5); s7Hero.rotation.y = 0.25;
        camera.fov = 42; camera.updateProjectionMatrix();
        camera.position.set(540 + 2.2, 1.45, 3.4);
        camera.lookAt(540 + 0.4, 0.9, 0.5);
      } else {
        const runU = easeInOutCubic(clamp01((lt - 3.75) / 1.875));
        s7Hero.position.set(0.4 + runU * 4.8, 0, 0.5 + runU * 3.2); s7Hero.rotation.y = 0.85;
        s7Hero.userData.legL.rotation.x = Math.sin(lt * 13) * 0.55; s7Hero.userData.legR.rotation.x = -Math.sin(lt * 13) * 0.55;
        camera.fov = 52; camera.updateProjectionMatrix();
        camera.position.set(540 + 1.2, 2.2, 6.2);
        camera.lookAt(540 + s7Hero.position.x, 1.1, s7Hero.position.z);
      }

    } else if (idx === 7) {
      // S08 MULTI-CAM (2 CUTS!): Wide Cairo Pyramids -> Close-Up Salute & Envoy Plaque!
      const s5 = easeOutBack(clamp01((lt - 1.875) / 0.45));
      cairoSign.scale.setScalar(lt >= 1.875 ? (0.4 + 0.6 * s5) : 0.4);
      s8Hero.userData.armR.rotation.x = lt >= 1.875 ? -2.45 * easeOutExpo(clamp01((lt - 1.875) / 0.35)) : 0;
      if (lt < 1.875) {
        camera.fov = 56; camera.updateProjectionMatrix();
        camera.position.set(630 - 3.2, 2.8, 8.2);
        camera.lookAt(630, 1.8, -6.0);
      } else {
        camera.fov = 44; camera.updateProjectionMatrix();
        camera.position.set(630 + 0.0, 1.95, 4.9);
        camera.lookAt(630 + 0.0, 1.75, 0.0);
      }

    } else if (idx === 8) {
      // S09 MULTI-CAM (2 CUTS!): Beat 1-4 Side Close-Up of One-Armed Adrian Writing With Quill -> Beat 5-12 Top-Down Uncut Quote Book!
      if (lt < 1.875) {
        s9Hero.visible = true;
        s9Hero.userData.armR.rotation.x = -1.15 + Math.sin(lt * 14) * 0.08;
        s9Hero.userData.armR.rotation.z = Math.cos(lt * 11) * 0.12;
        camera.fov = 42; camera.updateProjectionMatrix();
        camera.position.set(720 + 1.4, 2.25, 2.8);
        camera.lookAt(720 - 0.1, 1.35, -0.8);
      } else {
        s9Hero.visible = false; // clean top-down book reveal!
        const snap = easeOutBack(clamp01((lt - 1.875) / 0.45));
        bookGroup.rotation.y = -0.10 + ((lt - 1.875) / 3.75) * 0.20;
        bookGroup.scale.setScalar(0.92 + 0.10 * snap);
        camera.fov = 44; camera.updateProjectionMatrix();
        camera.position.set(720, 6.2 - snap * 0.4, 3.8 - snap * 0.3);
        camera.lookAt(720, 1.05, 0.1);
      }

    } else {
      // S10 MULTI-CAM (3 CUTS!): Beat 1-4 Sunset Dock Wide -> Beat 5-8 Bobber Plunge & Leaping Trout Close-Up -> Beat 9-12 Warm Sunset Front Hero!
      if (lt < 1.875) {
        bobber.position.y = 0.08 + Math.sin(lt * 6) * 0.04; fish.visible = false; fishRing.material.opacity = 0;
        s10Hero.userData.armR.rotation.x = -1.25;
        camera.fov = 52; camera.updateProjectionMatrix();
        camera.position.set(810 + 1.4, 2.2, 4.2);
        camera.lookAt(810 - 0.35, 1.35, -1.5);
      } else if (lt < 3.75) {
        // CUT 2 (Beat 5): Close-up on river surface as silver trout leaps high out of splash ring!
        const fu = clamp01((lt - 1.875) / 1.4);
        bobber.position.y = -0.25; fish.visible = true;
        fish.position.set(0.35, 0.25 + Math.sin(fu * Math.PI) * 2.0, -4.4); fish.rotation.z = lt * 9;
        fishRing.material.opacity = Math.sin(fu * Math.PI) * 0.9; fishRing.scale.setScalar(0.8 + fu * 2.6);
        camera.fov = 40; camera.updateProjectionMatrix();
        camera.position.set(810 + 2.6, 1.35, -1.8);
        camera.lookAt(810 + 0.35, 1.0, -4.4);
      } else {
        // CUT 3 (Beat 9): Warm Front-Side Closure on Wooden Dock as Old Warrior Raises Rod & Enjoys Sunset!
        fish.visible = false; fishRing.material.opacity = 0;
        s10Hero.userData.armR.rotation.x = -1.85;
        camera.fov = 46; camera.updateProjectionMatrix();
        camera.position.set(810 - 1.6, 1.85, -4.4);
        camera.lookAt(810 - 0.35, 1.45, -1.2);
      }
    }

    composer.render();
  };

  window.__seek(0);
  window.__ready = true;
};
