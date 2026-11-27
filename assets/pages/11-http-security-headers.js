
// 9.1 header inspector
const H = [
  ["xfo", "X-Frame-Options", "SAMEORIGIN"], ["xxss", "X-XSS-Protection", "0"], ["nosniff", "X-Content-Type-Options", "nosniff"],
  ["xpcdp", "X-Permitted-Cross-Domain-Policies", "none"], ["ref", "Referrer-Policy", "strict-origin-when-cross-origin"], ["hsts", "Strict-Transport-Security", "max-age=31536000; includeSubDomains"]];
$("#hd-toggles").innerHTML = H.map(h => `<label><input type="checkbox" id="hh-${h[0]}"> ${h[1]}</label>`).join("") + '<div class="row" style="margin-top:4px"><button class="btn" id="hh-all" type="button">Rails defaults + HSTS</button><button class="btn" id="hh-none" type="button">none</button></div>';
function hh() {
  const on = k => $("#hh-" + k).checked;
  $("#hd-resp").innerHTML = "HTTP/2 200\ncontent-type: text/html; charset=utf-8\n" + H.filter(h => on(h[0])).map(h => `<span class="g">${h[1].toLowerCase()}: ${h[2]}</span>`).join("\n");
  const rows = [
    ["clickjacking: evil.test frames your settings page", on("xfo") ? "browser refuses to render the frame" : "page renders invisibly inside evil.test", on("xfo")],
    ["upload \"avatar.jpg\" that contains &lt;script&gt;", on("nosniff") ? "served as image/jpeg, never executed" : "old/IE-style sniffing may run it as HTML", on("nosniff")],
    ["link from /reset?token=… to a third-party site", on("ref") ? "third party sees only https://app.test" : "third party receives the full URL with token", on("ref")],
    ["first visit typed as http:// on hostile Wi-Fi", on("hsts") ? "browser upgrades to https:// before sending (after first visit)" : "attacker can strip the HTTPS redirect", on("hsts")],
    ["PDF reader loads crossdomain.xml to read your data", on("xpcdp") ? "policy files ignored" : "a permissive policy file could allow it", on("xpcdp")],
    ["legacy XSS auditor abused to disable your scripts", on("xxss") ? "auditor disabled" : "possible in old browsers", on("xxss")]];
  $("#hd-attacks").innerHTML = rows.map(r => `<tr><td>${r[0]}</td><td>${r[2] ? '<span class="pill safe">blocked</span> ' : '<span class="pill bad">works</span> '}${r[1]}</td></tr>`).join("");
}
$$("#hd-toggles input").forEach(i => i.addEventListener("change", hh));
$("#hh-all").onclick = () => { $$("#hd-toggles input").forEach(i => i.checked = true); hh(); };
$("#hh-none").onclick = () => { $$("#hd-toggles input").forEach(i => i.checked = false); hh(); }; hh();

// clickjacking
function cj() { const v = +$("#cj-op").value; $("#cj-opv").textContent = v + "%"; $("#cj-frame").style.opacity = $("#cj-xfo").checked ? 0 : v / 100; }
$("#cj-op").addEventListener("input", cj); $("#cj-xfo").addEventListener("change", cj);
$("#cj-claim").onclick = () => { $("#cj-out").innerHTML = $("#cj-xfo").checked ? '<span class="g">The bank page refused to load in a frame (X-Frame-Options: DENY). The click hit only the attacker\'s harmless button.</span>' : '<span class="r">Your click landed on the invisible bank frame: "CONFIRM CLOSE" was pressed. Drag the slider to see what was really under the cursor.</span>'; };
cj();

// referrer
function rp() {
  const pol = $("#rp-sel").value, from = "https://app.test/reset?token=8f2c91&email=ana%40x.test", origin = "https://app.test/";
  const dests = [["https://app.test/help", "same-origin"], ["https://analytics.thirdparty.test/pixel.gif", "cross-origin HTTPS"], ["http://old-partner.test/", "cross-origin HTTP (downgrade)"]];
  const calc = (kind) => {
    const same = kind === "same-origin", down = kind.includes("downgrade");
    switch (pol) {
      case "no-referrer": return "";
      case "origin": return origin;
      case "unsafe-url": return from;
      case "same-origin": return same ? from : "";
      case "strict-origin": return down ? "" : origin;
      case "strict-origin-when-cross-origin": return same ? from : down ? "" : origin;
      case "no-referrer-when-downgrade": return down ? "" : from;
    }
  };
  $("#rp-out").innerHTML = dests.map(([u, k]) => { const r = calc(k), leak = r.includes("token") && k !== "same-origin"; return `→ ${u}  <span class="d">(${k})</span>\n  Referer: ${r ? (leak ? '<span class="r">' + r + "  ← token leaked</span>" : '<span class="g">' + r + "</span>") : '<span class="d">(not sent)</span>'}`; }).join("\n\n");
}
$("#rp-sel").addEventListener("change", rp); rp();

// CSP evaluator
const tests = [
  { what: "&lt;script src=\"/app.js\"&gt;", type: "script", src: "self" },
  { what: "&lt;script src=\"https://cdn.jsdelivr.net/npm/lib.js\"&gt;", type: "script", src: "https://cdn.jsdelivr.net" },
  { what: "&lt;script src=\"https://evil.test/x.js\"&gt; (injected)", type: "script", src: "https://evil.test", evil: true },
  { what: "&lt;script nonce=\"r4nd0m\"&gt;init()&lt;/script&gt; (yours)", type: "inline", nonce: "r4nd0m" },
  { what: "&lt;script&gt;steal()&lt;/script&gt; (injected, no nonce)", type: "inline", evil: true },
  { what: "&lt;img onerror=\"steal()\"&gt; (injected handler)", type: "inline", evil: true, handler: true },
  { what: "eval(userString)", type: "eval", evil: true },
  { what: "&lt;img src=\"https://images.test/a.png\"&gt;", type: "img", src: "https://images.test" },
  { what: "&lt;object data=\"evil.swf\"&gt;", type: "object", src: "self", evil: true },
  { what: "evil.test puts you in an &lt;iframe&gt;", type: "frame", evil: true }];
function parseCSP(s) { const d = {}; s.split(";").forEach(p => { const [k, ...v] = p.trim().split(/\s+/); if (k) d[k.toLowerCase()] = v; }); return d; }
function cspEval() {
  const raw = $("#csp-in").value.trim(), d = parseCSP(raw), ro = $("#csp-ro").checked;
  const dirFor = t => ({ script: "script-src", inline: "script-src", eval: "script-src", img: "img-src", object: "object-src", frame: "frame-ancestors" })[t];
  $("#csp-out").innerHTML = tests.map(t => {
    if (!raw) return `<tr><td>${t.what}</td><td class="d">(no policy)</td><td>${t.evil ? '<span class="pill bad">runs</span>' : '<span class="pill safe">loads</span>'}</td></tr>`;
    let dir = dirFor(t.type), list = d[dir];
    if (!list && t.type !== "frame") { list = d["default-src"]; if (list) dir = "default-src"; }
    let allowed;
    if (!list) allowed = true;
    else if (list.includes("'none'")) allowed = false;
    else if (t.type === "frame") allowed = list.includes("*");
    else if (t.type === "inline") { const strictDyn = list.includes("'strict-dynamic'"), hasNonce = list.some(x => x.startsWith("'nonce-")); allowed = (t.nonce && list.includes(`'nonce-${t.nonce}'`)) || (!t.nonce && list.includes("'unsafe-inline'") && !hasNonce && !strictDyn); if (t.handler && list.includes("'unsafe-inline'") && !hasNonce) allowed = true; }
    else if (t.type === "eval") allowed = list.includes("'unsafe-eval'");
    else { const strictDyn = t.type === "script" && list.includes("'strict-dynamic'"); allowed = !strictDyn && (list.includes("*") || (t.src === "self" && list.includes("'self'")) || list.some(x => x !== "'self'" && t.src.startsWith(x.replace(/\/$/, ""))) || (list.includes("https:") && t.src.startsWith("https://"))); if (strictDyn && t.src === "self") allowed = false; }
    const res = allowed ? (t.evil ? '<span class="pill bad">runs</span>' : '<span class="pill safe">loads</span>') : (ro ? '<span class="pill meh">runs + report sent</span>' : (t.evil ? '<span class="pill safe">blocked</span>' : '<span class="pill meh">blocked (breaks your page)</span>'));
    return `<tr><td>${t.what}</td><td><code>${dir || "-"}</code></td><td>${res}</td></tr>`;
  }).join("");
}
$("#csp-in").addEventListener("input", cspEval); $("#csp-ro").addEventListener("change", cspEval);
$$("[data-csp]").forEach(b => b.onclick = () => { $("#csp-in").value = b.dataset.csp; cspEval(); }); cspEval();

// Permissions-Policy
const feats = [["camera", "()", "video calls"], ["microphone", "()", "voice input"], ["geolocation", "(self)", "store locator"], ["payment", "(self \"https://checkout.stripe.com\")", "checkout"], ["usb", "()", ""], ["fullscreen", "(self)", "video player"], ["display-capture", "()", ""]];
$("#pp-tbl").innerHTML = "<tr><th>feature</th><th>allow for</th><th>example use</th></tr>" + feats.map((f, i) => `<tr><td>${f[0]}</td><td><select id="pp-${i}" style="width:auto"><option value="()">nobody</option><option value="(self)">self only</option><option value='(self "https://partner.test")'>self + partner.test</option><option value="*">everyone</option></select></td><td class="w">${f[2] || "-"}</td></tr>`).join("");
feats.forEach((f, i) => { const s = $("#pp-" + i); s.value = f[1].startsWith("(self \"") ? '(self "https://partner.test")' : f[1]; s.addEventListener("change", pp); });
function pp() { const parts = feats.map((f, i) => `${f[0]}=${$("#pp-" + i).value}`); const star = feats.filter((f, i) => $("#pp-" + i).value === "*").map(f => f[0]); $("#pp-out").innerHTML = `Permissions-Policy: <span class="g">${esc(parts.join(", "))}</span>` + (star.length ? `\n<span class="y">"*" lets any embedded iframe request: ${star.join(", ")}</span>` : ""); }
pp();

// CORS
function co() {
  const allow = $("#co-allow").value.split(",").map(s => s.trim()).filter(Boolean), reflect = $("#co-reflect").checked, cred = $("#co-cred").checked;
  const methods = $("#co-methods").value.split(",").map(s => s.trim().toUpperCase()), origin = $("#co-origin").value, method = $("#co-method").value, withCred = $("#co-withcred").checked, json = $("#co-json").checked;
  const out = [], simple = (method === "GET" || method === "POST") && !json;
  const acao = reflect ? origin : allow.includes("*") ? "*" : allow.includes(origin) ? origin : null;
  if (!simple) {
    out.push(`<span class="w">preflight:</span> OPTIONS /api/orders\n  Origin: ${origin}\n  Access-Control-Request-Method: ${method}${json ? "\n  Access-Control-Request-Headers: content-type" : ""}`);
    if (!acao) { out.push(`<span class="g">  ← no Access-Control-Allow-Origin → browser blocks; the real request is never sent</span>`); return $("#co-out").innerHTML = out.join("\n"); }
    if (!methods.includes(method)) { out.push(`<span class="g">  ← Allow-Methods: ${methods.join(", ")} → ${method} not allowed, blocked</span>`); return $("#co-out").innerHTML = out.join("\n"); }
    out.push(`  ← 204  Allow-Origin: ${acao}, Allow-Methods: ${methods.join(", ")}`);
  }
  out.push(`<span class="w">request:</span> ${method} /api/orders  Origin: ${origin}${withCred ? "  Cookie: sid=…" : ""}`);
  if (!acao) { out.push('<span class="g">  ← response arrives but has no Allow-Origin for this origin → JavaScript can\'t read it</span>'); if (simple && method === "POST") out.push('<span class="y">  note: a simple POST still reached the server and ran. CORS protects reading, not sending. CSRF defenses (section 04) cover sending.</span>'); }
  else if (withCred && acao === "*") out.push('<span class="g">  ← Allow-Origin: * with credentials → browser refuses to expose the response</span>');
  else if (withCred && !cred) out.push('<span class="g">  ← no Allow-Credentials → browser hides the response</span>');
  else { const legit = origin === "https://app.example.com"; out.push(legit ? `<span class="g">  ← 200, readable by ${origin}: intended behavior</span>` : `<span class="r">  ← 200, ${origin} can read ${withCred ? "the logged-in user's" : "the"} orders${reflect ? " (Origin was reflected)" : ""}</span>`); }
  $("#co-out").innerHTML = out.join("\n");
}
["#co-allow", "#co-methods"].forEach(s => $(s).addEventListener("input", co)); ["#co-reflect", "#co-cred", "#co-origin", "#co-method", "#co-withcred", "#co-json"].forEach(s => $(s).addEventListener("change", co)); co();

