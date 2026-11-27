
let key, ct = null, iv;
const b64 = u8 => btoa(String.fromCharCode(...u8));
async function newKey() { key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt", "decrypt"]); const raw = new Uint8Array(await crypto.subtle.exportKey("raw", key)); $("#cr-key").textContent = Array.from(raw).map(x => x.toString(16).padStart(2, "0")).join(""); ct = null; $("#cr-ct").textContent = "(not encrypted yet)"; $("#cr-dout").textContent = ""; }
$("#cr-enc").onclick = async () => { iv = crypto.getRandomValues(new Uint8Array(12)); ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode($("#cr-plain").value))); $("#cr-ct").innerHTML = `${b64(ct)}--${b64(iv)}\n<span class="g">✓ safe to commit: unreadable without master.key</span>`; };
$("#cr-dec").onclick = async () => { if (!ct) return $("#cr-dout").textContent = "encrypt first"; const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct); $("#cr-dout").innerHTML = '<span class="g">decrypted in memory:</span>\n' + esc(new TextDecoder().decode(pt)); };
$("#cr-bad").onclick = async () => { if (!ct) return $("#cr-dout").textContent = "encrypt first"; const k2 = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["decrypt"]); try { await crypto.subtle.decrypt({ name: "AES-GCM", iv }, k2, ct); } catch (e) { $("#cr-dout").innerHTML = '<span class="r">OperationError: authentication tag mismatch</span>\nGCM detects the wrong key (and any tampering). App refuses to boot.'; } };
$("#cr-rekey").onclick = newKey; newKey().then(() => $("#cr-enc").click());

const files = [
  [".env", "ignore", "real secrets for local dev"], [".env.example", "commit", "placeholders only, documents what's needed"],
  ["config/credentials.yml.enc", "commit", "encrypted; useless without the key"], ["config/master.key", "ignore", "decrypts everything"],
  ["secrets.sops.yaml", "commit", "SOPS-encrypted values"], ["docker-compose.yml with POSTGRES_PASSWORD=prod-pass", "ignore", "move the value to an env file or secret"],
  ["id_ed25519", "ignore", "private SSH key"], ["package-lock.json / poetry.lock", "commit", "lockfiles pin dependency versions (section 12)"],
  ["firebase-adminsdk-xyz.json", "ignore", "service-account private key"], ["public/config.js with STRIPE_PUBLISHABLE_KEY", "commit", "publishable keys are meant to be public; secret keys are not"]];
const answers = {};
function gi() {
  $("#gi-tbl").innerHTML = "<tr><th>file</th><th>your call</th><th>why</th></tr>" + files.map((f, i) => { const a = answers[i]; return `<tr><td><code>${esc(f[0])}</code></td><td><button class="btn${a === "commit" ? " on" : ""}" data-gi="${i}" data-v="commit" type="button">commit</button> <button class="btn${a === "ignore" ? " on" : ""}" data-gi="${i}" data-v="ignore" type="button">.gitignore</button></td><td>${a ? (a === f[1] ? '<span class="g">✓ </span>' : '<span class="r">✗ </span>') + esc(f[2]) : '<span class="d">?</span>'}</td></tr>`; }).join("");
  $$("[data-gi]").forEach(b => b.onclick = () => { answers[b.dataset.gi] = b.dataset.v; gi(); });
  const n = Object.keys(answers).length, right = Object.entries(answers).filter(([i, a]) => files[i][1] === a).length;
  $("#gi-score").innerHTML = `${right}/${files.length} correct${n < files.length ? ` · ${files.length - n} left` : right === files.length ? ' · <span class="g">perfect</span>' : ""}`;
}
gi();

const rules = [["Stripe live secret key", /sk_live_[0-9A-Za-z]{16,}/g], ["AWS access key ID", /\bAKIA[0-9A-Z]{16}\b/g], ["GitHub personal access token", /\bghp_[0-9A-Za-z]{36}\b/g], ["private key block", /-----BEGIN [A-Z ]*PRIVATE KEY-----/g], ["password in connection URL", /[a-z]+:\/\/[^\s:\/]+:[^\s@]+@/gi], ["generic secret assignment", /\b(secret|password|passwd|api_?key|token)\s*[:=]\s*["']?[^\s"']{8,}/gi], ["Slack token", /\bxox[baprs]-[0-9A-Za-z-]{10,}/g]];
function sc() {
  const lines = $("#sc-in").value.split("\n"), hits = [];
  lines.forEach((l, i) => rules.forEach(([n, re]) => { re.lastIndex = 0; if (re.test(l)) hits.push(`<span class="r">line ${i + 1}: ${n}</span>  ${esc(l.slice(0, 60))}${l.length > 60 ? "…" : ""}`); }));
  $("#sc-out").innerHTML = hits.length ? hits.join("\n") + `\n\n<span class="y">${hits.length} finding(s): commit blocked</span>` : '<span class="g">no secrets detected</span>';
}
$("#sc-in").addEventListener("input", sc); sc();

