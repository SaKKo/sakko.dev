// Interactive 5-stage touch-typing drill + static finger-by-finger reference map for t01-touch-typing
(() => {
  const C = window.TypingCore;
  if (!C) return;

  const STAGES = [
    {
      id: "s1",
      en: ["1 · Home Row", "a s d f g · h j k l ;"],
      th: ["1 · แถวเหย้า", "a s d f g · h j k l ;"],
      lines: [
        "asdf jkl; fjdkigh; sad lad ask dad;",
        "flask flag dash half glad; add all hash;",
        "ajak; slashless flags fall; ask half glass;"
      ]
    },
    {
      id: "s2",
      en: ["2 · Letter Reaches", "top & bottom rows -> F / J"],
      th: ["2 · เอื้อมบน-ล่าง", "พิมพ์แล้วดึงนิ้วกลับ F / J"],
      lines: [
        "const let var async await fetch return export",
        "git status branch switch merge rebase stash",
        "rails server routes model migrate render json"
      ]
    },
    {
      id: "s3",
      en: ["3 · Opposite Shift", "camelCase & SNAKE_CASE"],
      th: ["3 · Shift สลับมือ", "camelCase & SNAKE_CASE"],
      lines: [
        "currentUser userId getProfile isAdmin hasAccess",
        "ApplicationRecord ActionController ActiveSupport",
        "RAILS_ENV SECRET_KEY NODE_ENV PATH HOME"
      ]
    },
    {
      id: "s4",
      en: ["4 · Numbers & Row 1", "ports, $VARS & operators"],
      th: ["4 · ตัวเลข & แถวบน", "พอร์ต $VARS และเครื่องหมายบน"],
      lines: [
        "port 3000 5432 8080 443 22 status 200 404",
        "echo $HOME $USER #comment @admin 100% ^main",
        "a && b * 2 != 0 !flag $1 $2 2>&1"
      ]
    },
    {
      id: "s5",
      en: ["5 · R-Pinky Symbols", "- _ = + [ ] ; : ' \" / | =>"],
      th: ["5 · สัญลักษณ์ก้อยขวา", "- _ = + [ ] ; : ' \" / | =>"],
      lines: [
        "git log --oneline -n 5 | grep -i \"fix\"",
        "user_id = params[:id] || 'guest_user';",
        "items.map(x => x.name).join(' / ')"
      ]
    }
  ];

  const T = TH ? {
    lineOf: "ln",
    stageDone: "[DONE] ผ่านด่านนี้แล้ว",
    nextStage: "ด่านถัดไป ▶",
    retryStage: "[ฝึกซ้ำ]",
    goGame: "t02:ทดสอบ ▶",
    soundOn: "sfx:on",
    soundOff: "sfx:off",
    restartLine: "[reset]",
    homeLbl: "ปุ่มพักนิ้ว:"
  } : {
    lineOf: "ln",
    stageDone: "[DONE] Stage complete",
    nextStage: "Next stage ▶",
    retryStage: "[retry]",
    goGame: "t02:typing_game ▶",
    soundOn: "sfx:on",
    soundOff: "sfx:off",
    restartLine: "[reset]",
    homeLbl: "home:"
  };

  // ---------- 1. Interactive 5-Stage Guided Drill ----------
  const lab = $("#tt-lab");
  if (lab) {
    const stagesHost = $("#tt-stages", lab);
    const arena = $("#tt-arena", lab);
    const charsEl = $("#tt-chars", lab);
    const inp = $("#tt-input", lab);
    const kbHost = $("#tt-kb", lab);
    const handsHost = $("#tt-hands", lab);
    const strokeTxt = $("#tt-stroke", lab);
    const accEl = $("#tt-acc", lab);
    const progEl = $("#tt-line-prog", lab);
    const doneCard = $("#tt-done", lab);
    const soundBtn = $("#tt-sound", lab);
    const resetBtn = $("#tt-reset", lab);
    const sweepEl = $("#tt-sweep", lab);

    C.renderKeyboard(kbHost);
    C.renderHands(handsHost);

    let stageIdx = 0;
    let lineIdx = 0;
    let typed = "";
    let startedAt = 0;
    let totalKeystrokes = 0;
    let totalCorrect = 0;
    let stageWeightedChars = 0;
    let stageElapsedMs = 0;

    function syncSoundBtn() {
      const on = C.Prefs.get().sound;
      soundBtn.textContent = on ? T.soundOn : T.soundOff;
      soundBtn.classList.toggle("on", on);
    }
    soundBtn.addEventListener("click", () => {
      C.Prefs.set({ sound: !C.Prefs.get().sound });
      syncSoundBtn();
      inp.focus({ preventScroll: true });
    });
    syncSoundBtn();

    resetBtn.addEventListener("click", () => {
      loadLine(stageIdx, lineIdx);
      inp.focus({ preventScroll: true });
    });

    function renderStageTabs() {
      const drills = C.Telemetry.getDrills();
      stagesHost.innerHTML = STAGES.map((st, idx) => {
        const [title, sub] = TH ? st.th : st.en;
        const rec = drills[st.id];
        const badge = rec && rec.done ? `<span class="chk">[OK ${rec.bestAcc}%]</span>` : `<span>[${idx + 1}/5]</span>`;
        return `<button type="button" class="ty-stage-btn${idx === stageIdx ? " on" : ""}${rec && rec.done ? " done" : ""}" data-sidx="${idx}">
          <span class="sn"><span>S${idx + 1}</span>${badge}</span>
          <span class="stitle">${esc(title)}</span>
          <span class="ssub">${esc(sub)}</span>
        </button>`;
      }).join("");
      $$("[data-sidx]", stagesHost).forEach(btn => {
        btn.addEventListener("click", () => {
          stageIdx = +btn.dataset.sidx;
          if (window.trackEvent) window.trackEvent("typing_drill_stage_select", { stage_id: STAGES[stageIdx].id, stage_num: stageIdx + 1 });
          stageWeightedChars = 0;
          stageElapsedMs = 0;
          totalKeystrokes = 0;
          totalCorrect = 0;
          loadLine(stageIdx, 0);
          inp.focus({ preventScroll: true });
        });
      });
    }

    function currentTargetText() {
      return STAGES[stageIdx].lines[lineIdx];
    }

    function updateStats() {
      const acc = totalKeystrokes > 0 ? Math.round((totalCorrect / totalKeystrokes) * 100) : 100;
      accEl.innerHTML = `acc:${acc}%`;
      progEl.textContent = `${T.lineOf}:${lineIdx + 1}/${STAGES[stageIdx].lines.length}`;
      return { acc };
    }

    function resetSentinel() {
      inp.value = " ";
      try { inp.setSelectionRange(1, 1); } catch (e) {}
    }
    function normCh(ch) {
      if (ch === "\u2018" || ch === "\u2019" || ch === "\u02BC") return "'";
      if (ch === "\u201C" || ch === "\u201D") return "\"";
      if (ch === "\u00A0") return " ";
      return ch;
    }

    function loadLine(sIdx, lIdx) {
      stageIdx = sIdx;
      lineIdx = lIdx;
      typed = "";
      startedAt = 0;
      resetSentinel();
      doneCard.hidden = true;
      renderStageTabs();
      const target = currentTargetText();
      charsEl.innerHTML = Array.from(target).map(ch =>
        `<span class="ty-ch${ch === " " ? " space" : ""}">${esc(ch)}</span>`
      ).join("") + `<span class="ty-caret idle" id="tt-caret"></span>`;
      syncVisuals();
      updateStats();
    }

    function syncVisuals() {
      const target = currentTargetText();
      const spans = $$(".ty-ch", charsEl);
      spans.forEach((sp, i) => {
        sp.classList.remove("ok", "err");
        if (i < typed.length) sp.classList.add(typed[i] === target[i] ? "ok" : "err");
      });
      const liveCaret = $("#tt-caret", charsEl);
      if (liveCaret && spans.length) {
        const idx = Math.min(typed.length, spans.length - 1);
        const ref = spans[idx];
        const x = typed.length >= spans.length ? ref.offsetLeft + ref.offsetWidth : ref.offsetLeft;
        const y = ref.offsetTop + 2;
        liveCaret.style.transform = `translate(${x}px, ${y}px)`;
        liveCaret.classList.toggle("idle", !startedAt);
      }
      const nextCh = target[typed.length] || "";
      const info = C.highlightChar(lab, nextCh);
      if (info) {
        strokeTxt.innerHTML = `<span class="ty-fdot" style="background:${info.finger.color}"></span> <span>${esc(C.describeStroke(nextCh))}</span>`;
      } else {
        strokeTxt.textContent = "";
      }
    }

    function finishLine() {
      const target = currentTargetText();
      let okCnt = 0;
      for (let i = 0; i < typed.length; i++) if (typed[i] === target[i]) okCnt++;
      stageWeightedChars += okCnt;
      if (startedAt) stageElapsedMs += (performance.now() - startedAt);
      startedAt = 0;
      C.AudioFX.lineComplete();

      if (sweepEl) {
        sweepEl.classList.remove("run");
        void sweepEl.offsetWidth;
        sweepEl.classList.add("run");
      }

      if (lineIdx + 1 < STAGES[stageIdx].lines.length) {
        if (window.trackEvent) window.trackEvent("typing_drill_line_complete", { stage_id: STAGES[stageIdx].id, line_num: lineIdx + 1 });
        loadLine(stageIdx, lineIdx + 1);
      } else {
        const mins = Math.max(stageElapsedMs / 60000, 1 / 120);
        const finalWpm = Math.round((stageWeightedChars / 5) / mins);
        const finalAcc = totalKeystrokes > 0 ? Math.round((totalCorrect / totalKeystrokes) * 100) : 100;
        C.Telemetry.saveDrill(STAGES[stageIdx].id, finalWpm, finalAcc);
        if (window.trackEvent) window.trackEvent("typing_drill_stage_complete", { stage_id: STAGES[stageIdx].id, wpm: finalWpm, acc: finalAcc });
        renderStageTabs();
        C.highlightChar(lab, "");
        const hasNext = stageIdx + 1 < STAGES.length;
        doneCard.hidden = false;
        doneCard.innerHTML = `
          <h3>${esc(T.stageDone)} (acc:${finalAcc}%)</h3>
          <div class="row" style="margin-top:8px">
            <button type="button" class="ty-chip" data-act="retry">${esc(T.retryStage)}</button>
            ${hasNext ? `<button type="button" class="ty-chip on" data-act="next">${esc(T.nextStage)}</button>` : ""}
            <a class="ty-chip purple on" href="t02-typing-trainer.html">${esc(T.goGame)}</a>
          </div>`;
        $$("[data-act]", doneCard).forEach(b => {
          b.addEventListener("click", () => {
            stageWeightedChars = 0;
            stageElapsedMs = 0;
            totalKeystrokes = 0;
            totalCorrect = 0;
            if (b.dataset.act === "next" && hasNext) loadLine(stageIdx + 1, 0);
            else loadLine(stageIdx, 0);
            inp.focus({ preventScroll: true });
          });
        });
      }
    }

    $(".ty-stage", arena).addEventListener("click", () => inp.focus({ preventScroll: true }));
    inp.addEventListener("focus", () => { arena.classList.add("focused"); resetSentinel(); });
    inp.addEventListener("blur", () => arena.classList.remove("focused"));

    let lastKdAt = 0;
    function drillBackspace() {
      if (typed.length > 0) {
        typed = typed.slice(0, -1);
        syncVisuals();
        updateStats();
      }
    }
    function drillChar(rawCh) {
      const ch = normCh(rawCh);
      const target = currentTargetText();
      if (!startedAt) startedAt = performance.now();
      const exp = target[typed.length];
      if (exp === undefined) return;
      const ok = ch === exp;
      totalKeystrokes++;
      if (ok) {
        totalCorrect++;
        C.AudioFX.click(totalCorrect % 25);
      } else {
        C.AudioFX.error();
        C.flashWrongKey(lab, ch);
        arena.classList.remove("is-err");
        void arena.offsetWidth;
        arena.classList.add("is-err");
      }
      C.Telemetry.recordKey(exp, ok);
      typed += ch;
      syncVisuals();
      updateStats();
      if (typed.length >= target.length) finishLine();
    }

    inp.addEventListener("keydown", e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Tab") return;
      if (e.isComposing || e.key === "Unidentified" || e.keyCode === 229) return;
      if (!doneCard.hidden) {
        if (e.key === "Enter") {
          e.preventDefault();
          const nxt = $('[data-act="next"]', doneCard) || $('[data-act="retry"]', doneCard);
          if (nxt) nxt.click();
        }
        return;
      }
      if (e.key === "Backspace") {
        e.preventDefault();
        lastKdAt = performance.now();
        drillBackspace();
        resetSentinel();
        return;
      }
      if (e.key.length === 1) {
        e.preventDefault();
        lastKdAt = performance.now();
        drillChar(e.key);
        resetSentinel();
      }
    });

    inp.addEventListener("input", e => {
      if (e.isComposing || !doneCard.hidden) { resetSentinel(); return; }
      const now = performance.now();
      const val = inp.value;
      resetSentinel();
      if (now - lastKdAt < 15 && val === " ") return;
      if (val === "" || (e.inputType && e.inputType.startsWith("deleteContent"))) {
        drillBackspace();
        return;
      }
      const added = val.startsWith(" ") ? val.slice(1) : val;
      for (const ch of added) {
        if (ch === "\n" || ch === "\r") continue;
        drillChar(ch);
        if (!doneCard.hidden) break;
      }
    });

    addEventListener("resize", () => syncVisuals());
    loadLine(0, 0);
    if (window.innerWidth > 768) {
      setTimeout(() => { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 60);
    }
  }

  // ---------- 2. Static Finger-by-Finger Reference Map (no toggling needed; shows optional Ring reaches for small hands) ----------
  const fmapHost = $("#tt-fmap");
  if (fmapHost) {
    const byFinger = {};
    const optByFinger = {};
    Object.keys(C.FINGERS).forEach(fid => { byFinger[fid] = []; optByFinger[fid] = []; });
    C.KB_ROWS.forEach(row => {
      row.forEach(k => {
        if (k.id === "MetaLeft" || k.id === "MetaRight" || k.id === "AltLeft" || k.id === "AltRight" || k.id === "ControlLeft" || k.id === "ControlRight" || k.id === "Fn" || k.id === "CapsLock") return;
        if (byFinger[k.f]) byFinger[k.f].push(k);
        if (k.altF && optByFinger[k.altF]) optByFinger[k.altF].push(k);
      });
    });

    function renderMiniCap(k, color, isOpt = false) {
      const isLetter = /^[a-z]$/.test(k.p);
      const top = isOpt
        ? `<span class="opt-tag">opt</span>`
        : ((!isLetter && k.s) ? `<span class="ms">${esc(k.s)}</span>` : "");
      const main = k.id === "Space" ? "SPACE" : (isLetter ? k.p.toUpperCase() : (!isLetter && k.s && isOpt ? `${k.p}${k.s}` : k.p));
      const cls = ["ty-mini-cap", k.home ? "home" : "", k.mod ? "mod" : "", isOpt ? "opt" : ""].filter(Boolean).join(" ");
      return `<span class="${cls}" style="--fc:${color}" title="${isOpt ? (TH ? "ทางเลือกสำหรับคนมือเล็ก" : "Optional reach for smaller hands") : ""}">${top}<span class="mp">${esc(main)}</span></span>`;
    }

    function renderFingerCard(fid) {
      const f = C.FINGERS[fid];
      const keys = byFinger[fid] || [];
      const optKeys = optByFinger[fid] || [];
      const capsHtml = keys.map(k => renderMiniCap(k, f.color, false)).join("") +
        optKeys.map(k => renderMiniCap(k, f.color, true)).join("");

      return `<div class="ty-fmap-card" style="--fc:${f.color}">
        <div class="ty-fmap-who">
          <div class="fn"><span class="ty-fdot" style="background:${f.color}"></span>${esc(C.fingerLabel(f))}</div>
          <div class="fa">${esc(T.homeLbl)} <b>${esc(f.anchor)}</b></div>
        </div>
        <div class="ty-fmap-keys">${capsHtml}</div>
      </div>`;
    }

    const leftCol = ["lp", "lr", "lm", "li", "th"].map(renderFingerCard).join("");
    const rightCol = ["ri", "rm", "rr", "rp"].map(renderFingerCard).join("");
    fmapHost.innerHTML = `
      <div class="ty-fmap-grid">
        <div class="ty-fmap-col">${leftCol}</div>
        <div class="ty-fmap-col">${rightCol}</div>
      </div>`;
  }
})();
