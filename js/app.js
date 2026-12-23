/* =====================================================================
   منطق التطبيق الرئيسي — منصة الفيزياء التفاعلية (الصف العاشر)
   مدرسة المعارف الحلقة الثالثة بنين
   ===================================================================== */

(function () {
  "use strict";

  const SEC = window.AppSecurity;
  const DATA = window.PHYSICS_DATA;

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
  }

  /* -------------------------------------------------------------------
     Theme Toggle
     ------------------------------------------------------------------- */
  function initTheme() {
    const saved = SEC.SafeStorage.get("amf_theme", "dark");
    document.documentElement.setAttribute("data-theme", saved);
    const btn = document.getElementById("themeToggleBtn");
    if (!btn) return;
    const sync = () => {
      const t = document.documentElement.getAttribute("data-theme");
      btn.textContent = t === "light" ? "🌙 داكن" : "☀️ فاتح";
    };
    sync();
    btn.addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme");
      const next = cur === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", next);
      SEC.SafeStorage.set("amf_theme", next);
      sync();
    });
  }

  /* -------------------------------------------------------------------
     Visitor Counter (Global API + Safe Local Fallback)
     ------------------------------------------------------------------- */
  async function initVisitorCounter() {
    const countEl = document.getElementById("visitorCount");
    const footerCountEl = document.getElementById("footerVisitorCount");
    if (!countEl) return;

    const sessionFlag = sessionStorage.getItem("amf_counted");
    let localCount = Number(SEC.SafeStorage.get("amf_visits", 0)) || 0;
    if (!sessionFlag) {
      localCount += 1;
      SEC.SafeStorage.set("amf_visits", localCount);
      sessionStorage.setItem("amf_counted", "1");
    }

    const display = (num) => {
      const formatted = Number(num).toLocaleString("en-US");
      countEl.textContent = formatted;
      if (footerCountEl) footerCountEl.textContent = formatted;
    };

    display(localCount);

    // Attempt live global visitor counter for GitHub Pages deployment
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      const endpoint = sessionFlag
        ? "https://api.counterapi.dev/v1/almaarif-physics10-uae/visits"
        : "https://api.counterapi.dev/v1/almaarif-physics10-uae/visits/up";
      const res = await fetch(endpoint, { signal: controller.signal, mode: "cors" });
      clearTimeout(timeout);
      if (res.ok) {
        const json = await res.json();
        if (json && typeof json.count === "number" && json.count > 0) {
          display(json.count);
        }
      }
    } catch {
      // Offline or blocked network: keep local persisted count cleanly
    }
  }

  /* -------------------------------------------------------------------
     Tabs inside Lessons
     ------------------------------------------------------------------- */
  function initTabs() {
    document.querySelectorAll(".lesson-panel").forEach((panel) => {
      const buttons = panel.querySelectorAll(".tab-btn");
      const contents = panel.querySelectorAll(".tab-content");
      buttons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = btn.getAttribute("data-tab");
          buttons.forEach((b) => b.classList.remove("active"));
          contents.forEach((c) => c.classList.remove("active"));
          btn.classList.add("active");
          const panelContent = panel.querySelector(`[data-tab-panel="${target}"]`);
          if (panelContent) panelContent.classList.add("active");
        });
      });
    });
  }

  /* -------------------------------------------------------------------
     Glossary Bank
     ------------------------------------------------------------------- */
  function initGlossary() {
    const grid = document.getElementById("glossaryGrid");
    const search = document.getElementById("glossarySearch");
    const filter = document.getElementById("glossaryFilter");
    if (!grid) return;

    function render() {
      const q = (search.value || "").trim().toLowerCase();
      const lessonVal = filter.value;
      const items = DATA.glossary.filter((item) => {
        const matchLesson = lessonVal === "all" || String(item.lesson) === lessonVal;
        const matchText =
          !q ||
          item.ar.toLowerCase().includes(q) ||
          item.en.toLowerCase().includes(q) ||
          item.def.toLowerCase().includes(q) ||
          item.formula.toLowerCase().includes(q);
        return matchLesson && matchText;
      });

      document.getElementById("glossaryCount").textContent = items.length;

      if (items.length === 0) {
        grid.innerHTML = `<div class="info-card" style="grid-column:1/-1;text-align:center;">لا توجد مصطلحات مطابقة لبحثك.</div>`;
        return;
      }

      grid.innerHTML = items
        .map(
          (item) => `
        <article class="term-card">
          <div class="term-head">
            <div>
              <div class="term-ar">${SEC.escapeHTML(item.ar)}</div>
              <div class="term-en">${SEC.escapeHTML(item.en)}</div>
            </div>
            <span class="chip chip-gold">الدرس ${item.lesson}</span>
          </div>
          <p class="term-def">${SEC.escapeHTML(item.def)}</p>
          <div class="term-foot">
            <span class="term-formula">${item.formulaHtml || SEC.escapeHTML(item.formula)}</span>
            <span class="chip">الوحدة: <span class="ltr">${SEC.escapeHTML(item.unit)}</span></span>
          </div>
          ${item.legend ? `<div class="term-legend"><strong>دلالات الرموز:</strong> ${item.legend}</div>` : ""}
        </article>`
        )
        .join("");
    }

    search.addEventListener("input", render);
    filter.addEventListener("change", render);
    render();
  }

  /* -------------------------------------------------------------------
     Question Bank
     ------------------------------------------------------------------- */
  function initQuestionBank() {
    const list = document.getElementById("qbankList");
    const search = document.getElementById("qbankSearch");
    const lessonFilter = document.getElementById("qbankLesson");
    const diffFilter = document.getElementById("qbankDiff");
    if (!list) return;

    function render() {
      const q = (search.value || "").trim().toLowerCase();
      const l = lessonFilter.value;
      const d = diffFilter.value;

      const items = DATA.questionBank.filter((item) => {
        const ml = l === "all" || String(item.lesson) === l;
        const md = d === "all" || item.diff === d;
        const mt = !q || item.q.toLowerCase().includes(q) || item.sol.toLowerCase().includes(q) || item.code.toLowerCase().includes(q);
        return ml && md && mt;
      });

      document.getElementById("qbankCount").textContent = items.length;

      if (items.length === 0) {
        list.innerHTML = `<div class="info-card" style="text-align:center;">لا توجد أسئلة مطابقة لبحثك.</div>`;
        return;
      }

      list.innerHTML = items
        .map((item, idx) => {
          const diffClass = item.diff === "سهل" ? "chip-emerald" : item.diff === "متقدم" ? "chip-gold" : "chip-cyan";
          const solHtml = SEC.escapeHTML(item.sol).replace(/\n/g, "<br>");
          return `
        <article class="q-item">
          <div class="q-meta">
            <span class="chip chip-gold">الدرس ${item.lesson}</span>
            <span class="chip ${diffClass}">${SEC.escapeHTML(item.diff)}</span>
            <span class="chip ltr">${SEC.escapeHTML(item.code)}</span>
          </div>
          <p class="q-text">${idx + 1}. ${SEC.escapeHTML(item.q)}</p>
          <button type="button" class="btn btn-secondary btn-sm toggle-sol-btn">👁️ إظهار الحل العلمي</button>
          <div class="q-solution"><strong>الحل:</strong><br>${solHtml}</div>
        </article>`;
        })
        .join("");

      list.querySelectorAll(".toggle-sol-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const sol = btn.nextElementSibling;
          const open = sol.classList.toggle("open");
          btn.textContent = open ? "🙈 إخفاء الحل" : "👁️ إظهار الحل العلمي";
        });
      });
    }

    search.addEventListener("input", render);
    lessonFilter.addEventListener("change", render);
    diffFilter.addEventListener("change", render);
    render();
  }

  /* -------------------------------------------------------------------
     Progress Tracker
     ------------------------------------------------------------------- */
  function getCompletedMap() {
    return SEC.SafeStorage.get("amf_quiz_progress", {});
  }

  function updateProgressUI() {
    const prog = getCompletedMap();
    const doneCount = [1, 2, 3].filter((id) => prog[id] && prog[id].passed).length;
    const pct = Math.round((doneCount / 3) * 100);
    const fill = document.getElementById("progressFill");
    const label = document.getElementById("progressLabel");
    if (fill) fill.style.width = `${pct}%`;
    if (label) label.textContent = `${doneCount} / 3 دروس مجتازة (${pct}%)`;

    document.querySelectorAll(".quiz-select-card").forEach((card) => {
      const id = card.getAttribute("data-quiz-id");
      const badge = card.querySelector(".quiz-status-badge");
      if (!badge) return;
      if (prog[id] && prog[id].passed) {
        badge.textContent = `✅ مُجتاز (${prog[id].score}/${prog[id].total})`;
        badge.className = "chip chip-emerald quiz-status-badge";
      } else {
        badge.textContent = "جاهز للبدء";
        badge.className = "chip chip-cyan quiz-status-badge";
      }
    });
  }

  /* -------------------------------------------------------------------
     Quiz Engine + Canvas Achievement Certificate
     ------------------------------------------------------------------- */
  function initQuizzes() {
    const selectorCards = document.querySelectorAll(".quiz-select-card");
    const activeArea = document.getElementById("quizActiveArea");
    const resultArea = document.getElementById("quizResultArea");
    const studentNameInput = document.getElementById("studentNameInput");
    if (!activeArea || !resultArea) return;

    let currentLessonId = 1;
    let currentIdx = 0;
    let score = 0;
    let answered = false;

    const savedName = SEC.SafeStorage.get("amf_student_name", "");
    if (studentNameInput && savedName) studentNameInput.value = savedName;

    function startQuiz(lessonId) {
      currentLessonId = Number(lessonId);
      currentIdx = 0;
      score = 0;
      answered = false;
      selectorCards.forEach((c) => c.classList.toggle("active", Number(c.getAttribute("data-quiz-id")) === currentLessonId));
      resultArea.style.display = "none";
      activeArea.style.display = "block";
      renderQuestion();
    }

    function renderQuestion() {
      const qs = DATA.quizzes[currentLessonId];
      const q = qs[currentIdx];
      const lessonObj = DATA.lessons.find((l) => l.id === currentLessonId);
      answered = false;

      const optionsHtml = q.options
        .map(
          (opt, i) => `<button type="button" class="quiz-opt" data-opt="${i}">${SEC.escapeHTML(opt)}</button>`
        )
        .join("");

      activeArea.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.8rem;">
          <span class="chip chip-gold">اختبار الدرس ${currentLessonId}: ${SEC.escapeHTML(lessonObj.title)}</span>
          <span class="chip chip-cyan">السؤال ${currentIdx + 1} من ${qs.length} | النتيجة الحالية: ${score}</span>
        </div>
        <div class="progress-track" style="margin-bottom:1.1rem;">
          <div class="progress-fill" style="width:${Math.round((currentIdx / qs.length) * 100)}%;"></div>
        </div>
        <h3 style="margin:0 0 0.8rem;font-size:1.15rem;">${SEC.escapeHTML(q.q)}</h3>
        <div class="quiz-options">${optionsHtml}</div>
        <div id="quizFeedback"></div>
        <div style="display:flex;justify-content:flex-end;margin-top:0.8rem;">
          <button type="button" id="quizNextBtn" class="btn btn-primary btn-sm" style="display:none;">
            ${currentIdx === qs.length - 1 ? "عرض النتيجة والشهادة 🎓" : "السؤال التالي ←"}
          </button>
        </div>
      `;

      activeArea.querySelectorAll(".quiz-opt").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (answered) return;
          answered = true;
          const chosen = Number(btn.getAttribute("data-opt"));
          const isCorrect = chosen === q.answer;
          if (isCorrect) score += 1;

          activeArea.querySelectorAll(".quiz-opt").forEach((b) => {
            b.disabled = true;
            const idx = Number(b.getAttribute("data-opt"));
            if (idx === q.answer) b.classList.add("correct");
            else if (idx === chosen && !isCorrect) b.classList.add("wrong");
          });

          const fb = document.getElementById("quizFeedback");
          fb.innerHTML = `<div class="quiz-feedback" style="background:${isCorrect ? "var(--emerald-soft)" : "var(--rose-soft)"};border-right:4px solid ${isCorrect ? "var(--emerald)" : "var(--rose)"};">
            ${isCorrect ? "✅ إجابة صحيحة! أحسنت." : "❌ إجابة غير دقيقة."} ${SEC.escapeHTML(q.exp)}
          </div>`;

          document.getElementById("quizNextBtn").style.display = "inline-flex";
        });
      });

      document.getElementById("quizNextBtn").addEventListener("click", () => {
        if (currentIdx < qs.length - 1) {
          currentIdx += 1;
          renderQuestion();
        } else {
          finishQuiz();
        }
      });
    }

    async function finishQuiz() {
      const qs = DATA.quizzes[currentLessonId];
      const total = qs.length;
      const pct = Math.round((score / total) * 100);
      const passed = pct >= 60;
      const lessonObj = DATA.lessons.find((l) => l.id === currentLessonId);

      const prog = getCompletedMap();
      if (!prog[currentLessonId] || score >= (prog[currentLessonId].score || 0)) {
        prog[currentLessonId] = { score, total, pct, passed };
        SEC.SafeStorage.set("amf_quiz_progress", prog);
      }
      updateProgressUI();

      activeArea.style.display = "none";
      resultArea.style.display = "block";

      const rawName = studentNameInput ? studentNameInput.value : "";
      const cleanName = SEC.sanitizeStudentName(rawName) || "طالب الصف العاشر المتميز";
      SEC.SafeStorage.set("amf_student_name", cleanName);

      const dateStr = new Date().toLocaleDateString("ar-AE", { year: "numeric", month: "long", day: "numeric" });
      const certCode = await SEC.generateCertificateCode(cleanName, currentLessonId, score, total, dateStr);

      resultArea.innerHTML = `
        <div class="info-card" style="text-align:center;border-color:${passed ? "var(--emerald)" : "var(--amber)"};">
          <h3 style="margin:0 0 0.4rem;font-size:1.5rem;">${passed ? "🎉 تهانينا! لقد أتممت الاختبار بنجاح" : "💪 محاولة جيدة! يمكنك الإعادة لتحقيق نتيجة أعلى"}</h3>
          <p style="font-size:1.1rem;margin:0.4rem 0;">
            النتيجة: <strong style="color:var(--cyan);font-size:1.35rem;">${score} / ${total} (${pct}%)</strong>
          </p>
          <p style="margin:0.35rem 0 1rem;">
            الدرس: <strong>${SEC.escapeHTML(lessonObj.title)}</strong> | الطالب: <strong>${SEC.escapeHTML(cleanName)}</strong>
          </p>
          <div style="display:flex;justify-content:center;flex-wrap:wrap;gap:0.65rem;margin-bottom:0.8rem;" class="no-print">
            <button type="button" id="retryQuizBtn" class="btn btn-secondary">🔄 إعادة الاختبار</button>
            <button type="button" id="downloadCertBtn" class="btn btn-primary">⬇️ تحميل شهادة الإنجاز (PNG)</button>
            <button type="button" id="printCertBtn" class="btn btn-cyan">🖨️ طباعة الشهادة</button>
          </div>
          <div class="cert-wrap">
            <canvas id="certCanvas" class="cert-canvas" width="1200" height="820"></canvas>
            <p class="no-print" style="font-size:0.82rem;color:var(--text-dim);">رمز التحقق الرقمي (SHA-256): <span class="ltr">${SEC.escapeHTML(certCode)}</span></p>
          </div>
        </div>
      `;

      document.getElementById("retryQuizBtn").addEventListener("click", () => startQuiz(currentLessonId));
      document.getElementById("printCertBtn").addEventListener("click", () => window.print());
      document.getElementById("downloadCertBtn").addEventListener("click", () => {
        if (!SEC.allowAction("dl_cert", 1000)) return;
        const c = document.getElementById("certCanvas");
        const link = document.createElement("a");
        link.download = `شهادة-انجاز-الدرس-${currentLessonId}.png`;
        link.href = c.toDataURL("image/png");
        link.click();
        showToast("✅ تم تحميل شهادة الإنجاز بنجاح!");
      });

      drawCertificate(cleanName, lessonObj.title, score, total, pct, dateStr, certCode, passed);
    }

    function drawCertificate(studentName, lessonTitle, scoreVal, totalVal, pctVal, dateStr, code, passed) {
      const canvas = document.getElementById("certCanvas");
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      const W = canvas.width;
      const H = canvas.height;

      // Background
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, "#081427");
      grad.addColorStop(0.5, "#0d2240");
      grad.addColorStop(1, "#071122");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Decorative gold borders
      ctx.strokeStyle = "#d4af37";
      ctx.lineWidth = 10;
      ctx.strokeRect(26, 26, W - 52, H - 52);

      ctx.strokeStyle = "rgba(34,211,238,0.55)";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(42, 42, W - 84, H - 84);

      // Subtle watermark
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.rotate(-0.22);
      ctx.fillStyle = "rgba(212,175,55,0.045)";
      ctx.font = "900 72px Cairo, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("مدرسة المعارف الحلقة الثالثة بنين", 0, 0);
      ctx.restore();

      const drawTextContent = () => {
        ctx.direction = "rtl";
        ctx.textAlign = "center";

        ctx.fillStyle = "#f3d77c";
        ctx.font = "800 28px Cairo, sans-serif";
        ctx.fillText("مدرسة المعارف الحلقة الثالثة بنين", W / 2, 175);

        ctx.fillStyle = "#22d3ee";
        ctx.font = "700 20px Cairo, sans-serif";
        ctx.fillText("« بالميثاق نبلغ الآفاق »", W / 2, 210);

        ctx.fillStyle = "#d4af37";
        ctx.font = "900 54px Cairo, sans-serif";
        ctx.fillText(passed ? "شهادة إنجاز وتميّز" : "شهادة مشاركة ومثابرة", W / 2, 295);

        ctx.fillStyle = "#cbd5e1";
        ctx.font = "600 24px Cairo, sans-serif";
        ctx.fillText("تتشرف إدارة المدرسة وقسم الفيزياء بمنح هذه الشهادة للطالب:", W / 2, 355);

        ctx.fillStyle = "#ffffff";
        ctx.font = "900 44px Cairo, sans-serif";
        ctx.fillText(studentName, W / 2, 425);

        // Underline under name
        ctx.strokeStyle = "#d4af37";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(W / 2 - 220, 444);
        ctx.lineTo(W / 2 + 220, 444);
        ctx.stroke();

        ctx.fillStyle = "#cbd5e1";
        ctx.font = "600 24px Cairo, sans-serif";
        ctx.fillText(`لإتمامه اختبار « ${lessonTitle} » في مادة الفيزياء — الصف العاشر`, W / 2, 505);

        ctx.fillStyle = "#34d399";
        ctx.font = "800 28px Cairo, sans-serif";
        ctx.fillText(`بدرجة: ${scoreVal} من ${totalVal}  (${pctVal}%)`, W / 2, 558);

        ctx.fillStyle = "#94a3b8";
        ctx.font = "600 18px Cairo, sans-serif";
        ctx.fillText(`تاريخ الإصدار: ${dateStr}`, W / 2, 602);

        // Signatures
        ctx.fillStyle = "#f3d77c";
        ctx.font = "800 22px Cairo, sans-serif";
        ctx.fillText("مدرس المادة", W - 260, 680);
        ctx.fillText("مديرة المدرسة", 260, 680);

        ctx.fillStyle = "#ffffff";
        ctx.font = "900 26px Cairo, sans-serif";
        ctx.fillText("أ. هشام غنوم", W - 260, 720);
        ctx.fillText("أ. نوال غريب", 260, 720);

        // Verification code
        ctx.direction = "ltr";
        ctx.fillStyle = "rgba(148,163,184,0.85)";
        ctx.font = "700 15px JetBrains Mono, monospace";
        ctx.fillText(`Verification ID: ${code}`, W / 2, 765);
      };

      const logo = new Image();
      logo.onload = () => {
        ctx.save();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.roundRect(W / 2 - 48, 60, 96, 82, 12);
        ctx.fill();
        ctx.drawImage(logo, W / 2 - 42, 64, 84, 74);
        ctx.restore();
        drawTextContent();
      };
      logo.onerror = drawTextContent;
      logo.src = "assets/logo.jpg";
    }

    selectorCards.forEach((card) => {
      card.addEventListener("click", () => {
        const id = card.getAttribute("data-quiz-id");
        startQuiz(id);
      });
    });

    updateProgressUI();
    startQuiz(1);
  }

  /* -------------------------------------------------------------------
     Educational 3D Video Chapter Jump Controls
     ------------------------------------------------------------------- */
  function initVideoChapters() {
    const video = document.getElementById("resultantForceVideo");
    const buttons = document.querySelectorAll("[data-video-jump]");
    if (!video || !buttons.length) return;

    const setActive = (btn) => {
      buttons.forEach((b) => b.classList.remove("active"));
      if (btn) btn.classList.add("active");
    };

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const sec = parseFloat(btn.getAttribute("data-video-jump") || "0");
        if (!Number.isFinite(sec)) return;
        video.currentTime = sec;
        const p = video.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
        setActive(btn);
      });
    });

    video.addEventListener("timeupdate", () => {
      const t = video.currentTime;
      let current = buttons[0];
      buttons.forEach((btn) => {
        const sec = parseFloat(btn.getAttribute("data-video-jump") || "0");
        if (t >= sec - 0.2) current = btn;
      });
      setActive(current);
    });
  }

  /* -------------------------------------------------------------------
     Initialize All Modules
     ------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initVisitorCounter();
    initTabs();
    initVideoChapters();
    initGlossary();
    initQuestionBank();
    initQuizzes();
    if (typeof window.initPhysicsSimulations === "function") {
      window.initPhysicsSimulations();
    }
    SEC.installContentProtection(showToast);
  });
})();
