/**
 * Zero-dependency 3D Canvas Projection Engines
 * Synchronized seamlessly with the Light/Dark Editorial Palette:
 *   Light: Alabaster (#F6F4EF) · Ink (#14181F) · Teal (#0D6E6E) · Amber (#B86E10)
 *   Dark:  Carbon (#0E1217)    · Ice (#F2F4F7) · Teal (#3FB8B0) · Amber (#E6A446)
 */
(() => {
  'use strict';

  function getPalette() {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    return dark
      ? {
          dark: true,
          teal: '#3fb8b0',
          tealSoft: 'rgba(63, 184, 176, 0.22)',
          tealGlow: 'rgba(63, 184, 176, 0.5)',
          amber: '#e6a446',
          amberSoft: 'rgba(230, 164, 70, 0.24)',
          amberGlow: 'rgba(230, 164, 70, 0.52)',
          danger: '#f06d63',
          dangerSoft: 'rgba(240, 109, 99, 0.26)',
          ink: 'rgba(242, 244, 247, 0.85)',
          wire: 'rgba(242, 244, 247, 0.14)',
          wireStrong: 'rgba(242, 244, 247, 0.26)',
          grid: 'rgba(242, 244, 247, 0.045)',
          discFillOracle: 'rgba(230, 164, 70, 0.16)',
          discFillPg: 'rgba(63, 184, 176, 0.16)',
        }
      : {
          dark: false,
          teal: '#0d6e6e',
          tealSoft: 'rgba(13, 110, 110, 0.16)',
          tealGlow: 'rgba(13, 110, 110, 0.35)',
          amber: '#b86e10',
          amberSoft: 'rgba(184, 110, 16, 0.18)',
          amberGlow: 'rgba(184, 110, 16, 0.38)',
          danger: '#b42318',
          dangerSoft: 'rgba(180, 35, 24, 0.22)',
          ink: 'rgba(20, 24, 31, 0.82)',
          wire: 'rgba(20, 24, 31, 0.12)',
          wireStrong: 'rgba(20, 24, 31, 0.24)',
          grid: 'rgba(20, 24, 31, 0.04)',
          discFillOracle: 'rgba(184, 110, 16, 0.13)',
          discFillPg: 'rgba(13, 110, 110, 0.13)',
        };
  }

  function rotY(p, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
  }

  function rotX(p, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c];
  }

  function project(p, cx, cy, fov, dist) {
    const z = p[2] + dist;
    const scale = fov / Math.max(0.2, z);
    return { x: cx + p[0] * scale, y: cy + p[1] * scale, s: scale, z };
  }

  function fitCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  /* ======================================================================
     1. Subtle Full-Viewport 3D Architectural Ambient Background
     ====================================================================== */
  const bgCanvas = document.getElementById('bgCanvas3D');
  let scrollFrac = 0;

  window.addEventListener(
    'scroll',
    () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollFrac = window.scrollY / max;
    },
    { passive: true }
  );

  const ambientNodes = [];
  for (let i = 0; i < 34; i++) {
    const angle = i * 0.72;
    const r = 2.6 + (i % 5) * 0.85;
    ambientNodes.push([
      Math.cos(angle) * r,
      ((i / 34) - 0.5) * 5.2,
      Math.sin(angle) * r,
    ]);
  }

  const ambientCubeVerts = [
    [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
    [-1, -1, 1],  [1, -1, 1],  [1, 1, 1],  [-1, 1, 1],
  ].map((v) => [v[0] * 1.45, v[1] * 1.45, v[2] * 1.45]);
  const cubeEdges = [
    [0,1],[1,2],[2,3],[3,0],
    [4,5],[5,6],[6,7],[7,4],
    [0,4],[1,5],[2,6],[3,7],
  ];

  function drawAmbient(t) {
    if (!bgCanvas) return;
    const { ctx, w, h } = fitCanvas(bgCanvas);
    const pal = getPalette();
    ctx.clearRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.5;
    const fov = Math.min(w, h) * 0.85;
    const ay = t * 0.00012 + scrollFrac * 1.1;
    const ax = 0.25 + scrollFrac * 0.55;

    // Gentle 3D wireframe octa/cube floating in the right background
    const cubePts = ambientCubeVerts.map((v) => {
      let p = rotY(v, ay * 0.9);
      p = rotX(p, ax * 0.8);
      return project([p[0] - 2.9, p[1] + 0.6, p[2] + 1.8], cx, cy, fov, 7.2);
    });
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    cubeEdges.forEach(([a, b]) => {
      ctx.moveTo(cubePts[a].x, cubePts[a].y);
      ctx.lineTo(cubePts[b].x, cubePts[b].y);
    });
    ctx.stroke();

    // Floating subtle constellation nodes
    const projNodes = ambientNodes.map((n) => {
      let p = rotY(n, ay);
      p = rotX(p, ax * 0.5);
      return project(p, cx, cy, fov, 7.8);
    });

    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    for (let i = 0; i < projNodes.length; i++) {
      for (let j = i + 1; j < projNodes.length; j++) {
        const dx = projNodes[i].x - projNodes[j].x;
        const dy = projNodes[i].y - projNodes[j].y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 14000) {
          ctx.moveTo(projNodes[i].x, projNodes[i].y);
          ctx.lineTo(projNodes[j].x, projNodes[j].y);
        }
      }
    }
    ctx.stroke();

    projNodes.forEach((p, idx) => {
      const r = Math.max(1.2, p.s * 0.026);
      ctx.fillStyle = idx % 3 === 0 ? pal.tealSoft : pal.wire;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  /* ======================================================================
     2. Hero Interactive 3D Engineering Rig (DB Pipeline / RF Radar / IoT)
     ====================================================================== */
  const heroCanvas = document.getElementById('heroCanvas3D');
  const heroState = {
    mode: 'pipeline', // 'pipeline' | 'radar' | 'iot'
    direction: 1,     // 1 = Oracle -> PG, -1 = PG -> Oracle
    yaw: -0.45,
    pitch: 0.34,
    targetYaw: -0.45,
    targetPitch: 0.34,
    autoSpin: true,
    dragging: false,
    lastX: 0,
    lastY: 0,
  };

  function bindHeroOrbit() {
    if (!heroCanvas) return;
    heroCanvas.addEventListener('pointerdown', (e) => {
      heroState.dragging = true;
      heroState.autoSpin = false;
      heroState.lastX = e.clientX;
      heroState.lastY = e.clientY;
      heroCanvas.setPointerCapture(e.pointerId);
    });
    heroCanvas.addEventListener('pointermove', (e) => {
      if (!heroState.dragging) return;
      const dx = e.clientX - heroState.lastX;
      const dy = e.clientY - heroState.lastY;
      heroState.lastX = e.clientX;
      heroState.lastY = e.clientY;
      heroState.targetYaw += dx * 0.0085;
      heroState.targetPitch = Math.max(-1.05, Math.min(1.05, heroState.targetPitch + dy * 0.0075));
    });
    const endDrag = () => { heroState.dragging = false; };
    heroCanvas.addEventListener('pointerup', endDrag);
    heroCanvas.addEventListener('pointercancel', endDrag);
  }
  bindHeroOrbit();

  // Precomputed 3D IoT lattice points (icosa-like shell)
  const iotNodes = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < 22; i++) {
    const y = 1 - (i / 21) * 2;
    const rad = Math.sqrt(Math.max(0, 1 - y * y));
    const th = golden * i;
    iotNodes.push([Math.cos(th) * rad * 1.45, y * 1.15, Math.sin(th) * rad * 1.45]);
  }

  function transformHero(p) {
    let q = rotY(p, heroState.yaw);
    q = rotX(q, heroState.pitch);
    return q;
  }

  function drawRing3D(ctx, cx, cy, fov, dist, radius, yOffset, tiltX, tiltZ, color, lw, dash = []) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.setLineDash(dash);
    ctx.beginPath();
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      let p = [Math.cos(a) * radius, yOffset, Math.sin(a) * radius];
      p = rotX(p, tiltX);
      const c = Math.cos(tiltZ), s = Math.sin(tiltZ);
      p = [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]];
      const pr = project(transformHero(p), cx, cy, fov, dist);
      if (i === 0) ctx.moveTo(pr.x, pr.y);
      else ctx.lineTo(pr.x, pr.y);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawCylinderStack(ctx, cx, cy, fov, dist, baseX, baseY, radius, layers, colorStroke, colorFill, label, t, pulsePhase) {
    const discs = [];
    for (let l = 0; l < layers; l++) {
      const y = baseY + (l - (layers - 1) / 2) * 0.34 + Math.sin(t * 0.002 + pulsePhase + l * 0.4) * 0.025;
      const pts = [];
      const steps = 36;
      let avgZ = 0;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const world = [baseX + Math.cos(a) * radius, y, Math.sin(a) * radius];
        const pr = project(transformHero(world), cx, cy, fov, dist);
        pts.push(pr);
        avgZ += pr.z;
      }
      discs.push({ pts, z: avgZ / pts.length, y });
    }
    discs.sort((a, b) => b.z - a.z);

    discs.forEach((d, idx) => {
      ctx.beginPath();
      d.pts.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.closePath();
      ctx.fillStyle = colorFill;
      ctx.fill();
      ctx.strokeStyle = colorStroke;
      ctx.lineWidth = idx === discs.length - 1 ? 2 : 1.45;
      ctx.stroke();
    });

    // Vertical ribs for crisp 3D cylindrical volume
    [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5].forEach((a) => {
      const pTop = project(
        transformHero([baseX + Math.cos(a) * radius, baseY - ((layers - 1) / 2) * 0.34, Math.sin(a) * radius]),
        cx, cy, fov, dist
      );
      const pBot = project(
        transformHero([baseX + Math.cos(a) * radius, baseY + ((layers - 1) / 2) * 0.34, Math.sin(a) * radius]),
        cx, cy, fov, dist
      );
      ctx.beginPath();
      ctx.moveTo(pTop.x, pTop.y);
      ctx.lineTo(pBot.x, pBot.y);
      ctx.strokeStyle = colorStroke;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.globalAlpha = 1;
    });

    const lblPt = project(transformHero([baseX, baseY + 0.92, 0]), cx, cy, fov, dist);
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = colorStroke;
    ctx.fillText(label, lblPt.x, lblPt.y);
  }

  function quadBezier3D(p0, p1, p2, u) {
    const k = 1 - u;
    return [
      k * k * p0[0] + 2 * k * u * p1[0] + u * u * p2[0],
      k * k * p0[1] + 2 * k * u * p1[1] + u * u * p2[1],
      k * k * p0[2] + 2 * k * u * p1[2] + u * u * p2[2],
    ];
  }

  function drawHero3D(t) {
    if (!heroCanvas) return;
    const { ctx, w, h } = fitCanvas(heroCanvas);
    const pal = getPalette();
    ctx.clearRect(0, 0, w, h);

    if (heroState.autoSpin && !heroState.dragging) {
      heroState.targetYaw += heroState.mode === 'radar' ? 0.0055 : 0.0034;
    }
    heroState.yaw += (heroState.targetYaw - heroState.yaw) * 0.09;
    heroState.pitch += (heroState.targetPitch - heroState.pitch) * 0.09;

    const cx = w * 0.5;
    const cy = h * 0.5;
    const fov = Math.min(w, h) * 1.18;
    const dist = 5.4;

    // 3D Floor Reference Grid
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (let g = -3; g <= 3; g++) {
      const a = project(transformHero([g * 0.72, 1.38, -2.16]), cx, cy, fov, dist);
      const b = project(transformHero([g * 0.72, 1.38, 2.16]), cx, cy, fov, dist);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();

      const c = project(transformHero([-2.16, 1.38, g * 0.72]), cx, cy, fov, dist);
      const d = project(transformHero([2.16, 1.38, g * 0.72]), cx, cy, fov, dist);
      ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.stroke();
    }

    // Outer Orbital Antenna / Gyroscope Rings
    const ringSpeed = heroState.mode === 'radar' ? 0.00095 : 0.0004;
    const ringAlpha = heroState.mode === 'radar' ? 0.85 : 0.38;
    ctx.globalAlpha = ringAlpha;
    drawRing3D(ctx, cx, cy, fov, dist, 2.12, 0, 0.2, Math.sin(t * ringSpeed) * 0.35, pal.teal, heroState.mode === 'radar' ? 1.8 : 1.1, [6, 6]);
    drawRing3D(ctx, cx, cy, fov, dist, 1.82, 0, 1.05, Math.cos(t * ringSpeed * 1.1) * 0.45, pal.amber, heroState.mode === 'radar' ? 1.6 : 1, []);
    ctx.globalAlpha = 1;

    if (heroState.mode === 'pipeline') {
      // Curved bidirectional conduits
      const pL = [-1.18, 0, 0];
      const pR = [1.18, 0, 0];
      const lanes = [
        { mid: [0, -0.78, 0.42], col: pal.amber, label: 'TABLES' },
        { mid: [0, 0.0, -0.62],  col: pal.teal,  label: 'VIEWS' },
        { mid: [0, 0.78, 0.42],  col: pal.teal,  label: 'PROCS' },
      ];

      lanes.forEach((lane, li) => {
        ctx.beginPath();
        for (let i = 0; i <= 32; i++) {
          const u = i / 32;
          const pt = project(transformHero(quadBezier3D(pL, lane.mid, pR, u)), cx, cy, fov, dist);
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle = lane.col;
        ctx.globalAlpha = 0.34;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.globalAlpha = 1;

        // Animated bidirectional packets
        for (let pk = 0; pk < 3; pk++) {
          let u = ((t * 0.00048 + pk / 3 + li * 0.14) % 1);
          if (heroState.direction === -1) u = 1 - u;
          const world = quadBezier3D(pL, lane.mid, pR, u);
          const pr = project(transformHero(world), cx, cy, fov, dist);
          const rad = Math.max(3, pr.s * 0.068);

          ctx.fillStyle = heroState.direction === 1 ? pal.tealGlow : pal.amberGlow;
          ctx.beginPath();
          ctx.arc(pr.x, pr.y, rad * 2.1, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = heroState.direction === 1 ? pal.teal : pal.amber;
          ctx.beginPath();
          ctx.arc(pr.x, pr.y, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Oracle & PostgreSQL cylindrical stacks (depth-sorted)
      const zOra = transformHero(pL)[2];
      const zPg = transformHero(pR)[2];
      const drawOra = () => drawCylinderStack(ctx, cx, cy, fov, dist, -1.18, -0.05, 0.62, 4, pal.amber, pal.discFillOracle, 'ORACLE', t, 0);
      const drawPg  = () => drawCylinderStack(ctx, cx, cy, fov, dist,  1.18, -0.05, 0.62, 4, pal.teal,  pal.discFillPg,     'POSTGRESQL', t, 2.2);
      if (zOra > zPg) { drawOra(); drawPg(); } else { drawPg(); drawOra(); }

      // Direction badge in 3D center
      const midPt = project(transformHero([0, -1.18, 0]), cx, cy, fov, dist);
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = pal.ink;
      ctx.fillText(heroState.direction === 1 ? 'ORACLE  →  POSTGRESQL' : 'POSTGRESQL  →  ORACLE', midPt.x, midPt.y);

    } else if (heroState.mode === 'radar') {
      // 4G/5G Antenna + Expanding mmWave Radiation Shells
      const mastBot = project(transformHero([0, 1.35, 0]), cx, cy, fov, dist);
      const mastTop = project(transformHero([0, -0.85, 0]), cx, cy, fov, dist);
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(mastBot.x, mastBot.y);
      ctx.lineTo(mastTop.x, mastTop.y);
      ctx.stroke();

      // Antenna dipole fins
      [[-0.45, -0.55], [0.45, -0.55], [-0.3, -0.85], [0.3, -0.85]].forEach(([fx, fy]) => {
        const p1 = project(transformHero([0, fy + 0.12, 0]), cx, cy, fov, dist);
        const p2 = project(transformHero([fx, fy - 0.18, 0]), cx, cy, fov, dist);
        ctx.strokeStyle = pal.teal;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
      });

      // Expanding radiation pattern rings (torus approximation)
      for (let i = 0; i < 5; i++) {
        const phase = ((t * 0.00055 + i / 5) % 1);
        const r = 0.25 + phase * 1.95;
        ctx.globalAlpha = (1 - phase) * 0.85;
        drawRing3D(ctx, cx, cy, fov, dist, r, -0.7, 0.0, 0.0, i % 2 === 0 ? pal.teal : pal.amber, 2.1);
        drawRing3D(ctx, cx, cy, fov, dist, r * 0.78, -0.45 + phase * 0.7, 0.45, 0.25, pal.teal, 1.3);
      }
      ctx.globalAlpha = 1;

      const cap = project(transformHero([0, -1.25, 0]), cx, cy, fov, dist);
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = pal.ink;
      ctx.fillText('DRDL · 4G/5G RADIATION FIELD', cap.x, cap.y);

    } else {
      // IoT / Embedded Sensor Node 3D Lattice
      const pts = iotNodes.map((n, i) => {
        const pulse = 1 + Math.sin(t * 0.002 + i) * 0.05;
        return project(transformHero([n[0] * pulse, n[1] * pulse, n[2] * pulse]), cx, cy, fov, dist);
      });

      ctx.lineWidth = 1.15;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const a = iotNodes[i], b = iotNodes[j];
          const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
          if (d < 1.25) {
            ctx.strokeStyle = (i + j) % 3 === 0 ? pal.amberSoft : pal.tealSoft;
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw central ESP32/Arduino hub node
      const hub = project(transformHero([0, 0, 0]), cx, cy, fov, dist);
      ctx.fillStyle = pal.tealGlow;
      ctx.beginPath(); ctx.arc(hub.x, hub.y, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = pal.teal;
      ctx.beginPath(); ctx.arc(hub.x, hub.y, 7, 0, Math.PI * 2); ctx.fill();

      pts.forEach((p, idx) => {
        const r = Math.max(2.6, p.s * 0.052);
        ctx.fillStyle = idx % 4 === 0 ? pal.amber : pal.teal;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      });

      const cap = project(transformHero([0, -1.42, 0]), cx, cy, fov, dist);
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = pal.ink;
      ctx.fillText('ESP32 · mmWAVE · DHT11 MESH', cap.x, cap.y);
    }
  }

  /* ======================================================================
     3. Project 02: 3D mmWave Radar Dome Mini-Canvas
     ====================================================================== */
  const radarCanvas = document.getElementById('radarCanvas3D');
  const radarState = { scenario: 'idle' };

  function drawRadarDome(t) {
    if (!radarCanvas) return;
    const { ctx, w, h } = fitCanvas(radarCanvas);
    const pal = getPalette();
    ctx.clearRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.64;
    const fov = Math.min(w, h) * 1.45;
    const dist = 4.6;
    const yaw = Math.sin(t * 0.0005) * 0.35;
    const pitch = 0.55;

    const xf = (p) => rotX(rotY(p, yaw), pitch);

    // 3D base concentric range rings
    [0.65, 1.15, 1.65].forEach((r, idx) => {
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        const pr = project(xf([Math.cos(a) * r, 0, Math.sin(a) * r]), cx, cy, fov, dist);
        if (i === 0) ctx.moveTo(pr.x, pr.y);
        else ctx.lineTo(pr.x, pr.y);
      }
      ctx.strokeStyle = idx === 2 ? pal.wireStrong : pal.wire;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    });

    // Sweeping radar beam
    const sweep = (t * 0.0018) % (Math.PI * 2);
    const origin = project(xf([0, 0, 0]), cx, cy, fov, dist);
    const edgeA = project(xf([Math.cos(sweep) * 1.65, 0, Math.sin(sweep) * 1.65]), cx, cy, fov, dist);
    const edgeB = project(xf([Math.cos(sweep - 0.55) * 1.65, 0, Math.sin(sweep - 0.55) * 1.65]), cx, cy, fov, dist);

    const coneColor =
      radarState.scenario === 'human'
        ? pal.dangerSoft
        : radarState.scenario === 'animal'
        ? pal.amberSoft
        : pal.tealSoft;
    ctx.beginPath();
    ctx.moveTo(origin.x, origin.y);
    ctx.lineTo(edgeA.x, edgeA.y);
    ctx.lineTo(edgeB.x, edgeB.y);
    ctx.closePath();
    ctx.fillStyle = coneColor;
    ctx.fill();

    // Vertical mmWave hemisphere arcs
    [0, Math.PI * 0.33, Math.PI * 0.66].forEach((ang) => {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const th = (i / 24) * Math.PI;
        const rad = 1.5;
        const p = [Math.cos(th) * rad * Math.cos(ang), -Math.sin(th) * rad * 0.72, Math.cos(th) * rad * Math.sin(ang)];
        const pr = project(xf(p), cx, cy, fov, dist);
        if (i === 0) ctx.moveTo(pr.x, pr.y);
        else ctx.lineTo(pr.x, pr.y);
      }
      ctx.strokeStyle = pal.wire;
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Sensor beacon center
    ctx.fillStyle = pal.teal;
    ctx.beginPath(); ctx.arc(origin.x, origin.y, 4.5, 0, Math.PI * 2); ctx.fill();

    // Scenario target blip
    if (radarState.scenario !== 'idle') {
      const targetPos = radarState.scenario === 'human' ? [0.75, -0.35, -0.35] : [-0.68, -0.1, 0.5];
      const tp = project(xf(targetPos), cx, cy, fov, dist);
      const col = radarState.scenario === 'human' ? pal.danger : pal.amber;
      const pulseR = 8 + ((t * 0.03) % 18);

      ctx.strokeStyle = col;
      ctx.globalAlpha = Math.max(0.15, 1 - pulseR / 26);
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(tp.x, tp.y, pulseR, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;

      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(tp.x, tp.y, 6, 0, Math.PI * 2); ctx.fill();

      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(radarState.scenario === 'human' ? 'PERSON · ALERT' : 'ANIMAL · FILTERED', tp.x, tp.y - 14);
    }
  }

  /* ======================================================================
     Public API & Animation Loop
     ====================================================================== */
  window.Purna3D = {
    setMode(mode) {
      heroState.mode = mode;
      heroState.autoSpin = true;
    },
    flipFlow() {
      heroState.direction *= -1;
      return heroState.direction;
    },
    setDirection(dir) {
      heroState.direction = dir;
    },
    resetOrbit() {
      heroState.targetYaw = -0.45;
      heroState.targetPitch = 0.34;
      heroState.autoSpin = true;
    },
    setRadarScenario(s) {
      radarState.scenario = s;
    },
  };

  function tick(t) {
    drawAmbient(t);
    drawHero3D(t);
    drawRadarDome(t);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
