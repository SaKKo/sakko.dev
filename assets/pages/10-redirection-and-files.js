
function browserTarget(v) {
  try { const u = new URL(v.replace(/\\/g, "/"), "https://bank.test/login"); return u.protocol === "data:" ? "data: document (runs attacker HTML)" : u.href; } catch { return "(invalid)"; }
}
function rd() {
  const v = $("#rd-in").value, dest = browserTarget(v), evil = !/^https:\/\/bank\.test\//.test(dest);
  const vs = [
    ["none: redirect(next)", true],
    ["startsWith('/')", v.startsWith("/")],
    ["includes('bank.test')", v.includes("bank.test") || v.startsWith("/")],
    ["URL parse + origin === bank.test", (() => { try { const u = new URL(v, "https://bank.test"); return u.origin === "https://bank.test" && !v.includes("\\"); } catch { return false; } })()]];
  $("#rd-out").innerHTML = vs.map(([n, ok]) => {
    const went = ok ? dest : "https://bank.test/ (fallback)";
    const bad = ok && evil;
    return `<tr><td>${n}</td><td>${ok ? "allow" : "reject"}</td><td>${bad ? '<span class="r">' + esc(went) + " ✗ phished</span>" : '<span class="g">' + esc(went) + "</span>"}</td></tr>`;
  }).join("");
}
$("#rd-in").addEventListener("input", rd); $$("[data-rd]").forEach(b => b.onclick = () => { $("#rd-in").value = b.dataset.rd; rd(); }); rd();

function fn() {
  const v = $("#fn-in").value;
  const a = v.replace(/\.\.\//g, "");
  const b = v.replace(/[^A-Za-z0-9._-]/g, "_").replace(/^\.+/, "_");
  const id = crypto.randomUUID ? crypto.randomUUID() : "3f1c9a2e-7b44-4d0e-9c1a-5e2f8b6d0a11";
  const ext = (v.match(/\.(jpg|jpeg|png|gif|pdf|txt)$/i) || [])[0] || "";
  const flagA = a.includes("..") ? '\n<span class="r">still contains ../ → traversal</span>' : "";
  const flagB = /\.php/i.test(b) ? '\n<span class="y">name is safe as a path, but "shell.php" in it shows why you also need 5.3</span>' : "";
  $("#fn-a").innerHTML = esc(a) + flagA;
  $("#fn-b").innerHTML = esc(b) + flagB + (b.includes("..") ? "" : '\n<span class="g">no path separators can survive</span>');
  $("#fn-c").innerHTML = `uploads/${id}${ext.toLowerCase()}\n<span class="d">original_name: ${esc(v)} (stored in DB, shown escaped)</span>`;
}
$("#fn-in").addEventListener("input", fn); $$("[data-fn]").forEach(b => b.onclick = () => { $("#fn-in").value = b.dataset.fn; fn(); }); fn();

function resolvePath(base, rel) {
  const parts = (rel.startsWith("/") ? rel : base + "/" + rel).split("/"), out = [];
  for (const p of parts) { if (!p || p === ".") continue; if (p === "..") out.pop(); else out.push(p); }
  return "/" + out.join("/");
}
function pt() {
  const v = $("#pt-in").value, base = "/srv/app/files", naive = resolvePath(base, v);
  const inside = naive.startsWith(base + "/");
  const sloppy = naive.startsWith(base);
  $("#pt-out").innerHTML = `path.join / os.path.join → <span class="${inside ? "g" : "r"}">${esc(naive)}</span>\n\n` +
    `vulnerable handler: ${inside ? '<span class="g">serves the intended file</span>' : '<span class="r">serves ' + esc(naive) + "!</span>"}\n` +
    `check startsWith("${base}"): ${sloppy ? (inside ? "allow" : '<span class="r">allow (bug: no trailing slash)</span>') : '<span class="g">reject 404</span>'}\n` +
    `check startsWith("${base}/"): ${inside ? "allow" : '<span class="g">reject 404</span>'}`;
}
$("#pt-in").addEventListener("input", pt); $$("[data-pt]").forEach(b => b.onclick = () => { $("#pt-in").value = b.dataset.pt; pt(); }); pt();

