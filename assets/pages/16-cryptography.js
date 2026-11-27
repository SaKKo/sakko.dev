
const enc = new TextEncoder(), hx = b => Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, "0")).join("");
let aesKey, hmacKey;
(async () => { aesKey = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt"]); hmacKey = await crypto.subtle.generateKey({ name: "HMAC", hash: "SHA-256" }, false, ["sign"]); cr4(); })();
async function cr4() {
  if (!aesKey) return; const v = $("#cr4-in").value;
  const b64 = btoa(unescape(encodeURIComponent(v)));
  $("#cr4-b64").innerHTML = `${esc(b64)}\n<span class="r">anyone decodes it: atob("${esc(b64.slice(0, 12))}…") → "${esc(v)}"</span>`;
  const sha = hx(await crypto.subtle.digest("SHA-256", enc.encode(v)));
  $("#cr4-sha").innerHTML = `${sha.slice(0, 32)}…\n<span class="y">one-way, but "123-45-6789" style values have few possibilities: an attacker hashes all billion SSNs and looks yours up</span>`;
  const iv = crypto.getRandomValues(new Uint8Array(12)), ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, aesKey, enc.encode(v));
  $("#cr4-aes").innerHTML = `${hx(ct).slice(0, 32)}…  iv=${hx(iv).slice(0, 8)}…\n<span class="g">unreadable without the key; changes every time (random IV)</span>`;
  const mac = hx(await crypto.subtle.sign("HMAC", hmacKey, enc.encode(v)));
  $("#cr4-hmac").innerHTML = `${esc(v)}--${mac.slice(0, 24)}…\n<span class="k">value stays readable; the tag proves it wasn't altered</span>`;
}
$("#cr4-in").addEventListener("input", cr4);
const SECRET = "8f2c91", HEX = "0123456789abcdef"; let known = "";
function tmRender(times) {
  $("#tm-known").innerHTML = `recovered so far: <b>${known.padEnd(6, "_")}</b>${known === SECRET ? '  <span class="r">token fully recovered!</span>' : ""}`;
  if (!times) { $("#tm-bars").innerHTML = ""; return; }
  const max = Math.max(...times.map(t => t[1]));
  $("#tm-bars").innerHTML = times.map(([c, t, best]) => `<div class="bar" style="grid-template-columns:120px 1fr 80px"><span>${known.slice(0, -1) || ""}<b>${c}</b>${"_".repeat(6 - known.length)}</span><div class="track"><span style="width:${(t / max * 100).toFixed(1)}%;background:${best ? "var(--red)" : "var(--fg)"}"></span></div><span>${t.toFixed(1)} µs</span></div>`).join("");
}
$("#tm-go").onclick = () => {
  if (known.length >= 6) return;
  const ct = $("input[name=tm-mode]:checked").value === "ct";
  const times = HEX.split("").map(c => {
    const guess = (known + c).padEnd(6, "0"); let match = 0; while (match < 6 && guess[match] === SECRET[match]) match++;
    const base = 20 + Math.random() * 1.2;
    return [c, ct ? 20 + 6 * 1.5 + Math.random() * 1.2 : base + match * 1.5, false];
  });
  if (ct) { $("#tm-known").innerHTML = `recovered so far: <b>${known.padEnd(6, "_")}</b>  <span class="g">every guess takes the same time: nothing to learn</span>`; $("#tm-bars").innerHTML = times.map(([c, t]) => `<div class="bar" style="grid-template-columns:120px 1fr 80px"><span>${known}<b>${c}</b></span><div class="track"><span style="width:${(t / 32 * 100).toFixed(1)}%"></span></div><span>${t.toFixed(1)} µs</span></div>`).join(""); return; }
  const best = times.reduce((a, b) => b[1] > a[1] ? b : a); best[2] = true; known += best[0];
  tmRender(times);
};
$("#tm-reset").onclick = () => { known = ""; tmRender(null); };
$$("input[name=tm-mode]").forEach(r => r.addEventListener("change", () => { known = ""; tmRender(null); }));
tmRender(null);

