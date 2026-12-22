/* =====================================================================
   المحاكيات والتجارب التفاعلية — فيزياء الصف العاشر
   مدرسة المعارف الحلقة الثالثة بنين
   7 HTML5 Canvas interactive physics labs with live readouts & formulas
   ===================================================================== */

(function () {
  "use strict";

  function drawArrow(ctx, x1, y1, x2, y2, color, label = "", width = 3) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 3) return;
    const angle = Math.atan2(dy, dx);
    const head = Math.min(12, Math.max(7, len * 0.25));

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(angle - Math.PI / 6), y2 - head * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(x2 - head * Math.cos(angle + Math.PI / 6), y2 - head * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();

    if (label) {
      ctx.font = "bold 12px Cairo, sans-serif";
      const lx = x2 + Math.cos(angle) * 14;
      const ly = y2 + Math.sin(angle) * 14;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, lx, ly);
    }
    ctx.restore();
  }

  function drawGrid(ctx, w, h, step = 30) {
    ctx.save();
    ctx.strokeStyle = "rgba(148,163,184,0.12)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* -------------------------------------------------------------------
     1) Force Vector & Free-Body Diagram Lab (Lesson 1)
     ------------------------------------------------------------------- */
  function initForceVectorLab() {
    const canvas = document.getElementById("simForcesCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const f1Mag = document.getElementById("f1Mag");
    const f1Ang = document.getElementById("f1Ang");
    const f2Mag = document.getElementById("f2Mag");
    const f2Ang = document.getElementById("f2Ang");

    function render() {
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const scale = 2.0;

      const m1 = Number(f1Mag.value);
      const a1 = (Number(f1Ang.value) * Math.PI) / 180;
      const m2 = Number(f2Mag.value);
      const a2 = (Number(f2Ang.value) * Math.PI) / 180;

      document.getElementById("f1MagVal").textContent = `${m1} N`;
      document.getElementById("f1AngVal").textContent = `${f1Ang.value}°`;
      document.getElementById("f2MagVal").textContent = `${m2} N`;
      document.getElementById("f2AngVal").textContent = `${f2Ang.value}°`;

      const f1x = m1 * Math.cos(a1);
      const f1y = m1 * Math.sin(a1);
      const f2x = m2 * Math.cos(a2);
      const f2y = m2 * Math.sin(a2);

      const fx = f1x + f2x;
      const fy = f1y + f2y;
      const fnet = Math.hypot(fx, fy);
      const netAng = (Math.atan2(fy, fx) * 180) / Math.PI;

      document.getElementById("fnetVal").textContent = `${fnet.toFixed(1)} N`;
      document.getElementById("fnetAngVal").textContent = fnet < 0.2 ? "متزن" : `${netAng.toFixed(1)}°`;
      document.getElementById("fnetXVal").textContent = `${fx.toFixed(1)} N`;
      document.getElementById("fnetYVal").textContent = `${fy.toFixed(1)} N`;

      ctx.clearRect(0, 0, w, h);
      drawGrid(ctx, w, h, 32);

      // Axes
      ctx.strokeStyle = "rgba(148,163,184,0.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, cy); ctx.lineTo(w, cy);
      ctx.moveTo(cx, 0); ctx.lineTo(cx, h);
      ctx.stroke();

      // Axis labels
      ctx.fillStyle = "#9eb3d1";
      ctx.font = "12px Cairo, sans-serif";
      ctx.fillText("+x (شرق)", w - 58, cy - 8);
      ctx.fillText("+y (شمال)", cx + 8, 18);

      // Body block
      ctx.fillStyle = "#1e3a5f";
      ctx.strokeStyle = "#d4af37";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(cx - 24, cy - 24, 48, 48, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f3d77c";
      ctx.font = "bold 12px JetBrains Mono, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("m", cx, cy);

      // Vectors (screen y inverted)
      drawArrow(ctx, cx, cy, cx + f1x * scale, cy - f1y * scale, "#22d3ee", "F₁", 3);
      drawArrow(ctx, cx, cy, cx + f2x * scale, cy - f2y * scale, "#fbbf24", "F₂", 3);
      if (fnet > 0.5) {
        drawArrow(ctx, cx, cy, cx + fx * scale, cy - fy * scale, "#34d399", "Fnet", 4);
      }

      // Status caption
      ctx.fillStyle = fnet < 0.5 ? "#34d399" : "#eef4ff";
      ctx.font = "bold 13px Cairo, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(
        fnet < 0.5 ? "الحالة: اتزان (ΣF = 0)" : "الحالة: غير متزن — يتسارع باتجاه Fnet",
        w - 16,
        h - 18
      );
    }

    [f1Mag, f1Ang, f2Mag, f2Ang].forEach((el) => el.addEventListener("input", render));
    render();
  }

  /* -------------------------------------------------------------------
     2) Static & Kinetic Friction Lab (Lesson 1)
     ------------------------------------------------------------------- */
  function initFrictionLab() {
    const canvas = document.getElementById("simFrictionCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const surfaceSel = document.getElementById("fricSurface");
    const massSlider = document.getElementById("fricMass");
    const appSlider = document.getElementById("fricApp");

    const surfaces = {
      wood: { name: "خشب على خشب", us: 0.45, uk: 0.30, color: "#6b4423" },
      asphalt: { name: "إطار مطاطي على أسفلت جاف", us: 0.85, uk: 0.65, color: "#334155" },
      ice: { name: "فولاذ على جليد", us: 0.10, uk: 0.05, color: "#38bdf8" },
      lube: { name: "معدن مشحّم (تزييت)", us: 0.18, uk: 0.10, color: "#475569" }
    };

    let blockX = 120;
    let vel = 0;

    function compute() {
      const s = surfaces[surfaceSel.value];
      const m = Number(massSlider.value);
      const g = 9.79;
      const fApp = Number(appSlider.value);
      const fn = m * g;
      const fsMax = s.us * fn;
      const fk = s.uk * fn;
      const moving = vel > 0.15 || fApp > fsMax;
      const fric = moving ? fk : Math.min(fApp, fsMax);
      const fnet = moving ? fApp - fk : 0;
      const acc = moving ? fnet / m : 0;
      return { s, m, g, fApp, fn, fsMax, fk, moving, fric, fnet, acc };
    }

    function updateUI(d) {
      document.getElementById("fricMassVal").textContent = `${d.m} kg`;
      document.getElementById("fricAppVal").textContent = `${d.fApp} N`;
      document.getElementById("fricFnVal").textContent = `${d.fn.toFixed(1)} N`;
      document.getElementById("fricFsMaxVal").textContent = `${d.fsMax.toFixed(1)} N`;
      document.getElementById("fricFkVal").textContent = `${d.fk.toFixed(1)} N`;
      document.getElementById("fricStateVal").textContent = d.moving ? `يتحرك (a=${d.acc.toFixed(2)} m/s²)` : "ساكن (احتكاك سكوني)";
    }

    let last = performance.now();
    function tick(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const d = compute();
      if (d.moving) {
        vel += d.acc * dt * 8;
        if (vel < 0) vel = 0;
        blockX += vel * dt * 16;
        if (blockX > canvas.width - 110) {
          blockX = 90;
        }
      } else {
        vel = 0;
      }

      updateUI(d);

      const w = canvas.width;
      const h = canvas.height;
      const groundY = h - 75;
      ctx.clearRect(0, 0, w, h);
      drawGrid(ctx, w, h, 30);

      // Surface strip
      ctx.fillStyle = d.s.color;
      ctx.fillRect(0, groundY, w, 75);
      ctx.strokeStyle = "#d4af37";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(w, groundY);
      ctx.stroke();

      // Surface label
      ctx.fillStyle = "#eef4ff";
      ctx.font = "bold 13px Cairo, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(`السطح: ${d.s.name}  |  μs = ${d.s.us}  |  μk = ${d.s.uk}`, w - 18, groundY + 34);

      // Block
      const bw = 72;
      const bh = 54;
      const bx = blockX;
      const by = groundY - bh;
      ctx.fillStyle = d.moving ? "#0f766e" : "#1e3a5f";
      ctx.strokeStyle = d.moving ? "#34d399" : "#d4af37";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fff";
      ctx.font = "bold 13px Cairo, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`${d.m} kg`, bx + bw / 2, by + bh / 2 + 4);

      // Force arrows
      const cx = bx + bw / 2;
      const cy = by + bh / 2;
      const scale = 0.55;
      if (d.fApp > 0) {
        drawArrow(ctx, bx + bw, cy, bx + bw + Math.min(130, d.fApp * scale), cy, "#22d3ee", `F=${d.fApp}N`, 3);
      }
      if (d.fric > 0) {
        drawArrow(ctx, bx, cy + 8, bx - Math.min(115, d.fric * scale), cy + 8, "#fb7185", `f=${d.fric.toFixed(0)}N`, 3);
      }
      drawArrow(ctx, cx, by, cx, by - Math.min(85, d.fn * 0.35), "#a78bfa", "FN", 2.5);
      drawArrow(ctx, cx, groundY - 6, cx, groundY + 46, "#fbbf24", "W", 2.5);

      // Mini status bar top
      ctx.fillStyle = d.moving ? "#34d399" : "#fbbf24";
      ctx.font = "bold 13px Cairo, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(
        d.moving ? "انزلقت الكتلة! انخفض الاحتكاك من fs,max إلى fk" : "الكتلة ساكنة: fs = Fapp ≤ fs,max",
        w - 18,
        28
      );

      requestAnimationFrame(tick);
    }

    document.getElementById("fricResetBtn").addEventListener("click", () => {
      blockX = 120;
      vel = 0;
      appSlider.value = 0;
    });

    requestAnimationFrame(tick);
  }

  /* -------------------------------------------------------------------
     3) Weight & Gravity Explorer (Lesson 1)
     ------------------------------------------------------------------- */
  function initWeightLab() {
    const canvas = document.getElementById("simWeightCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const locSel = document.getElementById("weightLoc");
    const massSlider = document.getElementById("weightMass");

    const locations = {
      uae: { name: "الإمارات العربية المتحدة", g: 9.79, color: "#34d399" },
      equator: { name: "خط الاستواء", g: 9.78, color: "#fbbf24" },
      pole: { name: "القطب الشمالي", g: 9.83, color: "#22d3ee" },
      everest: { name: "قمة جبل إفرست", g: 9.77, color: "#a78bfa" },
      moon: { name: "سطح القمر", g: 1.62, color: "#94a3b8" },
      mars: { name: "كوكب المريخ", g: 3.72, color: "#fb7185" }
    };

    function render() {
      const m = Number(massSlider.value);
      const loc = locations[locSel.value];
      const wUAE = m * 9.79;
      const wHere = m * loc.g;

      document.getElementById("weightMassVal").textContent = `${m} kg`;
      document.getElementById("weightGVal").textContent = `${loc.g} m/s²`;
      document.getElementById("weightHereVal").textContent = `${wHere.toFixed(1)} N`;
      document.getElementById("weightUaeVal").textContent = `${wUAE.toFixed(1)} N`;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      drawGrid(ctx, w, h, 30);

      // Draw comparison bars
      const maxW = 100 * 9.83;
      const barBaseY = h - 48;
      const maxBarH = h - 105;

      const uaeH = (wUAE / maxW) * maxBarH;
      const hereH = (wHere / maxW) * maxBarH;

      // UAE Bar
      ctx.fillStyle = "rgba(52,211,153,0.85)";
      ctx.beginPath();
      ctx.roundRect(140, barBaseY - uaeH, 100, uaeH, [10, 10, 0, 0]);
      ctx.fill();
      ctx.fillStyle = "#eef4ff";
      ctx.font = "bold 13px Cairo, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("الإمارات", 190, barBaseY + 22);
      ctx.fillStyle = "#34d399";
      ctx.fillText(`${wUAE.toFixed(1)} N`, 190, barBaseY - uaeH - 12);

      // Selected location Bar
      ctx.fillStyle = loc.color;
      ctx.beginPath();
      ctx.roundRect(320, barBaseY - hereH, 100, hereH, [10, 10, 0, 0]);
      ctx.fill();
      ctx.fillStyle = "#eef4ff";
      ctx.fillText(loc.name, 370, barBaseY + 22);
      ctx.fillStyle = loc.color;
      ctx.fillText(`${wHere.toFixed(1)} N`, 370, barBaseY - hereH - 12);

      // Spring scale visual on left
      ctx.strokeStyle = "#d4af37";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(60, 24);
      const springLen = 40 + (wHere / maxW) * 110;
      for (let i = 0; i < 8; i++) {
        ctx.lineTo(i % 2 === 0 ? 48 : 72, 24 + ((i + 1) * springLen) / 8);
      }
      ctx.stroke();
      ctx.fillStyle = "#1e3a5f";
      ctx.strokeStyle = "#d4af37";
      ctx.beginPath();
      ctx.roundRect(34, 24 + springLen, 52, 42, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f3d77c";
      ctx.font = "bold 12px Cairo, sans-serif";
      ctx.fillText(`${m}kg`, 60, 49 + springLen);
    }

    locSel.addEventListener("change", render);
    massSlider.addEventListener("input", render);
    render();
  }

  /* -------------------------------------------------------------------
     4) Newton's 2nd Law Virtual Data Logger (Lesson 2)
     ------------------------------------------------------------------- */
  function initNewton2Lab() {
    const canvas = document.getElementById("simNewton2Canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const fSlider = document.getElementById("n2Force");
    const mSlider = document.getElementById("n2Mass");
    const startBtn = document.getElementById("n2StartBtn");
    const resetBtn = document.getElementById("n2ResetBtn");
    const logBody = document.getElementById("n2LogBody");

    let running = false;
    let t = 0;
    let x = 50;
    let v = 0;
    let lastSample = -1;
    let samples = [];

    function render() {
      const f = Number(fSlider.value);
      const m = Number(mSlider.value);
      const a = f / m;

      document.getElementById("n2ForceVal").textContent = `${f} N`;
      document.getElementById("n2MassVal").textContent = `${m} kg`;
      document.getElementById("n2AccVal").textContent = `${a.toFixed(2)} m/s²`;
      document.getElementById("n2TimeVal").textContent = `${t.toFixed(2)} s`;
      document.getElementById("n2VelVal").textContent = `${v.toFixed(2)} m/s`;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      drawGrid(ctx, w, h, 30);

      // Track
      const trackY = h - 75;
      ctx.strokeStyle = "#d4af37";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(20, trackY);
      ctx.lineTo(w - 20, trackY);
      ctx.stroke();

      // Cart
      const cw = 68;
      const ch = 40;
      const cx = Math.min(w - 95, Math.max(25, x));
      const cy = trackY - ch - 10;

      ctx.fillStyle = "#1e3a5f";
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(cx, cy, cw, ch, 8);
      ctx.fill();
      ctx.stroke();

      // Wheels
      ctx.fillStyle = "#d4af37";
      ctx.beginPath();
      ctx.arc(cx + 16, trackY - 8, 8, 0, Math.PI * 2);
      ctx.arc(cx + cw - 16, trackY - 8, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fff";
      ctx.font = "bold 12px Cairo, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`${m} kg`, cx + cw / 2, cy + 24);

      if (f > 0) {
        drawArrow(ctx, cx + cw, cy + ch / 2, cx + cw + 20 + f * 0.9, cy + ch / 2, "#34d399", `F=${f}N`, 3);
      }

      // Live v-t mini graph in top-right
      const gx = 30, gy = 20, gw = 220, gh = 110;
      ctx.fillStyle = "rgba(7,16,31,0.82)";
      ctx.strokeStyle = "rgba(148,163,184,0.3)";
      ctx.lineWidth = 1;
      ctx.fillRect(gx, gy, gw, gh);
      ctx.strokeRect(gx, gy, gw, gh);

      ctx.fillStyle = "#9eb3d1";
      ctx.font = "bold 11px JetBrains Mono, monospace";
      ctx.textAlign = "left";
      ctx.fillText("v(t) — مسجل البيانات", gx + 8, gy + 15);

      if (samples.length > 1) {
        ctx.strokeStyle = "#22d3ee";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        const maxT = Math.max(4, t);
        const maxV = Math.max(10, v);
        samples.forEach((s, i) => {
          const px = gx + 10 + (s.t / maxT) * (gw - 20);
          const py = gy + gh - 12 - (s.v / maxV) * (gh - 34);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
      }
    }

    function appendLogRow(sample) {
      if (!logBody) return;
      const tr = document.createElement("tr");
      tr.innerHTML = `<td class="ltr">${sample.t.toFixed(1)}</td><td class="ltr">${sample.v.toFixed(2)}</td><td class="ltr">${sample.a.toFixed(2)}</td><td class="ltr">${sample.f}</td>`;
      logBody.appendChild(tr);
    }

    let last = performance.now();
    function tick(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (running) {
        const f = Number(fSlider.value);
        const m = Number(mSlider.value);
        const a = f / m;
        t += dt;
        v = a * t;
        x = 50 + 0.5 * a * t * t * 18;

        if (t - lastSample >= 0.5) {
          lastSample = t;
          const s = { t, v, a, f };
          samples.push(s);
          appendLogRow(s);
        }
        if (x >= canvas.width - 95 || t >= 6) {
          running = false;
        }
      }
      render();
      requestAnimationFrame(tick);
    }

    startBtn.addEventListener("click", () => {
      if (running) return;
      t = 0; x = 50; v = 0; lastSample = -1; samples = [];
      if (logBody) logBody.innerHTML = "";
      running = true;
    });
    resetBtn.addEventListener("click", () => {
      running = false;
      t = 0; x = 50; v = 0; lastSample = -1; samples = [];
      if (logBody) logBody.innerHTML = "";
      render();
    });
    [fSlider, mSlider].forEach((el) => el.addEventListener("input", render));

    requestAnimationFrame(tick);
  }

  /* -------------------------------------------------------------------
     5) Free Fall & Drag Force Lab (Lesson 3)
     ------------------------------------------------------------------- */
  function initFreeFallLab() {
    const canvas = document.getElementById("simFreeFallCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const objSel = document.getElementById("ffObject");
    const envSel = document.getElementById("ffEnv");
    const startBtn = document.getElementById("ffStartBtn");
    const resetBtn = document.getElementById("ffResetBtn");

    const objects = {
      ball: { name: "كرة حديدية", m: 5.0, k: 0.025, color: "#94a3b8", r: 16 },
      feather: { name: "ريشة طائر", m: 0.01, k: 0.022, color: "#f3d77c", r: 14 },
      parachute: { name: "مظلي", m: 80.0, k: 18.0, color: "#22d3ee", r: 22 }
    };

    const g = 9.79; // UAE gravity
    let running = false;
    let y = 0;
    let v = 0;
    let t = 0;
    const maxHeightMeters = 60;

    function reset() {
      running = false;
      y = 0; v = 0; t = 0;
      render();
    }

    function render() {
      const obj = objects[objSel.value];
      const air = envSel.value === "air";
      const weight = obj.m * g;
      const drag = air ? obj.k * v * v : 0;
      const fnet = weight - drag;
      const a = fnet / obj.m;
      const vt = air ? Math.sqrt(weight / obj.k) : Infinity;

      document.getElementById("ffVelVal").textContent = `${v.toFixed(2)} m/s`;
      document.getElementById("ffPosVal").textContent = `${y.toFixed(1)} m`;
      document.getElementById("ffDragVal").textContent = `${drag.toFixed(2)} N`;
      document.getElementById("ffAccVal").textContent = `${Math.max(0, a).toFixed(2)} m/s²`;
      document.getElementById("ffVtVal").textContent = air ? `${vt.toFixed(1)} m/s` : "لا توجد (فراغ)";

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      drawGrid(ctx, w, h, 30);

      // Height ruler
      const topY = 30;
      const bottomY = h - 35;
      const pxPerM = (bottomY - topY) / maxHeightMeters;

      ctx.strokeStyle = "rgba(212,175,55,0.45)";
      ctx.beginPath();
      ctx.moveTo(65, topY); ctx.lineTo(65, bottomY);
      ctx.stroke();

      ctx.fillStyle = "#9eb3d1";
      ctx.font = "11px JetBrains Mono, monospace";
      ctx.textAlign = "right";
      for (let m = 0; m <= maxHeightMeters; m += 15) {
        const ly = topY + m * pxPerM;
        ctx.fillText(`${m}m`, 58, ly + 4);
      }

      // Ground
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, bottomY, w, 35);

      // Object
      const ox = w / 2;
      const oy = topY + Math.min(maxHeightMeters, y) * pxPerM;

      if (objSel.value === "parachute") {
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(ox - 24, oy - 22); ctx.lineTo(ox, oy);
        ctx.moveTo(ox + 24, oy - 22); ctx.lineTo(ox, oy);
        ctx.stroke();
        ctx.fillStyle = "#22d3ee";
        ctx.beginPath();
        ctx.arc(ox, oy - 20, 26, Math.PI, 0);
        ctx.fill();
      }

      ctx.fillStyle = obj.color;
      ctx.beginPath();
      ctx.arc(ox, oy, obj.r, 0, Math.PI * 2);
      ctx.fill();

      // Vectors
      drawArrow(ctx, ox, oy, ox, oy + 46, "#fbbf24", "W", 3);
      if (air && drag > 0.001) {
        const dLen = Math.min(46, (drag / weight) * 46);
        drawArrow(ctx, ox, oy, ox, oy - dLen, "#fb7185", "Fd", 3);
      }

      ctx.fillStyle = air ? "#22d3ee" : "#a78bfa";
      ctx.font = "bold 13px Cairo, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(
        air ? `الوسط: هواء (يوجد سحب) | gUAE = ${g} m/s²` : `الوسط: فراغ مثالي (سقوط حر) | gUAE = ${g} m/s²`,
        w - 16,
        24
      );
    }

    let last = performance.now();
    function tick(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (running) {
        const obj = objects[objSel.value];
        const air = envSel.value === "air";
        const a = air ? g - (obj.k * v * v) / obj.m : g;
        v += Math.max(0, a) * dt;
        y += v * dt;
        t += dt;
        if (y >= maxHeightMeters) {
          y = maxHeightMeters;
          running = false;
        }
      }
      render();
      requestAnimationFrame(tick);
    }

    startBtn.addEventListener("click", () => {
      if (y >= maxHeightMeters) reset();
      running = true;
    });
    resetBtn.addEventListener("click", reset);
    objSel.addEventListener("change", reset);
    envSel.addEventListener("change", reset);

    requestAnimationFrame(tick);
  }

  /* -------------------------------------------------------------------
     6) Momentum & Collisions Lab (Lesson 3)
     ------------------------------------------------------------------- */
  function initMomentumLab() {
    const canvas = document.getElementById("simMomentumCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const m1El = document.getElementById("momM1");
    const v1El = document.getElementById("momV1");
    const m2El = document.getElementById("momM2");
    const v2El = document.getElementById("momV2");
    const typeEl = document.getElementById("momType");
    const startBtn = document.getElementById("momStartBtn");
    const resetBtn = document.getElementById("momResetBtn");

    let running = false;
    let collided = false;
    let x1 = 120, x2 = 420;
    let v1 = 4, v2 = 0;
    let pBefore = 0, pAfter = 0;

    function reset() {
      running = false;
      collided = false;
      x1 = 110;
      x2 = 380;
      v1 = Number(v1El.value);
      v2 = Number(v2El.value);
      const m1 = Number(m1El.value);
      const m2 = Number(m2El.value);
      pBefore = m1 * v1 + m2 * v2;
      pAfter = pBefore;
      updateLabels();
      render();
    }

    function updateLabels() {
      const m1 = Number(m1El.value);
      const m2 = Number(m2El.value);
      document.getElementById("momM1Val").textContent = `${m1} kg`;
      document.getElementById("momV1Val").textContent = `${Number(v1El.value).toFixed(1)} m/s`;
      document.getElementById("momM2Val").textContent = `${m2} kg`;
      document.getElementById("momV2Val").textContent = `${Number(v2El.value).toFixed(1)} m/s`;
      document.getElementById("momPBeforeVal").textContent = `${pBefore.toFixed(1)} kg·m/s`;
      document.getElementById("momPAfterVal").textContent = `${pAfter.toFixed(1)} kg·m/s`;
      document.getElementById("momNowV1Val").textContent = `${v1.toFixed(2)} m/s`;
      document.getElementById("momNowV2Val").textContent = `${v2.toFixed(2)} m/s`;
    }

    function render() {
      const m1 = Number(m1El.value);
      const m2 = Number(m2El.value);
      const w = canvas.width;
      const h = canvas.height;
      const trackY = h - 75;

      ctx.clearRect(0, 0, w, h);
      drawGrid(ctx, w, h, 30);

      // Track
      ctx.strokeStyle = "#d4af37";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(20, trackY);
      ctx.lineTo(w - 20, trackY);
      ctx.stroke();

      // Cart 1
      const s1 = 44 + m1 * 3.5;
      ctx.fillStyle = "#0891b2";
      ctx.strokeStyle = "#67e8f9";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x1 - s1 / 2, trackY - 48, s1, 46, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.font = "bold 12px Cairo, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`m₁=${m1}kg`, x1, trackY - 24);

      // Cart 2
      const s2 = 44 + m2 * 3.5;
      ctx.fillStyle = "#b45309";
      ctx.strokeStyle = "#fcd34d";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x2 - s2 / 2, trackY - 48, s2, 46, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.fillText(`m₂=${m2}kg`, x2, trackY - 24);

      // Velocity arrows
      if (Math.abs(v1) > 0.1) drawArrow(ctx, x1, trackY - 62, x1 + v1 * 12, trackY - 62, "#22d3ee", `${v1.toFixed(1)}`, 3);
      if (Math.abs(v2) > 0.1) drawArrow(ctx, x2, trackY - 62, x2 + v2 * 12, trackY - 62, "#fbbf24", `${v2.toFixed(1)}`, 3);

      // Conservation banner
      ctx.fillStyle = "#34d399";
      ctx.font = "bold 13px Cairo, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(
        collided
          ? `تم التصادم! الزخم محفوظ: ${pBefore.toFixed(1)} = ${pAfter.toFixed(1)} kg·m/s`
          : `قبل التصادم: p₁ + p₂ = ${pBefore.toFixed(1)} kg·m/s`,
        w - 18,
        28
      );
    }

    let last = performance.now();
    function tick(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (running) {
        const m1 = Number(m1El.value);
        const m2 = Number(m2El.value);
        const s1 = 44 + m1 * 3.5;
        const s2 = 44 + m2 * 3.5;

        x1 += v1 * dt * 32;
        x2 += v2 * dt * 32;

        if (!collided && x1 + s1 / 2 >= x2 - s2 / 2) {
          collided = true;
          if (typeEl.value === "inelastic") {
            const vf = (m1 * v1 + m2 * v2) / (m1 + m2);
            v1 = vf;
            v2 = vf;
          } else {
            const v1f = ((m1 - m2) * v1 + 2 * m2 * v2) / (m1 + m2);
            const v2f = ((m2 - m1) * v2 + 2 * m1 * v1) / (m1 + m2);
            v1 = v1f;
            v2 = v2f;
          }
          pAfter = m1 * v1 + m2 * v2;
          x1 = x2 - (s1 + s2) / 2;
        }

        if (x1 < 25 || x2 > canvas.width - 25 || x2 < 25 || x1 > canvas.width - 25) {
          running = false;
        }
        updateLabels();
      }
      render();
      requestAnimationFrame(tick);
    }

    startBtn.addEventListener("click", () => {
      if (collided) reset();
      running = true;
    });
    resetBtn.addEventListener("click", reset);
    [m1El, v1El, m2El, v2El, typeEl].forEach((el) => el.addEventListener("input", reset));

    reset();
    requestAnimationFrame(tick);
  }

  /* -------------------------------------------------------------------
     7) Circular Motion Mini-Lab (Lesson 3)
     ------------------------------------------------------------------- */
  function initCircularLab() {
    const canvas = document.getElementById("simCircularCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const vEl = document.getElementById("circV");
    const rEl = document.getElementById("circR");
    const mEl = document.getElementById("circM");

    let angle = 0;
    let last = performance.now();

    function tick(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const v = Number(vEl.value);
      const r = Number(rEl.value);
      const m = Number(mEl.value);
      const ac = (v * v) / r;
      const fc = m * ac;
      const omega = v / r;

      angle += omega * dt * 1.4;

      document.getElementById("circVVal").textContent = `${v} m/s`;
      document.getElementById("circRVal").textContent = `${r} m`;
      document.getElementById("circMVal").textContent = `${m} kg`;
      document.getElementById("circAcVal").textContent = `${ac.toFixed(2)} m/s²`;
      document.getElementById("circFcVal").textContent = `${fc.toFixed(1)} N`;

      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const drawR = 45 + r * 4.5;

      ctx.clearRect(0, 0, w, h);
      drawGrid(ctx, w, h, 30);

      // Orbit circle
      ctx.strokeStyle = "rgba(212,175,55,0.45)";
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, drawR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Center point
      ctx.fillStyle = "#d4af37";
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fill();

      const bx = cx + drawR * Math.cos(angle);
      const by = cy + drawR * Math.sin(angle);

      // Radius string
      ctx.strokeStyle = "rgba(148,163,184,0.6)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(bx, by);
      ctx.stroke();

      // Tangential velocity vector
      const vx = -Math.sin(angle);
      const vy = Math.cos(angle);
      drawArrow(ctx, bx, by, bx + vx * (25 + v * 3), by + vy * (25 + v * 3), "#22d3ee", "v", 3);

      // Centripetal force vector toward center
      const fx = -Math.cos(angle);
      const fy = -Math.sin(angle);
      drawArrow(ctx, bx, by, bx + fx * Math.min(drawR - 8, 28 + fc * 0.15), by + fy * Math.min(drawR - 8, 28 + fc * 0.15), "#fb7185", "Fc", 3);

      // Moving mass
      ctx.fillStyle = "#34d399";
      ctx.beginPath();
      ctx.arc(bx, by, 10, 0, Math.PI * 2);
      ctx.fill();

      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  window.initPhysicsSimulations = function () {
    initForceVectorLab();
    initFrictionLab();
    initWeightLab();
    initNewton2Lab();
    initFreeFallLab();
    initMomentumLab();
    initCircularLab();
  };
})();
