// Shared Neovim trainer engine (v01 vanilla, v03 Omarchy/LazyVim): scripted lessons, simulated editor snapshots, TypingCore keyboard
// Usage: NvimTrainer({ lessons, files, fin, storeKey }) — lessons[i] = { name, init, steps:[{keys, say, set, live?}] }
window.NvimTrainer = function (cfg) {
  const C = window.TypingCore;
  if (!C) return;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const LESSONS = cfg.lessons, FILES = cfg.files || [];
  const KEY = cfg.storeKey || "nv-done";
  const TH = document.documentElement.lang === "th";
  const T = TH
    ? { type: "พิมพ์: ", done: "✓ จบบทนี้แล้ว", next: "ต่อ", fin: cfg.fin || "จบทุกบทแล้ว", step: "ขั้น" }
    : { type: "type: ", done: "✓ lesson complete.", next: "next", fin: cfg.fin || "You finished every lesson.", step: "step" };

  // ---------- key notation ----------
  function parse(keys) {
    const out = [];
    for (let i = 0; i < keys.length; i++) {
      if (keys[i] === "<") {
        const j = keys.indexOf(">", i);
        if (j > i) { out.push(keys.slice(i, j + 1)); i = j; continue; }
      }
      out.push(keys[i]);
    }
    return out;
  }
  const LABEL = { "<CR>": "Enter", "<Esc>": "Esc", "<Space>": "Space", "<C-r>": "Ctrl+r", " ": "␣" };
  const label = t => LABEL[t] || (/^<C-(.)>$/.test(t) ? "Ctrl+" + t[3] : t);

  function matches(tok, e) {
    if (tok === "<CR>") return e.key === "Enter";
    if (tok === "<Esc>") return e.key === "Escape" || (e.ctrlKey && e.key === "[");
    if (tok === "<Space>") return e.key === " ";
    const m = /^<C-(.)>$/.exec(tok);
    if (m) return e.ctrlKey && e.key.toLowerCase() === m[1];
    return !e.ctrlKey && !e.metaKey && e.key === tok;
  }

  // ---------- state ----------
  let li = 0, si = 0, ti = 0, state = {}, done = new Set(), soundOn = false;
  try { done = new Set(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch (e) {}

  const lessonsEl = $("nv-lessons"), screen = $("nv-screen"), kbHost = $("nv-kb"), arena = $("nv-arena");
  C.renderKeyboard(kbHost);

  function startLesson(i) {
    li = i; si = 0; ti = 0;
    state = Object.assign({ view: "editor", buf: [], cur: [0, 0], mode: "N", file: "", msg: "" }, LESSONS[i].init);
    $("nv-done").innerHTML = "";
    render();
  }

  function step() { return LESSONS[li].steps[si]; }

  function advance() {
    const s = step();
    state.msg = "";
    Object.assign(state, s.set);
    si++; ti = 0;
    if (soundOn) C.AudioFX.lineComplete();
    if (si >= LESSONS[li].steps.length) {
      done.add(li);
      try { localStorage.setItem(KEY, JSON.stringify([...done])); } catch (e) {}
      const next = li + 1 < LESSONS.length;
      $("nv-done").innerHTML = `<div class="nv-done">${T.done} ${next ? `<button type="button" class="ty-chip on" id="nv-next">${T.next}: ${esc(LESSONS[li + 1].name)} ▶</button>` : T.fin}</div>`;
      const nb = $("nv-next");
      if (nb) nb.onclick = () => { startLesson(li + 1); screen.focus(); };
    }
    render();
  }

  // ---------- rendering ----------
  function lineHtml(no, text, curCol, cls, bar) {
    let tx;
    if (curCol == null) tx = esc(text) || " ";
    else {
      const ch = text[curCol] || " ";
      tx = esc(text.slice(0, curCol)) + `<span class="nv-cur${bar ? " bar" : ""}">${esc(ch)}</span>` + esc(text.slice(curCol + 1));
    }
    return `<div class="nv-ln ${cls || ""}"><span class="no">${no}</span><span class="tx">${tx}</span></div>`;
  }

  function render() {
    lessonsEl.innerHTML = LESSONS.map((l, i) =>
      `<button type="button" role="tab" data-i="${i}" class="${i === li ? "on" : ""} ${done.has(i) ? "done" : ""}">${esc(l.name)}</button>`).join("");

    const s = step();
    const toks = s ? parse(s.keys) : [];
    const typed = toks.slice(0, ti).filter(t => t[0] !== "<" || t === "<Space>").map(t => (t === "<Space>" ? " " : t)).join("");
    const live = s && (s.live || (state.view === "shell" ? "shell" : /^[:/]/.test(s.keys) ? "cmd" : state.mode === "I" ? "insert" : ""));

    $("nv-say").innerHTML = s ? s.say : "";
    $("nv-step").textContent = `${LESSONS[li].name} · ${T.step} ${Math.min(si + 1, LESSONS[li].steps.length)}/${LESSONS[li].steps.length}`;
    $("nv-keys").innerHTML = s ? T.type + toks.map((t, i) => `<span class="nv-k ${i < ti ? "ok" : i === ti ? "next" : ""}">${esc(label(t))}</span>`).join("") : "";

    let body = "", mode = { N: "NORMAL", I: "INSERT" }[state.mode] || "NORMAL", modeCls = state.mode;
    let cmd = state.msg || "", pos = "", title = "nvim";
    if (state.view === "shell") {
      const out = [(cfg.prompt || "guest@blog ~/blog $ ") + (live === "shell" ? typed : "")];
      body = out.map(l => `<div class="nv-ln"><span class="tx">${esc(l)}<span class="nv-cur"> </span></span></div>`).join("");
      mode = "SHELL"; modeCls = "T"; title = "zsh";
    } else if (state.view === "explorer") {
      body = state.list.map((l, i) => {
        const cls = i === state.lcur ? "sel" : "";
        const t = l.endsWith("/") ? `<span class="nv-dir">${esc(l)}</span>` : esc(l);
        return `<div class="nv-ln ${cls}"><span class="no">${i + 1}</span><span class="tx">${i === state.lcur ? "<span class=\"nv-cur\">" + t + "</span>" : t}</span></div>`;
      }).join("");
      pos = `${state.lcur + 1}:1`; title = "netrw";
    } else if (state.view === "finder") {
      const q = live === "query" ? typed : state.query || "";
      const re = new RegExp(q.split("").map(c => c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(".*"), "i");
      const hits = (state.items || FILES).filter(f => re.test(f));
      body = `<div class="nv-finder"><div class="q">${esc(state.ftitle || "Find Files")} › ${esc(q)}<span class="nv-cur"> </span></div>` +
        (hits.map((f, i) => `<div class="nv-ln ${i === 0 ? "sel" : ""}"><span class="tx">&nbsp;${esc(f)}</span></div>`).join("") || `<div class="nv-ln"><span class="tx">&nbsp;no results</span></div>`) + "</div>";
      mode = "FIND"; modeCls = "T"; title = "picker";
    } else {
      const [r, c] = state.cur;
      const buf = state.buf.slice();
      let cc = c;
      if (live === "insert") { buf[r] = buf[r].slice(0, c) + typed + buf[r].slice(c); cc = c + typed.length; }
      const side = state.focus === "side";
      body = buf.map((l, i) => lineHtml(i + 1, l, i === r && !side ? cc : null, i === r && !side ? "cur" : "", state.mode === "I")).join("") +
        Array.from({ length: Math.max(0, 6 - buf.length) }, () => `<div class="nv-tilde">~</div>`).join("");
      if (state.side) {
        const tree = state.side.map((l, i) => {
          const t = /\/$/.test(l) ? `<span class="nv-dir">${esc(l)}</span>` : esc(l);
          return `<div class="nv-ln ${side && i === state.scur ? "sel" : ""}"><span class="tx">${side && i === state.scur ? `<span class="nv-cur">${t}</span>` : t}</span></div>`;
        }).join("");
        body = `<div class="nv-split"><div class="nv-side">${tree}</div><div class="nv-edit">${body}</div></div>`;
      }
      pos = `${r + 1}:${cc + 1}`;
    }
    if (state.popup) body += `<div class="nv-pop"><div class="q">${esc(state.popup.title)}</div>${state.popup.lines.map(l => `<div class="nv-ln"><span class="tx">${esc(l)}</span></div>`).join("")}</div>`;
    if (live === "cmd" && ti > 0) { cmd = typed; mode = "COMMAND"; modeCls = "C"; }
    if (state.mode === "I" && state.view === "editor") cmd = cmd || "-- INSERT --";

    $("nv-body").innerHTML = body;
    $("nv-mode").textContent = mode;
    $("nv-mode").className = "nv-mode " + modeCls;
    $("nv-file").textContent = state.view === "shell" ? "" : state.file || "";
    $("nv-pos").textContent = pos;
    $("nv-cmd").textContent = cmd;
    $("nv-title").innerHTML = state.tabs && state.view === "editor" ? state.tabs.map(t => `<span class="nv-bt${state.file && state.file.endsWith(t) ? " on" : ""}">${esc(t)}</span>`).join("") : esc(title);
    highlight(toks[ti]);
  }

  function highlight(tok) {
    kbHost.querySelectorAll(".ty-key.target,.ty-key.shift-req").forEach(el => el.classList.remove("target", "shift-req"));
    const hint = $("nv-hint");
    if (!tok) { hint.textContent = ""; return; }
    const mark = (id, cls) => { const el = kbHost.querySelector(`[data-kid="${id}"]`); if (el) el.classList.add(cls); };
    const m = /^<C-(.)>$/.exec(tok);
    if (tok === "<CR>") { mark("Enter", "target"); hint.textContent = "[ Enter ] ← R-Pinky"; }
    else if (tok === "<Esc>") { mark("Backquote", "target"); hint.textContent = "[ Esc ] top-left key (many vim users remap Caps Lock → Esc) · or Ctrl+["; }
    else if (tok === "<Space>") { C.highlightChar(kbHost, " "); hint.textContent = "[ Space ] ← Thumb (leader key)"; }
    else if (m) { mark("ControlLeft", "shift-req"); C.highlightChar(kbHost, m[1]); mark("ControlLeft", "shift-req"); hint.textContent = `Ctrl + [ ${m[1]} ]`; }
    else { C.highlightChar(kbHost, tok); hint.textContent = C.describeStroke(tok); }
  }

  // ---------- input ----------
  function press(e) {
    const s = step();
    if (!s) return;
    if (["Shift", "Control", "Alt", "Meta", "CapsLock"].includes(e.key)) return;
    if (e.metaKey) return; // leave browser shortcuts alone
    e.preventDefault();
    const toks = parse(s.keys);
    if (matches(toks[ti], e)) {
      ti++;
      if (soundOn) C.AudioFX.click(ti);
      if (ti >= toks.length) advance(); else render();
    } else {
      if (soundOn) C.AudioFX.error();
      const nk = $("nv-keys").querySelector(".nv-k.next");
      if (nk) { nk.classList.add("bad"); setTimeout(() => nk.classList.remove("bad"), 250); }
      if (e.key.length === 1) C.flashWrongKey(kbHost, e.key);
    }
  }

  screen.addEventListener("keydown", press);
  screen.addEventListener("focus", () => { arena.classList.add("focused"); $("nv-dot").className = "ty-hdr-dot live"; });
  screen.addEventListener("blur", () => { arena.classList.remove("focused"); $("nv-dot").className = "ty-hdr-dot idle"; });
  kbHost.addEventListener("mousedown", e => e.preventDefault());
  kbHost.addEventListener("click", e => { // on-screen keyboard for touch devices
    const b = e.target.closest("[data-kid]");
    if (!b) return;
    const k = C.ID_MAP.get(b.dataset.kid);
    const key = b.dataset.kid === "Enter" ? "Enter" : b.dataset.kid === "Backquote" ? "Escape" : b.dataset.kid === "Space" ? " " : k && !k.mod ? k.p : null;
    if (key) press({ key, preventDefault() {}, ctrlKey: false, metaKey: false });
  });
  lessonsEl.addEventListener("click", e => {
    const b = e.target.closest("[data-i]");
    if (b) { startLesson(+b.dataset.i); screen.focus(); }
  });
  $("nv-btn-reset").onclick = () => { startLesson(li); screen.focus(); };
  $("nv-btn-skip").onclick = () => { if (step()) advance(); screen.focus(); };
  $("nv-btn-kb").onclick = e => { const d = $("nv-kb-drawer"); d.hidden = !d.hidden; e.target.classList.toggle("on", !d.hidden); };
  $("nv-btn-sound").onclick = e => { soundOn = !soundOn; e.target.textContent = `[sound:${soundOn ? "on" : "off"}]`; e.target.classList.toggle("on", soundOn); };

  startLesson(0);
};
