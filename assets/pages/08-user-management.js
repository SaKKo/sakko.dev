
// brute force
$("#bf-go").onclick = () => {
  const rl = $("#bf-rl").checked, acct = $("#bf-acct").checked, cap = $("#bf-cap").checked, mfa = $("#bf-mfa").checked;
  const ips = Math.max(1, +$("#bf-ips").value || 1), need = 8114, raw = 2000; // tries/min unthrottled per IP
  let perMin = raw * ips, notes = [];
  if (rl) { perMin = Math.min(perMin, (10 / 3) * ips); notes.push(`per-IP limit caps each IP at 3.3/min → ${(perMin).toFixed(1)}/min total`); }
  if (acct) { perMin = Math.min(perMin, 20 / 60); notes.push("per-account limit caps all IPs combined at 20/hour"); }
  if (cap) { notes.push("after 5 failures every guess needs a CAPTCHA solve (~$0.002 and ~10 s each via solving farms)"); perMin = Math.min(perMin, 6 * ips); }
  const mins = need / perMin;
  const human = m => m < 1 ? `${Math.max(1, Math.round(m * 60))} seconds` : m < 120 ? `${Math.round(m)} minutes` : m < 2880 ? `${(m / 60).toFixed(1)} hours` : m < 525600 ? `${Math.round(m / 1440)} days` : `${(m / 525600).toFixed(1)} years`;
  let res = `guess rate: ${perMin < 1 ? perMin.toFixed(2) : Math.round(perMin).toLocaleString()} passwords/min\n` + notes.map(n => "  · " + n).join("\n") + `\ntime to reach guess #8,114: <b>${human(mins)}</b>`;
  if (mfa) res += `\n\n<span class="g">password found eventually… but login still asks for a 6-digit code from the owner's phone. Attack fails.</span>`;
  else res += mins < 60 * 24 ? `\n\n<span class="r">account compromised.</span>` : `\n\n<span class="g">impractical: attackers move on to easier targets.</span>`;
  if (rl && !acct && ips > 100) res += `\n<span class="y">notice: per-IP limits barely matter against a large botnet. Add per-account limits.</span>`;
  $("#bf-out").innerHTML = res;
};
$("#bf-go").click();

// account hijack
function ahLog(s) { $("#ah-log").innerHTML += s + "\n"; $("#ah-log").scrollTop = 1e9; }
$$("[data-ah]").forEach(b => b.onclick = () => {
  const pw = $("#ah-pw").checked, nt = $("#ah-notify").checked, a = b.dataset.ah;
  const label = { pw: "PATCH /settings/password", email: "PATCH /settings/email", fwd: "POST /settings/forwarding" }[a];
  if (pw) return ahLog(`${label} → <span class="g">403: "Enter your current password." Attacker doesn't know it.</span>`);
  if (a === "pw") return ahLog(`${label} → <span class="r">200: owner is locked out</span>`);
  if (a === "email") return ahLog(nt ? `${label} → <span class="y">pending: confirmation sent to mallory@, and alice@ got "Your email is changing. Not you? Undo."</span>` : `${label} → <span class="r">200: then "forgot password" sends the reset link to mallory@evil.test</span>`);
  ahLog(nt ? `${label} → <span class="y">created, but alice@ is notified of the new rule</span>` : `${label} → <span class="r">200: every future email silently copied to the attacker</span>`);
});
$("#ah-reset").onclick = () => $("#ah-log").innerHTML = "";

// honeypot
let loadT = Date.now();
$("#hp-human").onclick = () => { const dt = ((Date.now() - loadT) / 1000).toFixed(1); $("#hp-out").innerHTML = `POST name=${esc($("#hp-name").value)}&comment=${esc($("#hp-msg").value)}&website=&ts=${dt}s\n<span class="g">website empty ✓  time on page ${dt}s ✓  → comment accepted</span>`; };
$("#hp-bot").onclick = () => { $("#hp-out").innerHTML = `POST name=Buy+Cheap&comment=CLICK+HERE&website=http%3A%2F%2Fspam.test&ts=0.2s\n<span class="r">honeypot "website" filled ✗  submitted 0.2s after load ✗</span>\n→ respond 200 OK anyway (so the bot doesn't adapt) and silently discard`; };

// logging
const reqParams = { email: "ana@example.test", password: "hunter2-but-longer", password_confirmation: "hunter2-but-longer", card_number: "4111 1111 1111 1111", api_token: "sk_live_51Hx9…", otp_code: "492817", plan: "pro" };
function lg() {
  const f = $("#lg-filter").value.split(",").map(s => s.trim().toLowerCase()).filter(Boolean);
  const lines = Object.entries(reqParams).map(([k, v]) => { const hit = f.some(x => k.toLowerCase().includes(x)); return `    "${k}": ${hit ? '<span class="g">"[FILTERED]"</span>' : (["email", "plan"].includes(k) ? `"${esc(v)}"` : `<span class="r">"${esc(v)}"</span>`)}`; });
  const leaks = Object.keys(reqParams).filter(k => !["email", "plan"].includes(k) && !f.some(x => k.toLowerCase().includes(x)));
  $("#lg-out").innerHTML = `I, [2026-11-14T22:58:03] Started POST "/signup" for 203.0.113.9\n  Parameters: {\n${lines.join(",\n")}\n  }\n\n` + (leaks.length ? `<span class="r">leaking: ${leaks.join(", ")}</span>  (try adding "card, otp")` : '<span class="g">no secrets in this log line</span>');
}
$("#lg-filter").addEventListener("input", lg); lg();

// regex
function rx() {
  const v = $("#rx-in").value;
  const tests = [
    ["/^https?:\\/\\/[^\\n]+$/m", "Ruby's ^…$ (always line-based)", /^https?:\/\/[^\n]+$/m],
    ["/^https?:\\/\\/[^\\n]+$/", "JS without m flag", /^https?:\/\/[^\n]+$/],
    ["/^[a-z]+$/  (PHP-style $)", "PHP preg_match", { test: s => /^[a-z]+\n?$/.test(s) }],
    ["/^[a-z]+$/  via fullmatch / \\A…\\z", "strict whole-string", /^[a-z]+$/]];
  $("#rx-out").innerHTML = tests.map(([p, d, re]) => { const m = re.test(v); return `<tr><td><code>${esc(p)}</code></td><td>${d}</td><td>${m ? '<span class="y">MATCH</span>' : '<span class="d">no match</span>'}</td></tr>`; }).join("") +
    `<tr><td colspan="3" class="w">${v.includes("\n") ? 'Input contains a newline. Line-based anchors let the "good" line vouch for the "bad" one.' : "Single line: all anchor styles agree. Add a newline to see them diverge."}</td></tr>`;
}
$("#rx-in").addEventListener("input", rx); $$("[data-rx]").forEach(b => b.onclick = () => { $("#rx-in").value = b.dataset.rx; rx(); }); rx();

// IDOR
const projects = { 1040: ["sam", 3, "Q3 layoffs plan"], 1041: ["dana", 7, "Garden redesign"], 1042: ["dana", 7, "Wedding budget"], 1043: ["lee", 12, "Acquisition target list (CONFIDENTIAL)"], 1044: ["ana", 9, "Medical bills 2026"], 1045: ["dana", 7, "Novel draft"] };
function idr() {
  const id = +$("#id-in").value, p = projects[id];
  $("#id-a").innerHTML = p ? `${p[1] === 7 ? '<span class="g">' : '<span class="r">'}#${id} "${esc(p[2])}"\nowner: ${p[0]} (user ${p[1]})${p[1] !== 7 ? "\n→ data leak!" : ""}</span>` : "404 Not Found";
  $("#id-b").innerHTML = p && p[1] === 7 ? `<span class="g">#${id} "${esc(p[2])}"\nowner: dana</span>` : `<span class="g">404 Not Found</span>${p ? '\n<span class="d">(exists, but not yours: indistinguishable from missing)</span>' : ""}`;
}
$("#id-in").addEventListener("input", idr); $("#id-prev").onclick = () => { $("#id-in").value = +$("#id-in").value - 1; idr(); }; $("#id-next").onclick = () => { $("#id-in").value = +$("#id-in").value + 1; idr(); }; idr();

