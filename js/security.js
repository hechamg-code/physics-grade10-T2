/* =====================================================================
   طبقة الحماية والأمان — مدرسة المعارف الحلقة الثالثة بنين
   Client-side security hygiene:
   - XSS sanitization for all dynamic text
   - Safe localStorage wrapper with validation
   - Anti-framing (clickjacking) guard
   - Input length & character sanitization for certificates
   - Subtle academic-integrity protection during quizzes (no copy/context menu)
   - SHA-256 verification hash generator for achievement certificates
   ===================================================================== */

(function (global) {
  "use strict";

  const HTML_ESCAPE_MAP = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
    "/": "&#x2F;",
    "`": "&#x60;",
    "=": "&#x3D;"
  };

  function escapeHTML(str) {
    if (str === null || str === undefined) return "";
    return String(str).replace(/[&<>"'`=/]/g, (ch) => HTML_ESCAPE_MAP[ch]);
  }

  function sanitizeStudentName(raw) {
    if (!raw) return "";
    const cleaned = String(raw)
      .replace(/[^\u0600-\u06FFa-zA-Z\s.\-']/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 60);
    return cleaned;
  }

  function simpleChecksum(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16).padStart(8, "0");
  }

  const SafeStorage = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && "v" in parsed && "c" in parsed) {
          const expected = simpleChecksum(JSON.stringify(parsed.v));
          if (parsed.c !== expected) {
            return fallback;
          }
          return parsed.v;
        }
        return parsed;
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        const payload = {
          v: value,
          c: simpleChecksum(JSON.stringify(value))
        };
        localStorage.setItem(key, JSON.stringify(payload));
        return true;
      } catch {
        return false;
      }
    }
  };

  async function generateCertificateCode(name, lessonId, score, total, dateStr) {
    const payload = `ALMAARIF|${name}|${lessonId}|${score}/${total}|${dateStr}`;
    try {
      if (global.crypto && global.crypto.subtle) {
        const enc = new TextEncoder().encode(payload);
        const buf = await global.crypto.subtle.digest("SHA-256", enc);
        const hex = Array.from(new Uint8Array(buf))
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
        return `AMF-${hex.slice(0, 4).toUpperCase()}-${hex.slice(4, 8).toUpperCase()}`;
      }
    } catch {
      // Fallback below
    }
    const c = simpleChecksum(payload).toUpperCase();
    return `AMF-${c.slice(0, 4)}-${c.slice(4, 8)}`;
  }

  // Clickjacking guard (frame-busting when allowed)
  function enforceAntiFraming() {
    try {
      if (global.top !== global.self) {
        global.top.location = global.self.location;
      }
    } catch {
      // Cross-origin frame prevented redirect safely
    }
  }

  // Rate limiter utility for UI actions
  const rateMap = new Map();
  function allowAction(actionKey, cooldownMs = 800) {
    const now = Date.now();
    const last = rateMap.get(actionKey) || 0;
    if (now - last < cooldownMs) return false;
    rateMap.set(actionKey, now);
    return true;
  }

  // Academic integrity protection on marked quiz/certificate zones
  function installContentProtection(notifyFn) {
    document.addEventListener("contextmenu", (e) => {
      if (e.target.closest(".protected-area")) {
        e.preventDefault();
        if (typeof notifyFn === "function") {
          notifyFn("🛡️ تم تفعيل وضع حماية النزاهة الأكاديمية في منطقة الاختبار.");
        }
      }
    });

    document.addEventListener("copy", (e) => {
      if (e.target.closest(".protected-area")) {
        e.preventDefault();
        if (typeof notifyFn === "function") {
          notifyFn("🛡️ النسخ معطّل داخل الاختبار لضمان مصداقية التقييم.");
        }
      }
    });

    document.addEventListener("dragstart", (e) => {
      if (e.target.tagName === "IMG") {
        e.preventDefault();
      }
    });
  }

  enforceAntiFraming();

  global.AppSecurity = Object.freeze({
    escapeHTML,
    sanitizeStudentName,
    SafeStorage,
    generateCertificateCode,
    allowAction,
    installContentProtection
  });
})(window);
