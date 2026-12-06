const KIND = DATA.kind, T = DATA.t;
const U = document.documentElement.lang === "th"
  ? { next: "ไปข้อที่ยังไม่ตอบ ↓", leave: "คำตอบยังไม่ถูกส่ง ถ้าออกจากหน้านี้คำตอบจะหายไป", jump: "ข้อ" }
  : { next: "next unanswered ↓", leave: "Your answers aren't submitted yet and will be lost if you leave.", jump: "question" };
const secName = s => (DATA.cats && DATA.cats[s]) || s;
let submitted = false;
const ids = () => DATA.questions.map(q => q.id).concat((DATA.habits || []).map(h => h.id));
const label = id => { const q = DATA.questions.findIndex(x => x.id === id); return q >= 0 ? "Q" + (q + 1) : "H" + ((DATA.habits || []).findIndex(x => x.id === id) + 1); };
function render() {
  const out = [];
  let lastSec = null;
  DATA.questions.forEach((q, i) => {
    if (q.sec !== lastSec) { lastSec = q.sec; const s = DATA.secs[q.sec]; out.push(`<h3 id="sec-${q.sec}">${s ? `<a href="${s[0]}.html">${q.sec} · ${esc(s[1])}</a>` : esc(secName(q.sec))}</h3>`); }
    out.push(`<div class="qcard" id="c-${q.id}"><p class="qh"><span class="sec">Q${i + 1}</span>${q.q}</p>` + q.opts.map((o, j) => `<label class="opt"><input type="radio" name="${q.id}" value="${j}"> <span>${o}</span></label>`).join("") + `<div class="why">${q.why}</div></div>`);
  });
  $("#sv-qs").innerHTML = out.join("");
  if (DATA.habits) {
    $("#sv-habits").innerHTML = DATA.habits.map((h, i) => `<div class="qcard" id="c-${h.id}"><p class="qh"><span class="sec">H${i + 1}</span>${esc(h.t)}</p><div class="likert">${T.likert.map((l, j) => `<label><input type="radio" name="${h.id}" value="${3 - j}">${l}</label>`).join("")}</div><div class="why">${esc(DATA.tips[i])}</div></div>`).join("");
  }
  $$("#sv-form input[type=radio]").forEach(r => r.addEventListener("change", progress));
  $("#sv-next").textContent = U.next;
  progress();
}
function answers() { const a = {}; ids().forEach(id => { const r = $(`input[name="${id}"]:checked`); if (r) a[id] = +r.value; }); return a; }
const firedSurveyPct = new Set();
function progress() {
  const a = answers(), all = ids(), n = Object.keys(a).length;
  const cur = submitted ? null : all.find(id => !(id in a));
  $("#sv-prog").textContent = `${n}/${all.length} ${T.answered}`;
  $("#sv-submit").disabled = submitted || n < all.length;
  $("#sv-next").hidden = !cur;
  if (!submitted && all.length > 0 && window.trackEvent) {
    const pct = Math.round((n / all.length) * 100);
    [25, 50, 75, 100].forEach(m => {
      if (pct >= m && !firedSurveyPct.has(m)) {
        firedSurveyPct.add(m);
        window.trackEvent("survey_progress", { survey_kind: KIND, percent_answered: m, answered_count: n, total_questions: all.length });
      }
    });
  }
  if (!submitted) {
    all.forEach(id => { const c = $("#c-" + id); c.classList.toggle("done", id in a); c.classList.toggle("cur", id === cur); });
    $("#sv-map").innerHTML = all.map(id => `<a href="#c-${id}" class="${id in a ? "done" : id === cur ? "cur" : ""}" title="${U.jump} ${label(id)}">${label(id)}</a>`).join("");
  }
}
function jump(id) {
  const c = $("#c-" + id); if (!c) return;
  c.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
  const i = $("input:not(:disabled)", c); if (i) i.focus({ preventScroll: true });
}
$("#sv-next").addEventListener("click", () => { const a = answers(); jump(ids().find(id => !(id in a))); });
$("#sv-map").addEventListener("click", e => { const l = e.target.closest("a"); if (!l) return; e.preventDefault(); jump(l.getAttribute("href").slice(3)); });
function grade(a) {
  const by = {}; let c = 0;
  DATA.questions.forEach(q => { by[q.sec] = by[q.sec] || [0, 0]; by[q.sec][1]++; if (a[q.id] === q.a) { by[q.sec][0]++; c++; } });
  let habit = null;
  if (DATA.habits) { let s = 0; DATA.habits.forEach(h => { const v = a[h.id] ?? 0; s += h.rev ? 3 - v : v; }); habit = Math.round(s / (DATA.habits.length * 3) * 100); }
  return { correct: c, total: DATA.questions.length, by, habit };
}
function showGrades(a) {
  const marks = {};
  DATA.questions.forEach(q => {
    const card = $("#c-" + q.id); card.classList.remove("cur", "done"); card.classList.add("graded");
    $$("label.opt", card).forEach((l, j) => { if (j === q.a) l.classList.add("right"); else if (a[q.id] === j) l.classList.add("wrong"); });
    marks[q.id] = a[q.id] === q.a ? "right" : "wrong";
  });
  (DATA.habits || []).forEach(h => {
    const v = a[h.id] ?? 0, good = h.rev ? 3 - v : v, card = $("#c-" + h.id);
    card.classList.remove("cur", "done");
    if (good < 2) card.classList.add("graded");
    marks[h.id] = good < 2 ? "wrong" : "right";
  });
  $$("#sv-form input").forEach(i => i.disabled = true);
  $("#sv-map").innerHTML = ids().map(id => `<a href="#c-${id}" class="${marks[id]}" title="${U.jump} ${label(id)}">${label(id)}</a>`).join("");
}
function summaryHTML(g) {
  const pct = Math.round(g.correct / g.total * 100);
  let h = `<div class="tldr" style="margin-top:0"><b style="font-size:20px">${KIND === "dev" ? T.score : T.knowledge}: ${g.correct}/${g.total} (${pct}%)</b>`;
  if (g.habit !== null) h += `<br><b style="font-size:20px">${T.habits}: ${g.habit}%</b>`;
  const lvl = g.habit === null ? pct : Math.round((pct + g.habit) / 2);
  h += `<br>${lvl >= 85 ? `<span class="g">${T.lvl3}</span>` : lvl >= 65 ? `<span class="y">${T.lvl2}</span>` : `<span class="r">${T.lvl1}</span>`}</div>`;
  h += Object.entries(g.by).map(([s, [c, t]]) => { const nm = DATA.secs[s] ? DATA.secs[s][1] : secName(s); return `<div class="bar"><span>${DATA.secs[s] ? `<a href="${DATA.secs[s][0]}.html">${s} ${esc(nm)}</a>` : esc(nm)}</span><div class="track"><span style="width:${c / t * 100}%;background:${c === t ? "var(--green)" : c / t >= .5 ? "var(--yellow)" : "var(--red)"}"></span></div><span>${c}/${t}</span></div>`; }).join("");
  return h;
}
function resultText(g) {
  return `${DATA.title}\n${KIND === "dev" ? T.score : T.knowledge}: ${g.correct}/${g.total}` + (g.habit !== null ? `\n${T.habits}: ${g.habit}%` : "") + "\n" + Object.entries(g.by).map(([s, [c, t]]) => `${DATA.secs[s] ? s + " " + DATA.secs[s][1] : secName(s)}: ${c}/${t}`).join("\n") + `\n${new Date().toISOString().slice(0, 10)}`;
}
$("#sv-submit").addEventListener("click", () => {
  const a = answers(); if (Object.keys(a).length < ids().length) return;
  submitted = true; progress();
  const g = grade(a); showGrades(a);
  if (window.trackEvent) {
    window.trackEvent("survey_submit", {
      survey_kind: KIND,
      correct: g.correct,
      total: g.total,
      score_pct: Math.round((g.correct / g.total) * 100),
      habit_pct: g.habit !== null ? g.habit : -1
    });
  }
  $("#sv-result").innerHTML = summaryHTML(g) + `<div class="row" style="margin-top:10px"><button class="btn" id="sv-copy" type="button">${T.copy}</button><button class="btn" id="sv-retake" type="button">${T.retake}</button></div>`;
  $("#sv-result").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  $("#sv-copy").onclick = async () => {
    if (window.trackEvent) window.trackEvent("survey_copy_result", { survey_kind: KIND });
    try { await navigator.clipboard.writeText(resultText(g)); $("#sv-copy").textContent = T.copied; } catch (e) { $("#sv-copy").textContent = T.copyFail; }
  };
  $("#sv-retake").onclick = () => {
    if (window.trackEvent) window.trackEvent("survey_retake", { survey_kind: KIND });
    firedSurveyPct.clear();
    submitted = false; $("#sv-result").innerHTML = ""; render(); window.scrollTo(0, 0);
  };
});
// links inside the questionnaire open in a new tab, so answers are never lost
document.querySelector("main").addEventListener("click", e => {
  const a = e.target.closest("a[href]");
  if (!a || a.closest(".pager") || a.closest("#sv-map") || a.getAttribute("href").startsWith("#")) return;
  a.target = "_blank"; a.rel = "noopener";
});
window.addEventListener("beforeunload", e => {
  if (!submitted && Object.keys(answers()).length) { e.preventDefault(); e.returnValue = U.leave; }
});
render();
