
// 7.2 mini SQL engine
const DB = {
  users: [{ id: 1, name: "admin", password: "S3cr3t!x", role: "superuser" }, { id: 2, name: "alice", password: "wonderland", role: "member" }, { id: 3, name: "bob", password: "builder42", role: "member" }],
  products: [{ id: 1, name: "desk lamp", price: "39.00" }, { id: 2, name: "lava lamp", price: "24.50" }, { id: 3, name: "office chair", price: "189.00" }]
};
function tokenize(sql) {
  const t = []; let i = 0;
  while (i < sql.length) {
    const c = sql[i];
    if (/\s/.test(c)) { i++; continue; }
    if (c === "-" && sql[i + 1] === "-") break; // comment to end
    if (c === "'") { let s = ""; i++; while (i < sql.length) { if (sql[i] === "'" && sql[i + 1] === "'") { s += "'"; i += 2; continue; } if (sql[i] === "'") break; s += sql[i++]; } if (i >= sql.length) throw new Error("unterminated string literal"); i++; t.push({ k: "str", v: s }); continue; }
    if (/[0-9]/.test(c)) { let n = ""; while (/[0-9.]/.test(sql[i] || "")) n += sql[i++]; t.push({ k: "num", v: +n }); continue; }
    if (/[A-Za-z_*]/.test(c)) { let w = ""; while (/[A-Za-z_0-9*]/.test(sql[i] || "")) w += sql[i++]; t.push({ k: "id", v: w }); continue; }
    if (c === "?" || c === "$") { i++; while (/[0-9]/.test(sql[i] || "")) i++; t.push({ k: "param" }); continue; }
    if ("=(),%".includes(c)) { t.push({ k: "op", v: c }); i++; continue; }
    if (c === "<" || c === ">" || c === "!") { let o = c; i++; if (sql[i] === "=" || sql[i] === ">") o += sql[i++]; t.push({ k: "op", v: o }); continue; }
    if (c === ";") { t.push({ k: "op", v: ";" }); i++; continue; }
    throw new Error("unexpected character " + c);
  }
  return t;
}
function runSQL(sql, params = []) {
  const t = tokenize(sql); let p = 0, pi = 0;
  const peek = () => t[p], kw = w => t[p] && t[p].k === "id" && t[p].v.toUpperCase() === w, need = w => { if (!kw(w)) throw new Error(`expected ${w} near "${t[p] ? t[p].v ?? "?" : "end"}"`); p++; };
  function select() {
    need("SELECT"); const cols = []; do { if (t[p] && t[p].v === ",") p++; cols.push(t[p++].v); } while (t[p] && t[p].v === ",");
    need("FROM"); const table = t[p++].v; if (!DB[table]) throw new Error(`no such table: ${table}`);
    let where = null; if (kw("WHERE")) { p++; where = expr(); }
    let limit = Infinity; if (kw("LIMIT")) { p++; limit = t[p++].v; }
    let rows = DB[table].filter(r => !where || where(r));
    rows = rows.slice(0, limit).map(r => cols[0] === "*" ? Object.values(r) : cols.map(c => { if (!(c in r)) throw new Error(`no such column: ${c}`); return r[c]; }));
    return { cols: cols[0] === "*" ? Object.keys(DB[table][0]) : cols, rows };
  }
  function expr() { let l = and(); while (kw("OR")) { p++; const r = and(), a = l; l = row => a(row) || r(row); } return l; }
  function and() { let l = cmp(); while (kw("AND")) { p++; const r = cmp(), a = l; l = row => a(row) && r(row); } return l; }
  function val() {
    const x = t[p++]; if (!x) throw new Error("unexpected end of query");
    if (x.k === "op" && x.v === "(") { const e = expr(); p++; return row => e(row); }
    if (x.k === "str" || x.k === "num") return () => x.v;
    if (x.k === "param") { const v = params[pi++]; return () => v; }
    if (x.k === "id") return row => { if (!(x.v in row)) throw new Error(`no such column: ${x.v}`); return row[x.v]; };
    throw new Error(`syntax error near "${x.v}"`);
  }
  function cmp() {
    const l = val();
    if (t[p] && t[p].k === "op" && ["=", "!=", "<>"].includes(t[p].v)) { const o = t[p++].v, r = val(); return row => o === "=" ? String(l(row)) === String(r(row)) : String(l(row)) !== String(r(row)); }
    if (kw("LIKE")) { p++; const r = val(); return row => new RegExp("^" + String(r(row)).replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*") + "$", "i").test(String(l(row))); }
    return row => !!l(row) && l(row) !== "0";
  }
  let res = select();
  while (kw("UNION")) { p++; const r2 = select(); if (r2.cols.length !== res.cols.length) throw new Error("UNION column count mismatch"); res.rows = res.rows.concat(r2.rows); }
  if (t[p] && !(t[p].k === "op" && t[p].v === ";")) throw new Error(`syntax error near "${t[p].v ?? t[p].k}"`);
  return res;
}
function hl(sql, inputs) { let s = esc(sql); inputs.forEach(v => { if (v) s = s.split(esc(v)).join(`<span class="y">${esc(v)}</span>`); }); const ci = s.indexOf("--"); if (ci >= 0) s = s.slice(0, ci) + '<span class="d">' + s.slice(ci) + "</span>"; return s; }
function table(res) { if (!res.rows.length) return "(0 rows)"; return res.cols.join(" | ") + "\n" + res.rows.map(r => r.join(" | ")).join("\n"); }
function sqLogin() {
  const u = $("#sq-u").value, pw = $("#sq-p").value, mode = $("input[name=sq-mode]:checked").value;
  let sql, out;
  if (mode === "concat") sql = `SELECT * FROM users WHERE name = '${u}' AND password = '${pw}' LIMIT 1`;
  else sql = "SELECT * FROM users WHERE name = $1 AND password = $2 LIMIT 1";
  try {
    const res = mode === "concat" ? runSQL(sql) : runSQL(sql, [u, pw]);
    const shown = mode === "concat" ? hl(sql, [u, pw]) : esc(sql) + `\n<span class="d">params: [${esc(JSON.stringify(u))}, ${esc(JSON.stringify(pw))}]</span>`;
    const who = res.rows[0];
    const legit = who && DB.users.some(x => x.name === u && x.password === pw);
    out = `${shown}\n\n${table(res)}\n\n` + (who ? (legit ? `<span class="g">logged in as ${who[1]} (correct credentials)</span>` : `<span class="r">logged in as ${who[1]} (${who[3]}) WITHOUT the password</span>`) : '<span class="g">login failed</span>');
  } catch (e) { out = hl(sql, [u, pw]) + `\n\n<span class="y">database error: ${esc(e.message)}</span>\n<span class="d">(error messages like this also help attackers map your schema; don't show them to users)</span>`; }
  $("#sq-out").innerHTML = out;
}
function sqSearch() {
  const q = $("#sr-q").value, mode = $("input[name=sr-mode]:checked").value;
  let sql, out;
  if (mode === "concat") sql = `SELECT name, price FROM products WHERE name LIKE '%${q}%'`; else sql = "SELECT name, price FROM products WHERE name LIKE $1";
  try {
    const res = mode === "concat" ? runSQL(sql) : runSQL(sql, ["%" + q + "%"]);
    const leaked = res.rows.some(r => DB.users.some(u => u.name === r[0]));
    out = (mode === "concat" ? hl(sql, [q]) : esc(sql) + `\n<span class="d">params: [${esc(JSON.stringify("%" + q + "%"))}]</span>`) + `\n\n${table(res)}` + (leaked ? '\n\n<span class="r">user credentials leaked into product results</span>' : "");
  } catch (e) { out = hl(sql, [q]) + `\n\n<span class="y">database error: ${esc(e.message)}</span>`; }
  $("#sr-out").innerHTML = out;
}
["#sq-u", "#sq-p"].forEach(s => $(s).addEventListener("input", sqLogin)); $$("input[name=sq-mode]").forEach(r => r.addEventListener("change", sqLogin));
$$("[data-squ]").forEach(b => b.onclick = () => { $("#sq-u").value = b.dataset.squ; $("#sq-p").value = b.dataset.sqp; sqLogin(); });
$("#sr-q").addEventListener("input", sqSearch); $$("input[name=sr-mode]").forEach(r => r.addEventListener("change", sqSearch));
$$("[data-sr]").forEach(b => b.onclick = () => { $("#sr-q").value = b.dataset.sr; sqSearch(); });
sqLogin(); sqSearch();

