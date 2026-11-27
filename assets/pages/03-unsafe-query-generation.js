
const users = [
  { id: 1, email: "ceo@corp.test", reset_token: null },
  { id: 2, email: "ana@corp.test", reset_token: "7f3a9c" },
  { id: 3, email: "dev@corp.test", reset_token: null },
  { id: 4, email: "lee@corp.test", reset_token: "c44d10" }];
function renderTbl(hit = []) { $("#uq-tbl").innerHTML = "<tr><th>id</th><th>email</th><th>reset_token</th></tr>" + users.map(u => `<tr${hit.includes(u.id) ? ' style="background:var(--red-bg)"' : ""}><td>${u.id}</td><td>${hit.includes(u.id) ? '<span class="r">' + u.email + "</span>" : u.email}</td><td>${u.reset_token === null ? '<span class="d">NULL</span>' : u.reset_token}</td></tr>`).join(""); }
function uq() {
  let body;
  try { body = JSON.parse($("#uq-in").value); } catch (e) { $("#uq-out").innerHTML = '<span class="y">invalid JSON: ' + esc(e.message) + "</span>"; renderTbl(); return; }
  let tok = body.token; const db = $("input[name=uq-db]:checked").value, lines = [`parsed token: <span class="k">${esc(JSON.stringify(tok))}</span> (${tok === null ? "null" : Array.isArray(tok) ? "array" : typeof tok})`];
  if ($("#uq-munge").checked && Array.isArray(tok)) { const t2 = tok.filter(x => x !== null); if (t2.length !== tok.length) lines.push(`deep_munge: ${esc(JSON.stringify(tok))} → ${esc(JSON.stringify(t2.length ? t2 : null))}`); tok = t2.length ? t2 : null; }
  if ($("#uq-validate").checked && !(typeof tok === "string" && tok.length > 0)) { lines.push('<span class="g">validation failed: token must be a non-empty string → 400 Bad Request. No query runs.</span>'); $("#uq-out").innerHTML = lines.join("\n"); renderTbl(); return; }
  let q, match;
  if (db === "sql") {
    if (tok === null || tok === undefined) { q = "SELECT * FROM users WHERE reset_token IS NULL LIMIT 1"; match = u => u.reset_token === null; }
    else if (Array.isArray(tok)) { const nn = tok.filter(x => x !== null), hasNull = nn.length !== tok.length; q = `SELECT * FROM users WHERE ${nn.length ? `reset_token IN (${nn.map(x => "'" + esc(String(x)) + "'").join(", ")})` : ""}${hasNull ? (nn.length ? " OR " : "") + "reset_token IS NULL" : ""}${!nn.length && !hasNull ? "1=0" : ""} LIMIT 1`; match = u => nn.map(String).includes(u.reset_token) || (hasNull && u.reset_token === null); }
    else if (typeof tok === "object") { q = `SELECT * FROM users WHERE reset_token = '${esc(JSON.stringify(tok))}'  <span class="d">(object serialized; harmless here, error in many ORMs)</span>`; match = () => false; }
    else { q = `SELECT * FROM users WHERE reset_token = $1  <span class="d">-- $1 = ${esc(JSON.stringify(String(tok)))}</span>`; match = u => u.reset_token === String(tok); }
  } else {
    q = `db.users.findOne({ reset_token: ${esc(JSON.stringify(tok))} })`;
    if (tok === null) match = u => u.reset_token === null;
    else if (Array.isArray(tok)) match = u => tok.some(x => x === u.reset_token);
    else if (tok && typeof tok === "object") { const [op, val] = Object.entries(tok)[0] || []; match = u => op === "$ne" ? u.reset_token !== val : op === "$gt" ? u.reset_token !== null && u.reset_token > val : op === "$regex" ? u.reset_token !== null && new RegExp(val).test(u.reset_token) : false; if (op && op.startsWith("$")) lines.push(`<span class="y">MongoDB treats "${esc(op)}" as an operator</span>`); }
    else match = u => u.reset_token === tok;
  }
  const hits = users.filter(match), first = hits[0];
  lines.push("query: " + q);
  const legit = first && typeof body.token === "string" && first.reset_token === body.token;
  lines.push(first ? (legit ? `<span class="g">found ${first.email}: legitimate reset</span>` : `<span class="r">found ${first.email}: attacker resets a stranger's password to "${esc(String(body.password))}"</span>`) : '<span class="g">no user found → "link invalid or expired"</span>');
  $("#uq-out").innerHTML = lines.join("\n"); renderTbl(first ? [first.id] : []);
}
$("#uq-in").addEventListener("input", uq); ["#uq-munge", "#uq-validate"].forEach(s => $(s).addEventListener("change", uq)); $$("input[name=uq-db]").forEach(r => r.addEventListener("change", uq));
$$("[data-uq]").forEach(b => b.onclick = () => { $("#uq-in").value = b.dataset.uq; uq(); }); uq();

