// Shared engine for Track #4 (Coding Typing): 15u mechanical ANSI QWERTY, 2-hand SVG, Web Audio synth, WPM benchmarks, heatmap & round history
window.TypingCore = (() => {
  const FINGERS = {
    lp: { id: "lp", hand: "L", color: "var(--f-lp)", anchor: "A", en: "L-Pinky", th: "ก้อยซ้าย" },
    lr: { id: "lr", hand: "L", color: "var(--f-lr)", anchor: "S", en: "L-Ring", th: "นางซ้าย" },
    lm: { id: "lm", hand: "L", color: "var(--f-lm)", anchor: "D", en: "L-Middle", th: "กลางซ้าย" },
    li: { id: "li", hand: "L", color: "var(--f-li)", anchor: "F", en: "L-Index", th: "ชี้ซ้าย" },
    th: { id: "th", hand: "B", color: "var(--f-th)", anchor: "Space", en: "Thumb", th: "นิ้วโป้ง" },
    ri: { id: "ri", hand: "R", color: "var(--f-ri)", anchor: "J", en: "R-Index", th: "ชี้ขวา" },
    rm: { id: "rm", hand: "R", color: "var(--f-rm)", anchor: "K", en: "R-Middle", th: "กลางขวา" },
    rr: { id: "rr", hand: "R", color: "var(--f-rr)", anchor: "L", en: "R-Ring", th: "นางขวา" },
    rp: { id: "rp", hand: "R", color: "var(--f-rp)", anchor: ";", en: "R-Pinky", th: "ก้อยขวา" }
  };

  // True 60% mechanical ANSI US QWERTY — every row sums to exact 15.0u so 1u keys are true 1:1 squares
  // `altF` marks far top-left / far top-right keys where smaller hands may optionally reach with Ring finger (lr / rr)
  const KB_ROWS = [
    [
      { id: "Backquote", p: "`", s: "~", f: "lp", altF: "lr" },
      { id: "Digit1", p: "1", s: "!", f: "lp", altF: "lr" },
      { id: "Digit2", p: "2", s: "@", f: "lr" },
      { id: "Digit3", p: "3", s: "#", f: "lm" },
      { id: "Digit4", p: "4", s: "$", f: "li" },
      { id: "Digit5", p: "5", s: "%", f: "li" },
      { id: "Digit6", p: "6", s: "^", f: "ri" },
      { id: "Digit7", p: "7", s: "&", f: "ri" },
      { id: "Digit8", p: "8", s: "*", f: "rm" },
      { id: "Digit9", p: "9", s: "(", f: "rr" },
      { id: "Digit0", p: "0", s: ")", f: "rp", altF: "rr" },
      { id: "Minus", p: "-", s: "_", f: "rp", altF: "rr" },
      { id: "Equal", p: "=", s: "+", f: "rp", altF: "rr" },
      { id: "Backspace", p: "⌫ Back", f: "rp", altF: "rr", u: 2.0, mod: true }
    ],
    [
      { id: "Tab", p: "Tab ⇥", f: "lp", altF: "lr", u: 1.5, mod: true },
      { id: "KeyQ", p: "q", s: "Q", f: "lp" },
      { id: "KeyW", p: "w", s: "W", f: "lr" },
      { id: "KeyE", p: "e", s: "E", f: "lm" },
      { id: "KeyR", p: "r", s: "R", f: "li" },
      { id: "KeyT", p: "t", s: "T", f: "li" },
      { id: "KeyY", p: "y", s: "Y", f: "ri" },
      { id: "KeyU", p: "u", s: "U", f: "ri" },
      { id: "KeyI", p: "i", s: "I", f: "rm" },
      { id: "KeyO", p: "o", s: "O", f: "rr" },
      { id: "KeyP", p: "p", s: "P", f: "rp" },
      { id: "BracketLeft", p: "[", s: "{", f: "rp", altF: "rr" },
      { id: "BracketRight", p: "]", s: "}", f: "rp", altF: "rr" },
      { id: "Backslash", p: "\\", s: "|", f: "rp", altF: "rr", u: 1.5 }
    ],
    [
      { id: "CapsLock", p: "Caps", f: "lp", u: 1.75, mod: true },
      { id: "KeyA", p: "a", s: "A", f: "lp", home: true },
      { id: "KeyS", p: "s", s: "S", f: "lr", home: true },
      { id: "KeyD", p: "d", s: "D", f: "lm", home: true },
      { id: "KeyF", p: "f", s: "F", f: "li", home: true, bump: true },
      { id: "KeyG", p: "g", s: "G", f: "li" },
      { id: "KeyH", p: "h", s: "H", f: "ri" },
      { id: "KeyJ", p: "j", s: "J", f: "ri", home: true, bump: true },
      { id: "KeyK", p: "k", s: "K", f: "rm", home: true },
      { id: "KeyL", p: "l", s: "L", f: "rr", home: true },
      { id: "Semicolon", p: ";", s: ":", f: "rp", home: true },
      { id: "Quote", p: "'", s: "\"", f: "rp" },
      { id: "Enter", p: "Enter ↵", f: "rp", u: 2.25, mod: true }
    ],
    [
      { id: "ShiftLeft", p: "⇧ Shift", f: "lp", u: 2.25, mod: true },
      { id: "KeyZ", p: "z", s: "Z", f: "lp" },
      { id: "KeyX", p: "x", s: "X", f: "lr" },
      { id: "KeyC", p: "c", s: "C", f: "lm" },
      { id: "KeyV", p: "v", s: "V", f: "li" },
      { id: "KeyB", p: "b", s: "B", f: "li" },
      { id: "KeyN", p: "n", s: "N", f: "ri" },
      { id: "KeyM", p: "m", s: "M", f: "ri" },
      { id: "Comma", p: ",", s: "<", f: "rm" },
      { id: "Period", p: ".", s: ">", f: "rr" },
      { id: "Slash", p: "/", s: "?", f: "rp" },
      { id: "ShiftRight", p: "⇧ Shift", f: "rp", u: 2.75, mod: true }
    ],
    [
      { id: "ControlLeft", p: "Ctrl", f: "lp", u: 1.25, mod: true },
      { id: "AltLeft", p: "Opt", f: "lp", u: 1.25, mod: true },
      { id: "MetaLeft", p: "⌘", f: "th", u: 1.25, mod: true },
      { id: "Space", p: "", ch: " ", f: "th", u: 6.25, home: true },
      { id: "MetaRight", p: "⌘", f: "th", u: 1.25, mod: true },
      { id: "AltRight", p: "Opt", f: "rp", u: 1.25, mod: true },
      { id: "Fn", p: "Fn", f: "rp", u: 1.25, mod: true },
      { id: "ControlRight", p: "Ctrl", f: "rp", u: 1.25, mod: true }
    ]
  ];

  // Build fast lookup map from printable char -> key metadata + opposite-hand Shift
  const CHAR_MAP = new Map();
  const ID_MAP = new Map();
  KB_ROWS.forEach(row => {
    row.forEach(k => {
      ID_MAP.set(k.id, k);
      if (k.ch === " ") {
        CHAR_MAP.set(" ", { ch: " ", key: k, finger: FINGERS[k.f], altFinger: null, shift: false, shiftKey: null, shiftFinger: null });
      } else if (!k.mod) {
        const fg = FINGERS[k.f];
        const altFg = k.altF ? FINGERS[k.altF] : null;
        CHAR_MAP.set(k.p, { ch: k.p, key: k, finger: fg, altFinger: altFg, shift: false, shiftKey: null, shiftFinger: null });
        if (k.s) {
          const oppShift = fg.hand === "L" ? "ShiftRight" : "ShiftLeft";
          const oppFinger = fg.hand === "L" ? FINGERS.rp : FINGERS.lp;
          CHAR_MAP.set(k.s, { ch: k.s, key: k, finger: fg, altFinger: altFg, shift: true, shiftKey: oppShift, shiftFinger: oppFinger });
        }
      }
    });
  });

  function infoForChar(ch) {
    return CHAR_MAP.get(ch) || null;
  }

  function fingerLabel(fObj) {
    if (!fObj) return "";
    return TH ? fObj.th : fObj.en;
  }

  function describeStroke(ch) {
    const info = infoForChar(ch);
    if (!info) return "";
    const keyDisp = ch === " " ? "SPACE" : ch;
    const altNote = info.altFinger
      ? (TH ? ` / ${fingerLabel(info.altFinger)} ก็ได้` : ` / ${fingerLabel(info.altFinger)} opt`)
      : "";
    const fname = fingerLabel(info.finger) + altNote;
    if (!info.shift) {
      return TH
        ? `[ ${keyDisp} ] ← ${fname} (ฐาน ${info.finger.anchor})`
        : `[ ${keyDisp} ] ← ${fname} (home: ${info.finger.anchor})`;
    }
    const sname = fingerLabel(info.shiftFinger);
    const side = info.shiftKey === "ShiftLeft" ? (TH ? "Shift ซ้าย" : "L-Shift") : (TH ? "Shift ขวา" : "R-Shift");
    return TH
      ? `${side} (${sname}) + [ ${keyDisp} ] (${fname})`
      : `${side} (${sname}) + [ ${keyDisp} ] (${fname})`;
  }

  // Render realistic 60% mechanical ANSI QWERTY keyboard with 3D sculpted caps
  function renderKeyboard(host, opts = {}) {
    if (!host) return;
    const compact = !!opts.compact;
    const html = `<div class="ty-kb-case"><div class="ty-kb${compact ? " ty-kb-compact" : ""}">` + KB_ROWS.map(row =>
      `<div class="ty-kb-row">` + row.map(k => {
        const fc = FINGERS[k.f] ? FINGERS[k.f].color : "#339af0";
        const altFc = k.altF && FINGERS[k.altF] ? `;--altfc:${FINGERS[k.altF].color}` : "";
        const altAttr = k.altF ? ` data-altf="${esc(k.altF)}"` : "";
        const isLetter = /^[a-z]$/.test(k.p);
        const cls = ["ty-key", isLetter ? "letter" : "", k.mod ? "mod" : "", k.home ? "home" : "", k.bump ? "bump" : ""].filter(Boolean).join(" ");
        // Realistic legends: single uppercase glyph on letter caps, dual top/bottom legends on number/symbol caps
        const top = (!isLetter && k.s) ? `<span class="sh">${esc(k.s)}</span>` : "";
        const main = isLetter ? k.p.toUpperCase() : k.p;
        const bump = k.bump ? `<i class="homing"></i>` : "";
        return `<button type="button" class="${cls}" data-kid="${esc(k.id)}" data-f="${esc(k.f)}"${altAttr} style="--u:${k.u || 1};--fc:${fc}${altFc}" tabindex="-1"><span class="cap">${top}<span class="pr">${esc(main)}</span>${bump}</span></button>`;
      }).join("") + `</div>`
    ).join("") + `</div></div>`;
    host.innerHTML = html;
  }

  // Render anatomical 2-Hand SVG diagram (Left Hand + Right Hand) — pure path geometry, zero SVG rotate() transforms
  function renderHands(host) {
    if (!host) return;
    const leftTitle = TH ? "มือซ้าย (วางนิ้วที่ A · S · D · F)" : "Left Hand (rest on A · S · D · F)";
    const rightTitle = TH ? "มือขวา (วางนิ้วที่ J · K · L · ;)" : "Right Hand (rest on J · K · L · ;)";
    host.innerHTML = `
      <div class="ty-hands-panel">
        <div class="ty-hand-card">
          <div class="htitle">${esc(leftTitle)}</div>
          <svg class="ty-hand-svg" viewBox="0 0 240 170" aria-hidden="true">
            <path class="palm" d="M24,94 Q22,156 88,160 L128,160 Q162,156 166,124 Q168,100 157,86 L24,86 Z"></path>
            <g data-hfinger="lp" style="--fc:var(--f-lp)">
              <rect class="fpad" x="24" y="44" width="26" height="54" rx="13"></rect>
              <text class="flabel" x="37" y="72">A</text>
            </g>
            <g data-hfinger="lr" style="--fc:var(--f-lr)">
              <rect class="fpad" x="58" y="22" width="27" height="74" rx="13.5"></rect>
              <text class="flabel" x="71.5" y="56">S</text>
            </g>
            <g data-hfinger="lm" style="--fc:var(--f-lm)">
              <rect class="fpad" x="93" y="12" width="28" height="84" rx="14"></rect>
              <text class="flabel" x="107" y="49">D</text>
            </g>
            <g data-hfinger="li" style="--fc:var(--f-li)">
              <rect class="fpad" x="129" y="24" width="28" height="72" rx="14"></rect>
              <text class="flabel" x="143" y="57">F_</text>
            </g>
            <g data-hfinger="th" style="--fc:var(--f-th)">
              <path class="fpad" d="M154.4,113.5 L190.4,87.5 A13,13 0 0,1 205.6,108.5 L169.6,134.5 A13,13 0 0,1 154.4,113.5 Z"></path>
              <text class="flabel" x="180" y="115">␣</text>
            </g>
          </svg>
        </div>
        <div class="ty-hand-card">
          <div class="htitle">${esc(rightTitle)}</div>
          <svg class="ty-hand-svg" viewBox="0 0 240 170" aria-hidden="true">
            <path class="palm" d="M216,94 Q218,156 152,160 L112,160 Q78,156 74,124 Q72,100 83,86 L216,86 Z"></path>
            <g data-hfinger="th" style="--fc:var(--f-th)">
              <path class="fpad" d="M85.6,113.5 L49.6,87.5 A13,13 0 0,0 34.4,108.5 L70.4,134.5 A13,13 0 0,0 85.6,113.5 Z"></path>
              <text class="flabel" x="60" y="115">␣</text>
            </g>
            <g data-hfinger="ri" style="--fc:var(--f-ri)">
              <rect class="fpad" x="83" y="24" width="28" height="72" rx="14"></rect>
              <text class="flabel" x="97" y="57">_J</text>
            </g>
            <g data-hfinger="rm" style="--fc:var(--f-rm)">
              <rect class="fpad" x="119" y="12" width="28" height="84" rx="14"></rect>
              <text class="flabel" x="133" y="49">K</text>
            </g>
            <g data-hfinger="rr" style="--fc:var(--f-rr)">
              <rect class="fpad" x="155" y="22" width="27" height="74" rx="13.5"></rect>
              <text class="flabel" x="168.5" y="56">L</text>
            </g>
            <g data-hfinger="rp" style="--fc:var(--f-rp)">
              <rect class="fpad" x="190" y="44" width="26" height="54" rx="13"></rect>
              <text class="flabel" x="203" y="72">;</text>
            </g>
          </svg>
        </div>
      </div>`;
  }

  function highlightChar(scope, ch) {
    if (!scope) return null;
    $$(".ty-key.target, .ty-key.shift-req", scope).forEach(el => el.classList.remove("target", "shift-req"));
    $$("[data-hfinger].fg-active, [data-hfinger].fg-alt", scope).forEach(el => el.classList.remove("fg-active", "fg-alt"));
    if (!ch) return null;
    const info = infoForChar(ch);
    if (!info) return null;
    const kEl = $(`[data-kid="${info.key.id}"]`, scope);
    if (kEl) kEl.classList.add("target");
    $$(`[data-hfinger="${info.finger.id}"]`, scope).forEach(el => el.classList.add("fg-active"));
    if (info.altFinger) {
      $$(`[data-hfinger="${info.altFinger.id}"]`, scope).forEach(el => {
        if (!el.classList.contains("fg-active")) el.classList.add("fg-alt");
      });
    }
    if (info.shift && info.shiftKey) {
      const sEl = $(`[data-kid="${info.shiftKey}"]`, scope);
      if (sEl) sEl.classList.add("shift-req");
      if (info.shiftFinger) {
        $$(`[data-hfinger="${info.shiftFinger.id}"]`, scope).forEach(el => {
          el.classList.remove("fg-alt");
          el.classList.add("fg-active");
        });
      }
    }
    return info;
  }

  function flashWrongKey(scope, ch) {
    if (!scope || !ch) return;
    const info = infoForChar(ch);
    if (!info) return;
    const kEl = $(`[data-kid="${info.key.id}"]`, scope);
    if (!kEl) return;
    kEl.classList.add("wrong");
    setTimeout(() => kEl.classList.remove("wrong"), 220);
  }

  // ---------- Synthesized Web Audio Mechanical Switch & Cyber SFX ----------
  const AudioFX = (() => {
    let ctx = null;
    const ensure = () => {
      if (!ctx && (window.AudioContext || window.webkitAudioContext)) {
        try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
      }
      if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
      return ctx;
    };
    function click(combo = 0) {
      if (!Prefs.get().sound) return;
      const c = ensure(); if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      const boost = Math.min(combo, 60) * 1.8;
      osc.type = "triangle";
      osc.frequency.setValueAtTime(175 + boost, now);
      osc.frequency.exponentialRampToValueAtTime(68, now + 0.028);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
      osc.connect(gain); gain.connect(c.destination);
      osc.start(now); osc.stop(now + 0.032);
    }
    function error() {
      if (!Prefs.get().sound) return;
      const c = ensure(); if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(135, now);
      osc.frequency.linearRampToValueAtTime(92, now + 0.085);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(gain); gain.connect(c.destination);
      osc.start(now); osc.stop(now + 0.095);
    }
    function lineComplete() {
      if (!Prefs.get().sound) return;
      const c = ensure(); if (!c) return;
      const now = c.currentTime;
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.045);
        gain.gain.setValueAtTime(0.045, now + i * 0.045);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.14);
        osc.connect(gain); gain.connect(c.destination);
        osc.start(now + i * 0.045); osc.stop(now + i * 0.045 + 0.15);
      });
    }
    function idleReset() {
      if (!Prefs.get().sound) return;
      const c = ensure(); if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.18);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      osc.connect(gain); gain.connect(c.destination);
      osc.start(now); osc.stop(now + 0.2);
    }
    return { click, error, lineComplete, idleReset };
  })();

  // ---------- Tier-Aware Programmer WPM Benchmark Classifier ----------
  function classifyWpm(wpm, tier = "oneliners") {
    const isKw = tier === "keywords";
    const avgMin = isKw ? 50 : 35;
    const avgMax = isKw ? 65 : 50;
    const fastMax = isKw ? 84 : 69;
    const warmMax = isKw ? 34 : 24;
    const scaleMax = isKw ? 105 : 85;
    const pct = Math.max(0, Math.min(100, Math.round((wpm / scaleMax) * 100)));
    const zoneLeft = Math.round((avgMin / scaleMax) * 100);
    const zoneWidth = Math.round(((avgMax - avgMin) / scaleMax) * 100);
    const rangeStr = `${avgMin}–${avgMax} WPM`;

    if (wpm <= 0) {
      return {
        id: "idle", pct: 0, zoneLeft, zoneWidth, avgMin, avgMax, scaleMax, rangeStr,
        label: TH ? `[IDLE] ค่าเฉลี่ย Dev: ${rangeStr}` : `[IDLE] Dev avg: ${rangeStr}`
      };
    }
    if (wpm <= warmMax) {
      return {
        id: "warmup", pct, zoneLeft, zoneWidth, avgMin, avgMax, scaleMax, rangeStr,
        label: TH ? `< ค่าเฉลี่ย (${rangeStr}) · กำลังจูนนิ้ว` : `< Dev Avg (${rangeStr}) · Warming Up`
      };
    }
    if (wpm < avgMin) {
      return {
        id: "approaching", pct, zoneLeft, zoneWidth, avgMin, avgMax, scaleMax, rangeStr,
        label: TH ? `ใกล้ค่าเฉลี่ย Dev (${rangeStr})` : `Approaching Dev Avg (${rangeStr})`
      };
    }
    if (wpm <= avgMax) {
      return {
        id: "average", pct, zoneLeft, zoneWidth, avgMin, avgMax, scaleMax, rangeStr,
        label: TH ? `[OK] ค่าเฉลี่ยโปรแกรมเมอร์ (${rangeStr})` : `[OK] Normal Programmer Avg (${rangeStr})`
      };
    }
    if (wpm <= fastMax) {
      return {
        id: "fast", pct, zoneLeft, zoneWidth, avgMin, avgMax, scaleMax, rangeStr,
        label: TH ? `[FAST] เร็วกว่า Dev ทั่วไป (${rangeStr})` : `[FAST] Above Dev Avg (${rangeStr})`
      };
    }
    return {
      id: "elite", pct, zoneLeft, zoneWidth, avgMin, avgMax, scaleMax, rangeStr,
      label: TH ? `[TOP 5%] สายเทพพิมพ์โค้ด (${rangeStr})` : `[TOP 5%] Cracked Code Typist (${rangeStr})`
    };
  }

  // ---------- Preferences & LocalStorage Round / Key / Drill Store ----------
  const DEFAULT_PREFS = {
    sound: true,
    fx: !reduceMotion,
    strict: false,
    hint: true,
    liveKb: true,
    topic: "all",
    tier: "oneliners",
    roundLen: 10
  };
  const Prefs = {
    get() { return Object.assign({}, DEFAULT_PREFS, store.get("typing:prefs", {})); },
    set(patch) {
      const next = Object.assign(Prefs.get(), patch);
      store.set("typing:prefs", next);
      return next;
    }
  };

  const Telemetry = {
    getRounds() {
      const list = store.get("typing:rounds", []);
      return Array.isArray(list) ? list : [];
    },
    saveRound(r) {
      const list = Telemetry.getRounds();
      const entry = {
        id: "r_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
        ts: new Date().toISOString(),
        topic: r.topic || "all",
        tier: r.tier || "oneliners",
        prompts: r.prompts || 0,
        wpm: Math.round(r.wpm || 0),
        rawWpm: Math.round(r.rawWpm || r.wpm || 0),
        acc: Math.round((r.acc || 0) * 10) / 10,
        chars: r.chars || 0,
        errors: r.errors || 0,
        maxCombo: r.maxCombo || 0,
        resets: r.resets || 0,
        sec: Math.round((r.sec || 0) * 10) / 10
      };
      list.push(entry);
      if (list.length > 500) list.splice(0, list.length - 500);
      store.set("typing:rounds", list);
      return entry;
    },
    recordKey(expectedChar, ok) {
      const info = infoForChar(expectedChar);
      if (!info) return;
      const keys = store.get("typing:keys", {});
      const kId = info.key.id;
      if (!keys[kId]) keys[kId] = { h: 0, m: 0 };
      if (ok) keys[kId].h++; else keys[kId].m++;
      store.set("typing:keys", keys);

      const fingers = store.get("typing:fingers", {});
      const fId = info.finger.id;
      if (!fingers[fId]) fingers[fId] = { h: 0, m: 0 };
      if (ok) fingers[fId].h++; else fingers[fId].m++;
      store.set("typing:fingers", fingers);
    },
    getKeys() { return store.get("typing:keys", {}); },
    getFingers() { return store.get("typing:fingers", {}); },
    getDrills() { return store.get("typing:drills", {}); },
    saveDrill(stageId, wpm, acc) {
      const d = Telemetry.getDrills();
      const prev = d[stageId] || { bestWpm: 0, bestAcc: 0, runs: 0 };
      d[stageId] = {
        done: true,
        bestWpm: Math.max(prev.bestWpm || 0, Math.round(wpm)),
        bestAcc: Math.max(prev.bestAcc || 0, Math.round(acc)),
        runs: (prev.runs || 0) + 1,
        at: new Date().toISOString()
      };
      store.set("typing:drills", d);
      return d[stageId];
    },
    exportData() {
      return JSON.stringify({
        version: 1,
        exportedAt: new Date().toISOString(),
        rounds: Telemetry.getRounds(),
        keys: Telemetry.getKeys(),
        fingers: Telemetry.getFingers(),
        drills: Telemetry.getDrills()
      }, null, 2);
    },
    importData(jsonStr) {
      const data = JSON.parse(jsonStr);
      if (!data || !Array.isArray(data.rounds)) throw new Error("Invalid typing backup JSON");
      store.set("typing:rounds", data.rounds.slice(-500));
      if (data.keys && typeof data.keys === "object") store.set("typing:keys", data.keys);
      if (data.fingers && typeof data.fingers === "object") store.set("typing:fingers", data.fingers);
      if (data.drills && typeof data.drills === "object") store.set("typing:drills", data.drills);
      return data.rounds.length;
    },
    clearAll() {
      store.set("typing:rounds", []);
      store.set("typing:keys", {});
      store.set("typing:fingers", {});
      store.set("typing:drills", {});
    }
  };

  const TOPICS = {
    all: { en: "all", th: "รวม" },
    js: { en: "js", th: "js" },
    python: { en: "python", th: "python" },
    csharp: { en: "c#", th: "c#" },
    go: { en: "go", th: "go" },
    rust: { en: "rust", th: "rust" },
    rails: { en: "rails", th: "rails" },
    git: { en: "git", th: "git" },
    bash: { en: "bash", th: "bash" },
    linux: { en: "linux", th: "linux" }
  };

  const TIERS = {
    keywords: { en: "t1:keywords", th: "t1:คำสั่งสั้น" },
    oneliners: { en: "t2:one-liners", th: "t2:บรรทัดจริง" },
    power: { en: "t3:power-cli", th: "t3:แฟล็ก&สำนวน" }
  };

  function fmtDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleString(TH ? "th-TH" : "en-GB", {
        month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit"
      });
    } catch (e) { return iso || ""; }
  }

  // ---------- Shared Heatmap Renderer (used on both t02 and t03) ----------
  function updateHeatmap(kbHost, summaryEl) {
    if (!kbHost) return;
    if (!$(".ty-kb", kbHost)) renderKeyboard(kbHost, { compact: true });
    const keyStats = Telemetry.getKeys();
    const fingerStats = Telemetry.getFingers();
    const keyEls = $$(".ty-key", kbHost);
    const weakList = [];
    let totalRecorded = 0;

    keyEls.forEach(el => {
      el.classList.remove("heat-0", "heat-ok", "heat-warn", "heat-bad");
      const kid = el.dataset.kid;
      const st = keyStats[kid];
      if (!st || (st.h + st.m) < 2) {
        el.classList.add("heat-0");
        return;
      }
      const tot = st.h + st.m;
      totalRecorded += tot;
      const acc = (st.h / tot) * 100;
      if (acc >= 96) el.classList.add("heat-ok");
      else if (acc >= 88) el.classList.add("heat-warn");
      else el.classList.add("heat-bad");

      const meta = ID_MAP.get(kid);
      if (meta && !meta.mod && st.m > 0) {
        weakList.push({ label: meta.s && !/^[A-Z]$/.test(meta.s) ? `${meta.p} ${meta.s}` : meta.p.toUpperCase(), acc, misses: st.m, tot, finger: FINGERS[meta.f] });
      }
    });

    if (!summaryEl) return;
    if (totalRecorded < 5) {
      summaryEl.innerHTML = `<span style="color:#b1bac4">${esc(TH ? "[NO_DATA] พิมพ์อย่างน้อย 5 ตัวอักษรเพื่อสร้าง heatmap" : "[NO_DATA] Type >= 5 chars to populate key heatmap")}</span>`;
      return;
    }

    weakList.sort((a, b) => a.acc - b.acc || b.misses - a.misses);
    const topWeak = weakList.slice(0, 6);
    const weakLbl = TH ? "WEAK_KEYS:" : "WEAK_KEYS:";
    const weakHtml = topWeak.length
      ? `<div><b style="color:#c9d1d9">${weakLbl}</b> ` + topWeak.map(w =>
          `<span class="ty-chip" style="margin:2px 4px 2px 0;cursor:default"><span class="ty-fdot" style="background:${w.finger.color}"></span><span style="color:#e6edf3">${esc(w.label)}</span> <span style="color:#ff7b72">${w.acc.toFixed(0)}%</span> <span style="color:#b1bac4">(-${w.misses})</span></span>`
        ).join("") + `</div>`
      : `<div style="color:#56d364;font-weight:700">[OK] 0 weak keys (&gt;=96%)</div>`;

    const fOrder = ["lp", "lr", "lm", "li", "th", "ri", "rm", "rr", "rp"];
    const fBadges = fOrder.map(fid => {
      const fst = fingerStats[fid];
      if (!fst || (fst.h + fst.m) === 0) return "";
      const f = FINGERS[fid];
      const acc = Math.round((fst.h / (fst.h + fst.m)) * 100);
      const col = acc >= 96 ? "#56d364" : acc >= 88 ? "#e3b341" : "#ff7b72";
      return `<span class="ty-chip" style="margin:2px 4px 2px 0;cursor:default"><span class="ty-fdot" style="background:${f.color}"></span>${esc(fingerLabel(f))} <b style="color:${col}">${acc}%</b></span>`;
    }).filter(Boolean).join("");

    summaryEl.innerHTML = `${weakHtml}<div style="margin-top:6px"><b style="color:#c9d1d9">FINGERS:</b> ${fBadges}</div>`;
  }

  // ---------- Shared Round History Table & Backup/Clear Controls (used on t02 and t03) ----------
  function renderHistoryRows(rounds, tbodyEl, wrapEl, emptyEl) {
    if (!tbodyEl) return;
    if (!rounds.length) {
      if (wrapEl) wrapEl.hidden = true;
      if (emptyEl) {
        emptyEl.hidden = false;
        emptyEl.textContent = TH ? "[0 ROUNDS SAVED]" : "[0 ROUNDS SAVED]";
      }
      tbodyEl.innerHTML = "";
      return;
    }
    if (wrapEl) wrapEl.hidden = false;
    if (emptyEl) emptyEl.hidden = true;
    const rows = rounds.map((r, idx) => ({ r, num: idx + 1 })).reverse().map(({ r, num }) => {
      const stName = TOPICS[r.topic] ? (TH ? TOPICS[r.topic].th : TOPICS[r.topic].en) : r.topic;
      const trName = TIERS[r.tier] ? (TH ? TIERS[r.tier].th : TIERS[r.tier].en) : r.tier;
      const bench = classifyWpm(r.wpm, r.tier);
      return `<tr>
        <td><b>#${num}</b></td>
        <td style="white-space:nowrap">${esc(fmtDate(r.ts))}</td>
        <td><code>${esc(stName)}</code></td>
        <td>${esc(trName)}</td>
        <td>${r.prompts}</td>
        <td><b style="color:#56d364">${r.wpm}</b></td>
        <td>${r.acc}%</td>
        <td>${r.maxCombo}x</td>
        <td>${r.resets || 0}</td>
        <td>${esc(bench.label)}</td>
      </tr>`;
    }).join("");
    tbodyEl.innerHTML = rows;
  }

  function bindDataControls({ exportBtn, importBtn, fileInput, clearBtn, statusEl, onChanged }) {
    let clearArmed = false;
    const clearDefaultLbl = clearBtn ? clearBtn.textContent : "";

    if (exportBtn) {
      exportBtn.addEventListener("click", () => {
        if (window.trackEvent) window.trackEvent("typing_storage_export", { rounds_count: Telemetry.getRounds().length });
        const blob = new Blob([Telemetry.exportData()], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `typing-telemetry-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      });
    }

    if (importBtn && fileInput) {
      importBtn.addEventListener("click", () => fileInput.click());
      fileInput.addEventListener("change", () => {
        const f = fileInput.files && fileInput.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const cnt = Telemetry.importData(String(reader.result || ""));
            if (window.trackEvent) window.trackEvent("typing_storage_import", { rounds_imported: cnt });
            if (statusEl) { statusEl.textContent = `[OK] imported ${cnt} rounds`; statusEl.style.color = "#56d364"; }
            if (onChanged) onChanged();
          } catch (e) {
            if (statusEl) { statusEl.textContent = "[ERR] invalid JSON"; statusEl.style.color = "#ff7b72"; }
          }
          fileInput.value = "";
        };
        reader.readAsText(f);
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        if (!clearArmed) {
          clearArmed = true;
          clearBtn.textContent = TH ? "[คลิกซ้ำเพื่อยืนยันลบ]" : "[CLICK AGAIN TO WIPE]";
          setTimeout(() => {
            if (clearArmed) { clearArmed = false; clearBtn.textContent = clearDefaultLbl; }
          }, 4000);
          return;
        }
        clearArmed = false;
        if (window.trackEvent) window.trackEvent("typing_storage_clear", { previous_rounds: Telemetry.getRounds().length });
        Telemetry.clearAll();
        clearBtn.textContent = clearDefaultLbl;
        if (statusEl) { statusEl.textContent = "[WIPED] localStorage cleared"; statusEl.style.color = "#c9d1d9"; }
        if (onChanged) onChanged();
      });
    }
  }

  return {
    FINGERS,
    KB_ROWS,
    ID_MAP,
    TOPICS,
    TIERS,
    fmtDate,
    infoForChar,
    fingerLabel,
    describeStroke,
    renderKeyboard,
    renderHands,
    highlightChar,
    flashWrongKey,
    AudioFX,
    classifyWpm,
    Prefs,
    Telemetry,
    updateHeatmap,
    renderHistoryRows,
    bindDataControls
  };
})();
