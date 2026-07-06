/* PROJECT HELA — interactive wireframe globe with memory dots.
   Echoes the Stark Globe from HELA's actual HUD. Drag to spin; click a dot. */

(function () {
  const canvas = document.getElementById("globe");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const card = document.getElementById("dotCard");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const DOT_TYPES = [
    { type: "SEMANTIC MEMORY", color: "#22D3EE", facts: [
      "HELA stores facts about her world as semantic memory — auto-updating, injected at boot.",
      "A Haiku-class model captures new facts live, mid-conversation.",
    ]},
    { type: "EPISODIC MEMORY", color: "#67E8F9", facts: [
      "Every day gets its own episodic log, compressed at 3am so context stays flat forever.",
      "Ask her about yesterday. She actually remembers it.",
    ]},
    { type: "EMOTIONAL MEMORY", color: "#0EA5B7", facts: [
      "Mood, energy, and stress tracked per exchange. She changes tone when it matters.",
    ]},
    { type: "GOALS", color: "#A5F3FC", facts: [
      "Spoken goals become tracked goals. Dots on her HUD scale to real ones.",
    ]},
    { type: "VISION", color: "#22D3EE", facts: [
      "She sees. Presence, faces, expressions — and a gimbal she moves herself.",
      "One command — 'close your eyes' — and the camera light goes physically dark.",
    ]},
    { type: "SYSTEM", color: "#7DD3FC", facts: [
      "Runs on a Mac Mini M4. Always on. Nightly self-backup.",
    ]},
  ];

  // --- build sphere points ---
  const N = 42;
  const dots = [];
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = i * 2.39996; // golden angle
    const t = DOT_TYPES[i % DOT_TYPES.length];
    dots.push({
      x: Math.cos(theta) * r, y, z: Math.sin(theta) * r,
      color: t.color, type: t.type,
      fact: t.facts[i % t.facts.length],
    });
  }

  let W, H, CX, CY, R;
  function resize() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * devicePixelRatio;
    canvas.height = rect.height * devicePixelRatio;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    W = rect.width; H = rect.height;
    CX = W / 2; CY = H / 2; R = Math.min(W, H) * 0.36;
  }
  resize();
  window.addEventListener("resize", resize);

  let rotY = 0.4, rotX = -0.25;
  let velY = reduceMotion ? 0 : 0.0035, velX = 0;
  let dragging = false, lastX = 0, lastY = 0, moved = 0;

  function project(p) {
    // rotate around Y then X
    const cy = Math.cos(rotY), sy = Math.sin(rotY);
    const cx = Math.cos(rotX), sx = Math.sin(rotX);
    let x = p.x * cy + p.z * sy;
    let z = -p.x * sy + p.z * cy;
    let y = p.y * cx - z * sx;
    z = p.y * sx + z * cx;
    return { sx: CX + x * R, sy: CY + y * R, z };
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // wireframe: latitude + longitude ellipses
    ctx.lineWidth = 1;
    for (let i = 1; i < 6; i++) {
      const y = -1 + (i / 3) * 1 - 0; // -1..1 spread below
    }
    // latitudes
    for (let lat = -60; lat <= 60; lat += 30) {
      ctx.beginPath();
      for (let lon = 0; lon <= 360; lon += 6) {
        const la = (lat * Math.PI) / 180, lo = (lon * Math.PI) / 180;
        const p = project({ x: Math.cos(la) * Math.cos(lo), y: Math.sin(la), z: Math.cos(la) * Math.sin(lo) });
        lon === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy);
      }
      ctx.strokeStyle = "rgba(34, 211, 238, 0.10)";
      ctx.stroke();
    }
    // longitudes
    for (let lon = 0; lon < 180; lon += 30) {
      ctx.beginPath();
      for (let lat = 0; lat <= 360; lat += 6) {
        const la = (lat * Math.PI) / 180, lo = (lon * Math.PI) / 180;
        const p = project({ x: Math.cos(la) * Math.cos(lo), y: Math.sin(la), z: Math.cos(la) * Math.sin(lo) });
        lat === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy);
      }
      ctx.strokeStyle = "rgba(34, 211, 238, 0.10)";
      ctx.stroke();
    }


    // inner counter-rotating core (echoes the HUD)
    ctx.save();
    ctx.translate(CX, CY);
    ctx.rotate(-rotY * 1.6);
    ctx.strokeStyle = "rgba(34, 211, 238, 0.22)";
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(0, 0, R * 0.34, 0.3, Math.PI * 1.4); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, R * 0.26, Math.PI, Math.PI * 2.2); ctx.stroke();
    ctx.restore();

    // orbital ring
    ctx.save();
    ctx.translate(CX, CY);
    ctx.rotate(rotY * 0.5);
    ctx.strokeStyle = "rgba(34, 211, 238, 0.12)";
    ctx.beginPath(); ctx.ellipse(0, 0, R * 1.18, R * 0.30, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    // memory dots, back-to-front
    const projected = dots.map((d) => ({ ...project(d), d }));
    projected.sort((a, b) => a.z - b.z);
    for (const p of projected) {
      const scale = 0.6 + ((p.z + 1) / 2) * 0.8;
      const alpha = 0.25 + ((p.z + 1) / 2) * 0.75;
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, 3.2 * scale, 0, Math.PI * 2);
      ctx.fillStyle = p.d.color;
      ctx.globalAlpha = alpha;
      ctx.fill();
      if (p.z > 0.2) {
        ctx.globalAlpha = alpha * 0.25;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 7 * scale, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      p.hitR = Math.max(10, 7 * scale);
    }
    canvas._projected = projected;
  }

  function tick() {
    if (!dragging) {
      rotY += velY; rotX += velX;
      velX *= 0.95;
      if (!reduceMotion) velY = velY * 0.98 + 0.0035 * 0.02; // ease back to ambient spin
      rotX = Math.max(-1.2, Math.min(1.2, rotX));
    }
    draw();
    requestAnimationFrame(tick);
  }

  function pointerPos(e) {
    const rect = canvas.getBoundingClientRect();
    const src = e.touches ? e.touches[0] : e;
    return { x: src.clientX - rect.left, y: src.clientY - rect.top };
  }

  function down(e) { dragging = true; moved = 0; const p = pointerPos(e); lastX = p.x; lastY = p.y; }
  function move(e) {
    if (!dragging) return;
    const p = pointerPos(e);
    const dx = p.x - lastX, dy = p.y - lastY;
    moved += Math.abs(dx) + Math.abs(dy);
    rotY += dx * 0.006; rotX += dy * 0.006;
    velY = dx * 0.0015; velX = dy * 0.0008;
    lastX = p.x; lastY = p.y;
    if (e.touches) e.preventDefault();
  }
  function up(e) {
    if (dragging && moved < 6) handleClick(e);
    dragging = false;
  }

  function handleClick(e) {
    const rect = canvas.getBoundingClientRect();
    const src = e.changedTouches ? e.changedTouches[0] : e;
    const x = src.clientX - rect.left, y = src.clientY - rect.top;
    const hits = (canvas._projected || []).filter(
      (p) => p.z > -0.1 && Math.hypot(p.sx - x, p.sy - y) < p.hitR
    );
    if (!hits.length) { card.classList.remove("show"); return; }
    const hit = hits[hits.length - 1];
    card.innerHTML =
      '<span class="type" style="color:' + hit.d.color + '">' + hit.d.type + "</span>" + hit.d.fact;
    const cardW = 260;
    card.style.left = Math.min(Math.max(8, x + 14), rect.width - cardW - 8) + "px";
    card.style.top = Math.max(8, y - 10) + "px";
    card.classList.add("show");
    clearTimeout(card._t);
    card._t = setTimeout(() => card.classList.remove("show"), 5000);
  }

  canvas.addEventListener("mousedown", down);
  window.addEventListener("mousemove", move);
  window.addEventListener("mouseup", up);
  canvas.addEventListener("touchstart", down, { passive: true });
  canvas.addEventListener("touchmove", move, { passive: false });
  canvas.addEventListener("touchend", up);

  tick();
})();
