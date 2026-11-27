
// 7.1 blocklist
function bl() { const v = $("#bl-in").value; const a = v.replace(/<script>/i, "").replace(/<\/script>/i, ""); $("#bl-a").innerHTML = esc(a) + (/<script>/i.test(a) ? '\n<span class="r">a working &lt;script&gt; tag reassembled</span>' : ""); $("#bl-b").innerHTML = esc(esc(v)) + '\n<span class="g">browser shows it as text</span>'; }
$("#bl-in").addEventListener("input", bl); bl();


// 7.3 XSS analysis
function analyze(html) {
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, "text/html"), found = [];
  doc.body.querySelectorAll("*").forEach(el => {
    const tag = el.tagName.toLowerCase();
    if (tag === "script") found.push(`&lt;script&gt; runs: ${esc(el.textContent.trim().slice(0, 90))}`);
    if (["iframe", "object", "embed", "frame"].includes(tag)) found.push(`&lt;${tag}&gt; loads ${esc(el.getAttribute("src") || el.getAttribute("data") || "")}${/fixed|absolute/.test(el.getAttribute("style") || "") ? " covering the whole page" : ""}`);
    for (const a of el.attributes) {
      if (/^on/i.test(a.name)) found.push(`${tag}.${a.name} runs: ${esc(a.value.slice(0, 90))}`);
      if (["href", "src", "action", "formaction", "xlink:href"].includes(a.name.toLowerCase()) && /^\s*javascript:/i.test(a.value)) found.push(`${tag} ${a.name} runs on click: ${esc(a.value.slice(0, 90))}`);
    }
  });
  return { doc, found };
}
function sanitize(doc) {
  const allowed = { B: [], I: [], EM: [], STRONG: [], P: [], BR: [], A: ["href"] };
  const out = document.createElement("div");
  (function walk(src, dst) {
    for (const n of Array.from(src.childNodes)) {
      if (n.nodeType === 3) { dst.appendChild(document.createTextNode(n.nodeValue)); continue; }
      if (n.nodeType !== 1) continue;
      if (["SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED", "TEMPLATE"].includes(n.tagName)) continue;
      if (allowed[n.tagName]) {
        const e = document.createElement(n.tagName);
        for (const a of allowed[n.tagName]) { const v = n.getAttribute(a); if (v && /^https?:\/\//i.test(v.trim())) { e.setAttribute(a, v.trim()); e.setAttribute("rel", "nofollow noopener"); } }
        walk(n, e); dst.appendChild(e);
      } else walk(n, dst);
    }
  })(doc.body, out);
  return out;
}
function xs() {
  const v = $("#xs-in").value, { doc, found } = analyze(v), httpOnly = $("#xs-httponly").checked;
  const stealsCookie = found.some(f => /cookie/.test(f));
  $("#xs-raw").innerHTML = found.length ? found.map(f => '<span class="r">✗ ' + f + "</span>").join("\n") + (stealsCookie ? (httpOnly ? '\n<span class="y">document.cookie returns "" for the session (HttpOnly), but the script still runs and can call your APIs as the user</span>' : '\n<span class="r">document.cookie → "sid=8c1f7e2a9b; theme=dark" sent to attacker</span>') : "") : '<span class="g">nothing executable found</span>';
  $("#xs-esc").innerHTML = '<span class="w">' + esc(esc(v)) + '</span>\n<span class="g">displayed literally as text</span>';
  const clean = sanitize(doc);
  $("#xs-san").textContent = clean.innerHTML || "(empty)";
  $("#xs-render").replaceChildren(...clean.childNodes);
}
$("#xs-in").addEventListener("input", xs); $("#xs-httponly").addEventListener("change", xs);
$$("[data-xs]").forEach(b => b.onclick = () => { $("#xs-in").value = b.dataset.xs; xs(); }); xs();

// 7.4 CSS
function cssA() {
  const v = $("#css-raw").value, issues = [];
  if (/url\s*\(/i.test(v)) issues.push("url(…) to an external host → can leak data with attribute selectors");
  if (/\[[^\]]*value/i.test(v)) issues.push("attribute selector on value → reads form fields one character at a time");
  if (/display\s*:\s*none/i.test(v)) issues.push("hides real UI elements");
  if (/position\s*:\s*fixed/i.test(v) || /::?(before|after)/.test(v)) issues.push("overlays fake content on top of the page");
  if (/expression\s*\(|javascript:|-moz-binding|behavior\s*:/i.test(v)) issues.push("legacy script-in-CSS vector");
  $("#css-raw-out").innerHTML = issues.length ? issues.map(i => '<span class="r">✗ ' + i + "</span>").join("\n") : '<span class="d">nothing obvious, but raw CSS can never be fully trusted</span>';
}
function cssG() {
  const ok = s => /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(s.trim());
  const bg = $("#css-bg").value, fg = $("#css-fg").value;
  const lines = [[bg, "background"], [fg, "color"]].map(([v, prop]) => ok(v) ? `<span class="g">  ${prop}: ${esc(v.trim())};</span>` : `<span class="y">  /* ${prop} rejected: "${esc(v)}" is not #rgb or #rrggbb */</span>`);
  $("#css-gen-out").innerHTML = `.profile {\n${lines.join("\n")}\n}`;
}
$("#css-raw").addEventListener("input", cssA); ["#css-bg", "#css-fg"].forEach(s => $(s).addEventListener("input", cssG)); cssA(); cssG();

// 7.5 Markdown
function md() {
  let v = $("#md-in").value;
  if ($("#md-nohtml").checked) v = esc(v);
  let html = v.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\[([^\]]+)\]\(([^)\s]+(?:\([^)]*\))?[^)\s]*)\)/g, (m, t, u) => `<a href="${u.replace(/"/g, "&quot;")}">${t}</a>`);
  const { doc, found } = analyze(html);
  if ($("#md-san").checked) html = sanitize(doc).innerHTML;
  const after = analyze(html).found;
  $("#md-out").textContent = html;
  $("#md-verdict").innerHTML = after.length ? after.map(f => '<span class="r">✗ ' + f + "</span>").join("\n") + ($("#md-nohtml").checked && !$("#md-san").checked ? '\n<span class="y">disabling raw HTML didn\'t stop the javascript: link</span>' : "") : '<span class="g">safe output</span>';
}
$("#md-in").addEventListener("input", md); ["#md-nohtml", "#md-san"].forEach(s => $(s).addEventListener("change", md)); md();

// 7.7 command injection
function shellSplit(cmd) {
  const cmds = []; let cur = "", subs = [];
  const re = /\$\(([^)]*)\)|`([^`]*)`/g; let m; while ((m = re.exec(cmd))) subs.push(m[1] || m[2]);
  cmd.split(/;|&&|\|\||\|/).forEach(p => { if (p.trim()) cmds.push(p.trim()); });
  return { cmds, subs };
}
function cm() {
  const v = $("#cm-in").value, full = `convert ${v} -resize 200 thumb.png`, { cmds, subs } = shellSplit(full);
  let a = `/bin/sh -c "${esc(full)}"\n\nshell runs:\n` + cmds.map((c, i) => `${i === 0 ? "  " : '<span class="r">+ '}${esc(c)}${i === 0 ? "" : "</span>"}`).join("\n");
  if (subs.length) a += "\n" + subs.map(s => `<span class="r">+ $(${esc(s)}) runs first; its output becomes part of the filename</span>`).join("\n");
  if (/^-/.test(v.trim())) a += `\n<span class="y">"${esc(v)}" is read as an option, not a file</span>`;
  $("#cm-a").innerHTML = a;
  $("#cm-b").innerHTML = `argv = [\n  "convert",\n  "--",\n  <span class="g">${esc(JSON.stringify(v))}</span>,\n  "-resize", "200", "thumb.png"\n]\n<span class="g">one program, one literal filename argument${/^-/.test(v.trim()) ? '; "--" stops option parsing' : ""}</span>`;
}
$("#cm-in").addEventListener("input", cm); $$("[data-cm]").forEach(b => b.onclick = () => { $("#cm-in").value = b.dataset.cm; cm(); }); cm();

// 7.8 header injection
function hd() {
  const raw = $("#hd-in").value, v = raw.replace(/\\r/g, "\r").replace(/\\n/g, "\n"), fix = $("#hd-fix").checked;
  if (fix && /[\r\n]/.test(v)) { $("#hd-out").innerHTML = '<span class="g">500 / error: invalid character in header value "Location". Request rejected before anything is sent.</span>'; return; }
  const resp = `HTTP/1.1 302 Found\r\nLocation: ${v}\r\nContent-Type: text/html\r\n\r\n<a href="/home">Moved</a>`;
  const [head, ...bodyParts] = resp.split("\r\n\r\n");
  const lines = head.split(/\r\n|\n|\r/);
  const disp = lines.map((l, i) => { const injected = !/^(HTTP\/1\.1|Location|Content-Type)/.test(l) || (i > 1 && l.startsWith("Location")); return injected ? `<span class="r">${esc(l)}   ← injected header</span>` : esc(l); }).join("\n");
  const body = bodyParts.join("\r\n\r\n");
  const injectedBody = bodyParts.length > 1;
  $("#hd-out").innerHTML = disp + "\n\n" + (injectedBody ? `<span class="r">${esc(bodyParts[0])}   ← attacker-controlled body</span>\n<span class="d">${esc(bodyParts.slice(1).join(""))}   (original body pushed out)</span>` : esc(body));
}
$("#hd-in").addEventListener("input", hd); $("#hd-fix").addEventListener("change", hd);
$$("[data-hd]").forEach(b => b.onclick = () => { $("#hd-in").value = b.dataset.hd; hd(); }); hd();

// 7.3 contexts
function cx() {
  const v = $("#cx-in").value, e = esc(v);
  const rows = [
    ["HTML body", "&lt;p&gt;&lt;%= v %&gt;&lt;/p&gt;", `&lt;p&gt;${esc(e)}&lt;/p&gt;`, '<span class="pill safe">safe</span> escaped text'],
    ["quoted attribute", "&lt;div title=\"&lt;%= v %&gt;\"&gt;", `&lt;div title="${esc(e)}"&gt;`, '<span class="pill safe">safe</span> quote is encoded'],
    ["unquoted attribute", "&lt;div title=&lt;%= v %&gt;&gt;", `&lt;div title=${esc(e)}&gt;`, /\s/.test(v) ? '<span class="pill bad">breaks out</span> a space starts a new attribute' : '<span class="pill meh">fragile</span> always quote attributes'],
    ["inside &lt;script&gt;", "&lt;script&gt;n = \"&lt;%= v %&gt;\"&lt;/script&gt;", `&lt;script&gt;n = "${esc(e)}"&lt;/script&gt;`, /<\/script/i.test(v) ? '<span class="pill bad">dangerous</span> output without escaping, &lt;/script&gt; ends the block early and the rest runs as new HTML' : '<span class="pill meh">avoid</span> JS context needs JS encoding, not HTML'],
    ["href attribute", "&lt;a href=\"&lt;%= v %&gt;\"&gt;", `&lt;a href="${esc(e)}"&gt;`, /^\s*javascript:/i.test(v) ? '<span class="pill bad">runs on click</span> escaping doesn\'t stop javascript: URLs' : '<span class="pill meh">validate</span> allow only http(s) URLs'],
    ["CSS value", "style=\"color: &lt;%= v %&gt;\"", `style="color: ${esc(e)}"`, /[;:(]/.test(v) ? '<span class="pill bad">injects CSS</span> new properties / url() exfiltration' : '<span class="pill meh">allowlist</span> CSS needs an allowlist']];
  $("#cx-out").innerHTML = rows.map(r => `<tr><td>${r[0]}</td><td><code>${r[1]}</code></td><td><code>${r[2]}</code></td><td>${r[3]}</td></tr>`).join("");
}
$("#cx-in").addEventListener("input", cx); $$("[data-cx]").forEach(b => b.onclick = () => { $("#cx-in").value = b.dataset.cx; cx(); }); cx();
// DOM XSS
function dom() {
  const v = $("#dom-in").value, { found } = analyze("Hi " + v);
  $("#dom-a").innerHTML = found.length ? found.map(f => '<span class="r">✗ ' + f + "</span>").join("\n") + '\n<span class="d">(server never saw this: fragments aren\'t sent)</span>' : '<span class="g">nothing executable</span>';
  $("#dom-b").innerHTML = '<span class="g">' + esc("Hi " + v) + "</span>\nshown literally";
}
$("#dom-in").addEventListener("input", dom); dom();

