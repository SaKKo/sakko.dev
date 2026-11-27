
function ck() {
  let name = $("#ck-name").value.trim() || "session", secure = $("#ck-secure").checked, ho = $("#ck-httponly").checked, ss = $("#ck-ss").value, dom = $("#ck-domain").value.trim(), path = $("#ck-path").value.trim();
  const parts = [`${name}=k8Fq…`]; if (path) parts.push(`Path=${path}`); if (dom) parts.push(`Domain=${dom}`); if (secure) parts.push("Secure"); if (ho) parts.push("HttpOnly"); if (ss) parts.push(`SameSite=${ss}`);
  $("#ck-hdr").textContent = "Set-Cookie: " + parts.join("; ");
  const r = [], bad = s => r.push('<span class="r">✗ ' + s + "</span>"), warn = s => r.push('<span class="y">! ' + s + "</span>"), ok = s => r.push('<span class="g">✓ ' + s + "</span>");
  let rejected = false;
  if (name.startsWith("__Host-")) { if (!secure || dom || path !== "/") { bad("browser REJECTS this cookie: __Host- requires Secure, Path=/ and no Domain"); rejected = true; } else ok("__Host- prefix: locked to this exact host over HTTPS"); }
  else if (name.startsWith("__Secure-")) { if (!secure) { bad("browser REJECTS this cookie: __Secure- requires Secure"); rejected = true; } else ok("__Secure- prefix"); }
  else warn("no prefix: a sibling subdomain could shadow or overwrite this cookie");
  if (ss === "None" && !secure) { bad("SameSite=None without Secure is rejected by modern browsers"); rejected = true; }
  if (!rejected) {
    secure ? ok("Secure: never sent over HTTP") : bad("not Secure: leaks over any HTTP request");
    ho ? ok("HttpOnly: XSS can't read it") : warn("readable by JavaScript: XSS can steal it");
    ss === "Strict" || ss === "Lax" ? ok(`SameSite=${ss}: CSRF defense`) : ss === "None" ? warn("SameSite=None: sent on every cross-site request") : warn("SameSite not set: browsers default to Lax, but set it explicitly");
    dom ? warn(`Domain=${esc(dom)}: shared with every subdomain of ${esc(dom.replace(/^\./, ""))}`) : ok("host-only (no Domain)");
  }
  $("#ck-rev").innerHTML = r.join("\n");
}
["#ck-name", "#ck-domain", "#ck-path"].forEach(s => $(s).addEventListener("input", ck)); ["#ck-secure", "#ck-httponly", "#ck-ss"].forEach(s => $(s).addEventListener("change", ck)); ck();
async function sha384(t) { const b = await crypto.subtle.digest("SHA-384", new TextEncoder().encode(t)); return "sha384-" + btoa(String.fromCharCode(...new Uint8Array(b))); }
async function sriPin() { const h = await sha384($("#sri-orig").value); $("#sri-tag").innerHTML = esc(`<script src="https://cdn.example/tiny-lib@1.2.0.js"\n  integrity="${h}"\n  crossorigin="anonymous"><\/script>`); return h; }
async function sriCheck(served) { const pin = await sriPin(), got = await sha384(served); $("#sri-res").innerHTML = `downloaded file hash:\n${got.slice(0, 40)}…\n` + (got === pin ? '<span class="g">matches integrity → script runs</span>' : '<span class="g">does NOT match integrity → browser refuses to execute it. Site stays safe (that feature breaks until you fix it).</span>\n<span class="d">without SRI, the modified script would run on every page.</span>'); }
$("#sri-same").onclick = () => { $("#sri-cdn").value = $("#sri-orig").value; sriCheck($("#sri-cdn").value); };
$("#sri-tamper").onclick = () => sriCheck($("#sri-cdn").value);
$("#sri-orig").addEventListener("input", () => sriCheck($("#sri-cdn").value)); $("#sri-cdn").addEventListener("input", () => sriCheck($("#sri-cdn").value));
sriCheck($("#sri-cdn").value);

