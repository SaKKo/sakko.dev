
const hex = b => Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, "0")).join("");
async function sha(s) { return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))); }
async function pbkdf(s, salt) { const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(s), "PBKDF2", false, ["deriveBits"]); return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 200000 }, k, 256)); }
async function runHash() {
  const a = $("#pw1").value, b = $("#pw2").value;
  const t0 = performance.now(); const sa = crypto.getRandomValues(new Uint8Array(16)), sb = crypto.getRandomValues(new Uint8Array(16));
  const [ha, hb] = [await sha(a), await sha(b)];
  const t1 = performance.now(); const [pa, pb] = [await pbkdf(a, sa), await pbkdf(b, sb)]; const t2 = performance.now();
  const same = ha === hb;
  const per = ((t2 - t1) / 2).toFixed(0);
  const rows = [
    ["plain text", esc(a), esc(b), '<span class="pill bad">game over</span> passwords readable'],
    ["SHA-256, no salt", ha.slice(0, 20) + "…", hb.slice(0, 20) + "…", same ? '<span class="pill bad">weak</span> identical hashes reveal shared passwords; lookup tables crack them instantly' : '<span class="pill meh">weak</span> fast to brute-force'],
    ["PBKDF2 ×200k + salt", `<span class="d">${hex(sa).slice(0, 8)}$</span>${pa.slice(0, 16)}…`, `<span class="d">${hex(sb).slice(0, 8)}$</span>${pb.slice(0, 16)}…`, `<span class="pill safe">good</span> different hashes; ~${per} ms per guess here`]];
  $("#hashtbl tbody").innerHTML = rows.map(r => `<tr><td>${r[0]}</td><td><code>${r[1]}</code></td><td><code>${r[2]}</code></td><td>${r[3]}</td></tr>`).join("");
  const gpuFast = 1e10, slowRate = 1000 / Math.max(+per, 1);
  $("#hashtime").textContent = `10M-word dictionary: SHA-256 ≈ ${(1e7 / gpuFast * 1000).toFixed(1)} ms on one GPU · slow hash ≈ ${Math.round(1e7 / slowRate / 3600)} hours per user on this device`;
}
$("#hashgo").addEventListener("click", runHash); runHash();

const common = ["password", "123456", "12345678", "qwerty", "letmein", "sunshine123", "iloveyou", "admin", "welcome", "password1", "abc123", "dragon", "monkey", "football"];
function policy() {
  const p = $("#pol").value, bytes = new TextEncoder().encode(p).length;
  const checks = [
    [p.length >= 12, `length ${p.length} chars ${p.length >= 12 ? "(≥ 12 recommended)" : p.length >= 8 ? "(meets the 8-char minimum; 12+ is better)" : "(below 8: reject)"}`],
    [!common.includes(p.toLowerCase()), common.includes(p.toLowerCase()) ? "appears in breached-password lists: reject" : "not in the sample breached list"],
    [bytes <= 72, `${bytes} UTF-8 bytes ${bytes > 72 ? "→ bcrypt would ignore everything after byte 72" : "(within bcrypt's 72-byte limit)"}`],
    [!/^(.)\1+$/.test(p) || !p, /^(.)\1+$/.test(p) ? "one repeated character" : "not a single repeated character"]];
  const score = checks.filter(c => c[0]).length;
  $("#polout").innerHTML = checks.map(c => `${c[0] ? '<span class="g">[ok]</span>' : '<span class="r">[!!]</span>'} ${c[1]}`).join("\n") + `\n\n<span class="d">note: no "must contain a symbol" rule. Length and breach checks beat composition rules.</span>`;
}
$("#pol").addEventListener("input", policy); policy();

const accounts = ["ceo@acme.test", "admin@acme.test"]; const found = new Set();
$("#leaky").onclick = () => { const e = $("#enumsel").value; const exists = accounts.includes(e); $("#leakyout").innerHTML = exists ? '<span class="y">Wrong password.</span>' : '<span class="y">No account found for that email.</span>'; if (exists) found.add(e); $("#enumlist").innerHTML = "attacker's notes: " + (found.size ? [...found].map(x => `<span class="r">${x} EXISTS</span>`).join(", ") : "(nothing confirmed)"); };
$("#generic").onclick = () => { $("#genout").innerHTML = '<span class="g">Invalid email or password.</span>\n<span class="d">same text, same timing either way</span>'; };

let tok = null, timer = null, used = false;
function rtRender(msg) { $("#rtout").innerHTML = msg; }
$("#rtnew").onclick = () => {
  const raw = hex(crypto.getRandomValues(new Uint8Array(16))); tok = { raw, exp: Date.now() + 15000 }; used = false;
  clearInterval(timer);
  timer = setInterval(() => { const left = Math.max(0, Math.ceil((tok.exp - Date.now()) / 1000)); $("#rtcount") && ($("#rtcount").textContent = left ? `${left} "minutes" left` : "expired"); if (!left) clearInterval(timer); }, 250);
  sha(raw).then(h => rtRender(`email link: https://app.test/reset?token=<span class="k">${raw}</span>\nstored in DB: sha256 = ${h.slice(0, 24)}…  (never the raw token)\nstatus: <span id="rtcount">15 "minutes" left</span>`));
};
$("#rtuse").onclick = () => { if (!tok) return rtRender("Request a link first."); if (Date.now() > tok.exp) return rtRender('<span class="r">410 Gone</span> token expired. Request a new link.'); if (used) return rtRender('<span class="r">410 Gone</span> token already used.'); used = true; rtRender('<span class="g">200 OK</span> password updated. Token deleted, all other sessions signed out.'); };
$("#rtold").onclick = () => { if (!tok) return rtRender("Request a link first."); used = true; rtRender('password changed → token invalidated.\nreusing old link… <span class="r">410 Gone</span> token no longer valid.'); };

