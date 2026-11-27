
const dns = { "images.example-cdn.test": ["151.101.1.140"], "internal-admin.corp.test": ["10.0.3.7"], "harmless.evil.test": ["93.184.216.34"], "rebind.evil.test": ["93.184.216.34", "127.0.0.1"] };
const redirects = { "harmless.evil.test": "http://169.254.169.254/latest/meta-data/iam/" };
function ipv4Class(ip) {
  const p = ip.split(".").map(Number); if (p.length !== 4 || p.some(isNaN)) return null;
  if (p[0] === 127) return "loopback"; if (p[0] === 10 || (p[0] === 172 && p[1] >= 16 && p[1] < 32) || (p[0] === 192 && p[1] === 168)) return "private";
  if (p[0] === 169 && p[1] === 254) return "link-local (cloud metadata)"; if (p[0] === 0) return "reserved"; return "public";
}
function classify(host) {
  const h = host.replace(/^\[|\]$/g, "");
  if (h === "::1") return "loopback";
  const m = h.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i) || h.match(/^::ffff:([0-9a-f]+):([0-9a-f]+)$/i);
  if (m) { if (m.length === 2) return ipv4Class(m[1]); const a = parseInt(m[1], 16), b = parseInt(m[2], 16); return ipv4Class(`${a >> 8}.${a & 255}.${b >> 8}.${b & 255}`); }
  return ipv4Class(h);
}
function sf() {
  const raw = $("#sf-in").value; let u;
  try { u = new URL(raw); } catch (e) { $("#sf-out").innerHTML = '<tr><td colspan="3"><span class="y">not a valid URL</span></td></tr>'; return; }
  const host = u.hostname, naiveBlocked = /localhost|127\.0\.0\.1|169\.254\.169\.254/i.test(raw);
  const ips = classify(host) ? [host] : (dns[host] || ["93.184.216.34"]);
  const first = classify(ips[0]) || "public", last = ips[ips.length - 1], lastCls = classify(last) || "public";
  const redirect = redirects[host];
  const internal = c => c && c !== "public";
  let reality;
  if (u.protocol === "file:") reality = '<span class="r">reads a local file from the server</span>';
  else if (redirect) reality = `<span class="r">302 → ${esc(redirect)} → server fetches cloud metadata</span>`;
  else if (ips.length > 1) reality = `<span class="r">check sees ${ips[0]} (public); fetch re-resolves to ${last} (${lastCls})</span>`;
  else reality = internal(first) ? `<span class="r">connects to ${esc(ips[0])} (${first})</span>` : `<span class="g">connects to ${esc(ips[0])} (public)</span>`;
  const harmful = u.protocol === "file:" || redirect || internal(lastCls) || internal(first);
  const rows = [
    ["no check", true],
    ["string blocklist (localhost, 127.0.0.1, 169.254.169.254)", !naiveBlocked],
    ["resolve once + block private ranges (still follows redirects, re-resolves)", u.protocol.startsWith("http") && !internal(first)],
    ["http(s) only + resolve + block ranges + pin IP + no redirects", u.protocol.startsWith("http") && !internal(first) && !internal(lastCls) && !redirect]];
  $("#sf-out").innerHTML = `<tr><td colspan="3" class="w">parsed host: <code>${esc(host)}</code> → resolves to ${ips.map(i => `<code>${esc(i)}</code> (${classify(i) || "public"})`).join(", then ")}</td></tr>` +
    rows.map(([n, allow], i) => { const strictBlocksRebind = i === 3; const bad = allow && harmful && !(strictBlocksRebind); return `<tr><td>${n}</td><td>${allow ? "fetch" : "refuse"}</td><td>${!allow ? '<span class="g">blocked</span>' : bad ? reality : (harmful ? '<span class="g">blocked (connects only to the vetted IP)</span>' : '<span class="g">fetches the image</span>')}</td></tr>`; }).join("");
}
$("#sf-in").addEventListener("input", sf); $$("[data-sf]").forEach(b => b.onclick = () => { $("#sf-in").value = b.dataset.sf; sf(); }); sf();

