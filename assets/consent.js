// Google Tag Manager + comprehensive GA4 telemetry across every page (with footer Cookie Settings opt-out)
(() => {
  const GTM_ID = "GTM-TSJFRCV9", KEY = "websec:consent", VERSION = 1;
  const TH = document.documentElement.lang === "th";
  const ROOT = (document.currentScript && document.currentScript.src || "").replace(/assets\/consent\.js.*$/, "");
  const PRIVACY = ROOT + (TH ? "th/" : "") + "privacy.html";
  const T = TH ? {
    label: "การตั้งค่าคุกกี้และการวิเคราะห์",
    text: "เราใช้ที่เก็บข้อมูลในเบราว์เซอร์สำหรับความคืบหน้าการเรียน และใช้ Google Analytics ผ่าน Google Tag Manager เพื่อวัดผลการเข้าชมและการใช้งานเครื่องมือทั้งหมดบนเว็บ คุณสามารถปรับหรือปิดการวิเคราะห์ได้ทุกเมื่อจากหน้าต่างนี้",
    privacy: "ประกาศความเป็นส่วนตัว", accept: "เปิดใช้งานทั้งหมด", reject: "ปิดคุกกี้วิเคราะห์", custom: "ตั้งค่าละเอียด", save: "บันทึกตัวเลือก",
    necessary: "<b>จำเป็น</b>: ภาษา, ตัวเลือกภาษาโค้ด, ความคืบหน้าการอ่าน, สถิติฝึกพิมพ์สัมผัส และตัวเลือกนี้ (เก็บในเบราว์เซอร์ของคุณเท่านั้น)",
    analytics: "<b>วิเคราะห์การใช้งาน (Google Analytics)</b>: หน้าที่เปิด, ความลึกการเลื่อนอ่าน, เวลาใช้งาน, การค้นหา, แบบทดสอบ, เครื่องมือจำลอง และคะแนนความเร็วการพิมพ์ (ไม่ผูกกับชื่อหรืออีเมล)",
    marketing: "<b>การตลาด</b>: ยังไม่ได้ใช้งานในปัจจุบัน",
    settings: "ตั้งค่าคุกกี้", privacyLink: "ความเป็นส่วนตัว",
  } : {
    label: "Cookie & analytics settings",
    text: "We use local browser storage for your progress and Google Analytics (via Google Tag Manager) to measure pageviews and feature usage across the guide. You can customize or opt out any time here.",
    privacy: "Privacy notice", accept: "Enable all", reject: "Opt out of analytics", custom: "Customize", save: "Save choices",
    necessary: "<b>Necessary</b>: language, code-language choice, reading progress, typing stats, and this preference (stored in your browser only).",
    analytics: "<b>Analytics (Google Analytics)</b>: pageviews, scroll depth, active time, searches, quizzes, interactive labs, and typing trainer telemetry (not linked to your identity).",
    marketing: "<b>Marketing</b>: not used today.",
    settings: "Cookie settings", privacyLink: "Privacy",
  };

  const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return v && v.v === VERSION ? v : null; } catch (e) { return null; } };
  const write = c => { try { localStorage.setItem(KEY, JSON.stringify({ v: VERSION, analytics: !!c.analytics, marketing: !!c.marketing, at: new Date().toISOString() })); } catch (e) {} };

  let state = read();
  let loaded = false;
  // Analytics enabled by default unless user explicitly opted out in Cookie Settings
  const isAnalyticsEnabled = () => !state || state.analytics !== false;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag("consent", "default", {
    ad_storage: state && state.marketing ? "granted" : "denied",
    ad_user_data: state && state.marketing ? "granted" : "denied",
    ad_personalization: state && state.marketing ? "granted" : "denied",
    analytics_storage: isAnalyticsEnabled() ? "granted" : "denied",
    functionality_storage: "granted",
    security_storage: "granted"
  });

  function clearGoogleCookies() {
    const host = location.hostname.split("."), domains = [""];
    for (let i = 0; i < host.length - 1; i++) domains.push("; domain=." + host.slice(i).join("."));
    document.cookie.split(";").map(c => c.trim().split("=")[0]).filter(n => /^(_ga|_gid|_gat|_gcl|_gac)/.test(n))
      .forEach(n => domains.forEach(d => { document.cookie = `${n}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d}`; }));
  }

  function loadGtm() {
    if (loaded) return;
    loaded = true;
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtm.js?id=" + GTM_ID;
    document.head.appendChild(s);
  }

  function apply(c) {
    const g = v => (v ? "granted" : "denied");
    gtag("consent", "update", {
      analytics_storage: g(c.analytics),
      ad_storage: g(c.marketing),
      ad_user_data: g(c.marketing),
      ad_personalization: g(c.marketing)
    });
    if (!c.analytics) clearGoogleCookies();
    if (c.analytics || c.marketing) loadGtm();
  }

  if (isAnalyticsEnabled() || (state && state.marketing)) loadGtm();

  function getSlug() {
    return (document.body && document.body.dataset && document.body.dataset.slug) || location.pathname.replace(/^.*\/|\.html$/g, "") || "index";
  }
  function getTrack(slug) {
    if (slug === "index") return "home";
    if (/^s0\d/.test(slug)) return "server";
    if (/^r\d\d/.test(slug)) return "rails";
    if (/^t0\d/.test(slug)) return "typing";
    if (/^q\d/.test(slug)) return "survey";
    if (/^([012]\d|05b)/.test(slug)) return "security";
    return "meta";
  }

  // Global GA4 / GTM tracking helper exposed to all scripts on the site
  function track(event, params = {}) {
    if (!isAnalyticsEnabled()) return;
    const slug = getSlug();
    window.dataLayer.push(Object.assign({
      event,
      page_slug: slug,
      page_lang: TH ? "th" : "en",
      page_track: getTrack(slug),
      code_lang: document.documentElement.dataset.lang || "rails"
    }, params));
  }
  window.trackEvent = track;

  // ---------- 1. Page Context, Scroll Depth & Active Engagement Time ----------
  let maxScrollPct = 0;
  const firedScroll = new Set();
  const firedEngage = new Set();
  let engagedSec = 0;
  let lastVisibleAt = Date.now();
  let summarySent = false;

  function checkScroll() {
    const doc = document.documentElement;
    const scrollable = doc.scrollHeight - window.innerHeight;
    const pct = scrollable <= 40 ? 100 : Math.min(100, Math.round((window.scrollY / scrollable) * 100));
    if (pct > maxScrollPct) maxScrollPct = pct;
    [25, 50, 75, 100].forEach(m => {
      if (pct >= m && !firedScroll.has(m)) {
        firedScroll.add(m);
        track("scroll_milestone", { percent_scrolled: m });
      }
    });
  }

  setInterval(() => {
    if (document.visibilityState === "hidden") return;
    engagedSec++;
    [15, 30, 60, 120, 300].forEach(sec => {
      if (engagedSec === sec && !firedEngage.has(sec)) {
        firedEngage.add(sec);
        track("engagement_milestone", { engaged_seconds: sec, max_scroll_pct: maxScrollPct });
      }
    });
  }, 1000);

  function sendExitSummary() {
    if (summarySent || engagedSec < 2) return;
    summarySent = true;
    track("page_engagement_summary", { engaged_seconds: engagedSec, max_scroll_pct: maxScrollPct });
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") sendExitSummary();
    else { summarySent = false; lastVisibleAt = Date.now(); }
  });
  addEventListener("pagehide", sendExitSummary);

  // ---------- 2. Delegated Click, Input, Copy & Error Tracking Across Every Page ----------
  const cleanTxt = el => ((el && (el.getAttribute("aria-label") || el.title || el.textContent)) || "").replace(/\s+/g, " ").trim().slice(0, 80);

  document.addEventListener("click", e => {
    const el = e.target.closest && e.target.closest("button, a, summary, label.opt, .likert label");
    if (!el || el.closest(".cc")) return;

    // Quiz answers
    const quiz = el.closest(".quiz");
    if (quiz && el.closest(".opts") && el.tagName === "BUTTON") {
      const quizzes = [...document.querySelectorAll(".quiz")];
      const choiceIdx = [...quiz.querySelectorAll(".opts button")].indexOf(el);
      const isRetry = quiz.dataset.tracked === "1";
      quiz.dataset.tracked = "1";
      return track("quiz_answer", {
        quiz_index: quizzes.indexOf(quiz) + 1,
        choice_index: choiceIdx,
        correct: choiceIdx === +quiz.dataset.a,
        is_retry: isRetry
      });
    }
    if (quiz && el.classList.contains("retry")) {
      return track("quiz_retry", { quiz_index: [...document.querySelectorAll(".quiz")].indexOf(quiz) + 1 });
    }

    // UI Language switch (EN / TH)
    if (el.dataset && el.dataset.setlang) {
      return track("language_switch", { language: el.dataset.setlang });
    }

    // Code language switch (Rails / Node) — header or per-block tab
    if (el.closest(".langsw") && el.dataset.l) {
      return track("code_language_switch", { target_code_lang: el.dataset.l, switch_scope: "header" });
    }
    if (el.closest(".cb-tabs") && el.dataset.l) {
      return track("code_language_switch", { target_code_lang: el.dataset.l, switch_scope: "code_block" });
    }

    // Code block Copy button
    const codeBox = el.closest(".code");
    if (codeBox && el.classList.contains("cp")) {
      return track("code_copy_click", {
        code_label: codeBox.dataset.label || "",
        block_lang: (codeBox.querySelector("pre.show") || {}).dataset?.lang || "unknown"
      });
    }

    // Terminal simulator controls (Rails & Server lessons)
    const term = el.closest(".term");
    if (term && el.dataset.a) {
      return track("terminal_action", {
        action: el.dataset.a,
        terminal_title: term.dataset.title || "terminal",
        terminal_index: [...document.querySelectorAll(".term")].indexOf(term) + 1
      });
    }
    if (/^sv-(play|skip|speed)$/.test(el.id || "")) {
      return track("server_terminal_control", { control: el.id, label: cleanTxt(el) });
    }

    // Sequence diagram controls (.anim)
    const anim = el.closest(".anim");
    if (anim && (el.dataset.a || el.dataset.st !== undefined)) {
      return track("sequence_flow_action", {
        action: el.dataset.a || ("step_" + (+el.dataset.st + 1)),
        diagram_title: anim.dataset.title || cleanTxt(anim.querySelector(":scope > header b")) || "sequence"
      });
    }

    // Interactive Labs, Demos, Folder Trees & Threat Layers
    const labBox = el.closest(".demo, .pick, .fx-tree, .sv-seg, #layers");
    if (labBox && el.tagName === "BUTTON") {
      const widget = cleanTxt(labBox.querySelector(":scope > header b")) || labBox.id || labBox.className.split(" ")[0];
      return track("lab_interaction", {
        widget,
        control_label: cleanTxt(el),
        control_data: el.dataset.k || el.dataset.m || el.dataset.leMode || el.dataset.proto || el.dataset.atk || el.dataset.csc || el.dataset.j || ""
      });
    }

    // Links (Outbound vs Internal Navigation)
    if (el.tagName === "A" && el.getAttribute("href")) {
      const href = el.getAttribute("href");
      if (/^(https?:|mailto:|tel:)/i.test(href)) {
        let domain = "external";
        try { domain = new URL(href, location.href).hostname || href.split(":")[0]; } catch (err) {}
        return track("outbound_click", { url: href, domain, link_text: cleanTxt(el) });
      }
      let navZone = "inline";
      if (el.classList.contains("trk")) navZone = "top_track";
      else if (el.closest("nav.top")) navZone = "top_chapter";
      else if (el.closest(".toc")) navZone = "toc";
      else if (el.closest(".pager")) navZone = "pager";
      else if (el.closest(".tracks")) navZone = "home_track_card";
      else if (el.classList.contains("card")) navZone = "home_lesson_card";
      else if (el.closest(".nav-modal")) navZone = "search_modal";
      else if (el.classList.contains("by")) navZone = "author_header";
      return track("navigation_click", { nav_zone: navZone, target_href: href, link_text: cleanTxt(el) });
    }

    // Collapsible <details><summary>
    if (el.tagName === "SUMMARY") {
      return track("details_toggle", { label: cleanTxt(el), open: !el.parentElement.open });
    }

    // Catch-all for any remaining interactive <button>
    if (el.tagName === "BUTTON" && !el.classList.contains("ty-key")) {
      track("ui_button_click", {
        button_id: el.id || "",
        button_text: cleanTxt(el)
      });
    }
  });

  // Form / checkbox / lab input changes
  let inputTimer = null;
  document.addEventListener("change", e => {
    const t = e.target;
    if (!t || (t.closest && t.closest(".cc"))) return;
    if (t.matches && t.matches(".readmark input")) {
      return track("lesson_mark_read", { read: !!t.checked });
    }
    const lab = t.closest && t.closest(".demo, .sv-vals");
    if (lab) {
      const widget = cleanTxt(lab.querySelector(":scope > header b")) || lab.id || "lab_input";
      track("lab_input_change", { widget, input_name: t.id || t.name || t.type });
    }
  });

  document.addEventListener("input", e => {
    const t = e.target;
    if (!t || t.classList.contains("ty-hidden-input") || (t.closest && t.closest(".nav-modal"))) return;
    const lab = t.closest && t.closest(".demo");
    if (lab) {
      clearTimeout(inputTimer);
      inputTimer = setTimeout(() => {
        const widget = cleanTxt(lab.querySelector(":scope > header b")) || lab.id || "lab_demo";
        track("lab_live_typing", { widget, input_id: t.id || t.type });
      }, 800);
    }
  });

  // Clipboard copy tracking
  document.addEventListener("copy", () => {
    const sel = String(window.getSelection ? window.getSelection() : "");
    const active = document.activeElement;
    const inCode = !!(active && active.closest && active.closest(".code, pre, code, .term"));
    track("content_copy", { copied_length: sel.length, in_code_context: inCode });
  });

  // Runtime JS error tracking
  addEventListener("error", e => {
    track("js_error", {
      error_message: String(e.message || "error").slice(0, 120),
      error_file: String(e.filename || "").split("/").pop() + ":" + (e.lineno || 0)
    });
  });

  // ---------- 3. Cookie Settings Modal (accessible from footer anytime) ----------
  function banner(open) {
    let el = document.querySelector(".cc");
    if (!el) {
      el = document.createElement("div");
      el.className = "cc";
      el.setAttribute("role", "dialog");
      el.setAttribute("aria-label", T.label);
      el.innerHTML = `<p>${T.text} <a href="${PRIVACY}">${T.privacy}</a></p>
        <div class="cc-opts" hidden>
          <label><input type="checkbox" checked disabled> <span>${T.necessary}</span></label>
          <label><input type="checkbox" data-k="analytics"> <span>${T.analytics}</span></label>
          <label><input type="checkbox" data-k="marketing"> <span>${T.marketing}</span></label>
        </div>
        <div class="row"><button class="btn" type="button" data-cc="reject">${T.reject}</button><button class="btn" type="button" data-cc="custom">${T.custom}</button><button class="btn" type="button" data-cc="save" hidden>${T.save}</button><button class="btn on" type="button" data-cc="accept">${T.accept}</button></div>`;
      document.body.appendChild(el);
      el.addEventListener("click", e => {
        const b = e.target.closest("[data-cc]"); if (!b) return;
        const a = b.dataset.cc;
        if (a === "custom") { el.querySelector(".cc-opts").hidden = false; b.hidden = true; el.querySelector("[data-cc=save]").hidden = false; return; }
        const box = k => el.querySelector(`[data-k=${k}]`).checked;
        const c = a === "accept" ? { analytics: true, marketing: true } : a === "reject" ? { analytics: false, marketing: false } : { analytics: box("analytics"), marketing: box("marketing") };
        if (c.analytics) track("consent_preference_saved", { analytics: true, marketing: c.marketing });
        write(c); state = read() || c; apply(c); el.remove();
      });
    }
    el.querySelector("[data-k=analytics]").checked = isAnalyticsEnabled();
    el.querySelector("[data-k=marketing]").checked = !!(state && state.marketing);
    if (open) {
      el.querySelector(".cc-opts").hidden = false; el.querySelector("[data-cc=custom]").hidden = true; el.querySelector("[data-cc=save]").hidden = false;
      el.querySelector("[data-cc=save]").focus({ preventScroll: true });
    }
  }

  function init() {
    let refHost = "direct";
    if (document.referrer) { try { refHost = new URL(document.referrer).hostname || "direct"; } catch (e) {} }
    track("page_context", {
      page_title: document.title,
      referrer_host: refHost,
      viewport_w: window.innerWidth,
      viewport_h: window.innerHeight
    });
    addEventListener("scroll", checkScroll, { passive: true });
    checkScroll();

    const f = document.querySelector("footer.site");
    if (f && !f.querySelector(".cc-link")) {
      f.insertAdjacentHTML("beforeend", ` · <a href="${PRIVACY}">${T.privacyLink}</a> · <a href="#" class="cc-link">${T.settings}</a>`);
      f.querySelector(".cc-link").addEventListener("click", e => { e.preventDefault(); banner(true); });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
