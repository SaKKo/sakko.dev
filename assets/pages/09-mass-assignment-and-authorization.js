
function ma() {
  let body; try { body = JSON.parse($("#ma-in").value); } catch (e) { $("#ma-out").innerHTML = '<span class="y">invalid JSON</span>'; return; }
  const u = body.user || {}, mode = $("input[name=ma-mode]:checked").value;
  const rec = { id: 7, name: "Eve", email: "eve@acme.test", role: "member", account_id: 3, verified: false };
  const allowed = mode === "all" ? Object.keys(u) : ["name", "email"];
  const dropped = Object.keys(u).filter(k => !allowed.includes(k));
  Object.keys(u).forEach(k => { if (allowed.includes(k) && k in rec) rec[k] = u[k]; });
  const sens = ["role", "account_id", "verified"];
  $("#ma-out").innerHTML = Object.entries(rec).map(([k, v]) => { const changed = k in u && allowed.includes(k); const bad = changed && sens.includes(k); return `${k}: ${bad ? '<span class="r">' + esc(JSON.stringify(v)) + "  ← attacker-set</span>" : changed ? '<span class="g">' + esc(JSON.stringify(v)) + "</span>" : esc(JSON.stringify(v))}`; }).join("\n") + (dropped.length ? `\n\n<span class="d">Unpermitted parameters: ${dropped.map(esc).join(", ")} (dropped, logged)</span>` : "");
}
$("#ma-in").addEventListener("input", ma); $$("input[name=ma-mode]").forEach(r => r.addEventListener("change", ma)); ma();
const acts = [
  ["GET /projects/41 (Acme project)", "object", { viewer: 1, member: 1, manager: 1, admin: 1, other: 0 }],
  ["PATCH /projects/41", "object", { viewer: 0, member: 1, manager: 1, admin: 1, other: 0 }],
  ["POST /refunds (order 900, Acme)", "function", { viewer: 0, member: 0, manager: 1, admin: 1, other: 0 }],
  ["POST /admin/users (create admin)", "function", { viewer: 0, member: 0, manager: 0, admin: 1, other: 0 }],
  ["GET /api/v1/invoices?account_id=3", "tenant", { viewer: 1, member: 1, manager: 1, admin: 1, other: 0 }],
  ["POST /checkout/confirm (skipping /pay)", "workflow", { viewer: 0, member: 0, manager: 0, admin: 0, other: 0 }]];
function az() {
  const r = $("#az-role").value, pol = $("#az-policy").checked;
  $("#az-tbl").innerHTML = "<tr><th>request</th><th>kind</th><th>should be</th><th>server answers</th></tr>" + acts.map(([a, kind, m]) => {
    const should = !!m[r], got = pol ? should : true;
    return `<tr><td><code>${esc(a)}</code></td><td>${kind}</td><td>${should ? "allowed" : "denied"}</td><td>${got === should ? (got ? '<span class="pill safe">200</span>' : '<span class="pill safe">404 / 403</span>') : '<span class="pill bad">200: broken access control</span>'}</td></tr>`;
  }).join("");
}
$("#az-role").addEventListener("change", az); $("#az-policy").addEventListener("change", az); az();

