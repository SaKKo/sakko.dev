
function li() {
  const v = $("#li-in").value.replace(/\\n/g, "\n");
  const lines = ("2026-11-14T22:58:03Z INFO login.failure user=" + v).split("\n");
  $("#li-a").innerHTML = lines.map((l, i) => i === 0 ? esc(l) : '<span class="r">' + esc(l) + "   ← forged entry</span>").join("\n");
  $("#li-b").innerHTML = '<span class="g">' + esc(JSON.stringify({ at: "2026-11-14T22:58:03Z", event: "login.failure", user: v })) + "</span>\n<span class=\"d\">the newline stays inside one escaped field</span>";
}
$("#li-in").addEventListener("input", li); li();
const series = Array.from({ length: 60 }, (_, i) => Math.round(6 + Math.random() * 8 + (i > 38 && i < 47 ? 70 + Math.random() * 40 : 0) + (i === 20 ? 30 : 0)));
function al() {
  const th = +$("#al-th").value; $("#al-thv").textContent = th;
  const cv = $("#al-cv"), c = cv.getContext("2d"), W = cv.width, H = cv.height, max = 130;
  c.clearRect(0, 0, W, H); const bw = W / series.length;
  series.forEach((v, i) => { c.fillStyle = v > th ? "#c42b1c" : "#16794a"; const h = v / max * (H - 10); c.fillRect(i * bw + 2, H - h, bw - 4, h); });
  c.strokeStyle = "#8f5d00"; c.setLineDash([6, 4]); c.beginPath(); const y = H - th / max * (H - 10); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); c.setLineDash([]);
  const fired = series.map((v, i) => [v, i]).filter(([v]) => v > th), attack = fired.filter(([, i]) => i > 38 && i < 47).length, noise = fired.length - attack;
  $("#al-out").innerHTML = `alerts fired: ${fired.length} · attack minutes caught: ${attack}/8 · false alarms: ${noise}\n` + (attack === 0 ? '<span class="r">threshold too high: the credential-stuffing burst went unnoticed</span>' : noise > 5 ? '<span class="y">too noisy: on-call will start ignoring this alert</span>' : '<span class="g">good balance: the attack pages someone, normal traffic doesn\'t</span>');
}
$("#al-th").addEventListener("input", al); al();
const ir = ["Detect & analyze: confirm what's happening from logs", "Contain: block, disable accounts, revoke sessions", "Escalate: notify lead and legal", "Eradicate: deploy the fix, rotate exposed secrets", "Recover: restore service, identify affected users", "Learn: post-mortem, tests, alerts"];
let pick = [];
function irRender() {
  const shuffled = ir.map((t, i) => [t, i]).sort((a, b) => (a[0].length * 7 % 11) - (b[0].length * 7 % 11));
  $("#ir-opts").innerHTML = shuffled.map(([t, i]) => `<button class="btn${pick.includes(i) ? " on" : ""}" data-ir="${i}" type="button" ${pick.includes(i) ? "disabled" : ""}>${esc(t.split(":")[0])}</button>`).join("");
  $$("[data-ir]").forEach(b => b.onclick = () => { pick.push(+b.dataset.ir); irRender(); });
  $("#ir-out").innerHTML = pick.length ? pick.map((i, k) => `${k + 1}. ${i === k ? '<span class="g">' : '<span class="y">'}${esc(ir[i])}</span>`).join("\n") + (pick.length === ir.length ? (pick.every((i, k) => i === k) ? '\n\n<span class="g">textbook order</span>' : '\n\n<span class="y">close: containment before eradication, and escalate early. Steps can overlap in practice.</span>') : "") : "Click a step to start.";
}
$("#ir-reset").onclick = () => { pick = []; irRender(); }; irRender();

