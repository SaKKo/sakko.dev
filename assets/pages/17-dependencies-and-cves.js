
const init = () => ({ express: "4.18.2", "body-parser": "1.20.1", qs: "6.11.0", jsonwebtoken: "9.0.0", mongoose: "7.6.0", axios: "1.5.0" });
let v = init(), audited = false;
function tree() {
  const vuln = v.qs === "6.11.0";
  const q = n => vuln && n === "qs" ? `<span class="r">qs@${v.qs}  ← CVE (prototype pollution, high)</span>` : `${n}@${v[n]}`;
  $("#dp-tree").innerHTML = `my-app\n├── express@${v.express}\n│   └── body-parser@${v["body-parser"]}\n│       └── ${q("qs")}\n├── jsonwebtoken@${v.jsonwebtoken}\n├── mongoose@${v.mongoose}\n└── axios@${v.axios}`;
}
$("#dp-audit").onclick = () => { audited = true; $("#dp-out").innerHTML = v.qs === "6.11.0" ? '<span class="r">1 high severity vulnerability</span>\n  qs  &lt;6.11.1  prototype pollution\n  path: express › body-parser › qs\n  fix available: qs@6.11.2 (within body-parser\'s range ^6.11.0)' : '<span class="g">found 0 vulnerabilities</span>'; };
$("#dp-cons").onclick = () => { v.qs = "6.11.2"; tree(); $("#dp-out").innerHTML = '$ npm update qs\nchanged 1 package\n  qs 6.11.0 → 6.11.2\n\n<span class="g">tests pass · diff is one line in the lockfile · deploy now</span>'; };
$("#dp-all").onclick = () => { v = { express: "5.1.0", "body-parser": "2.2.0", qs: "6.14.0", jsonwebtoken: "9.0.2", mongoose: "8.15.0", axios: "1.10.0" }; tree(); $("#dp-out").innerHTML = '$ npm install express@latest mongoose@latest … (everything)\nchanged 214 packages\n  express 4 → 5 (major: removed app.del, changed path matching)\n  mongoose 7 → 8 (major: removed callbacks, changed defaults)\n\n<span class="y">CVE fixed, but 37 tests now fail. The security patch is stuck behind a migration.</span>'; };
$("#dp-reset").onclick = () => { v = init(); tree(); $("#dp-out").textContent = ""; };
tree();

const versions = ["4.17.14", "4.17.15", "4.17.20", "4.17.21", "4.18.0", "4.19.2", "5.0.0", "0.2.3", "0.2.9", "0.3.0"];
const cmp = (a, b) => { const x = a.split(".").map(Number), y = b.split(".").map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };
function sat(r, ver) {
  r = r.trim(); let m;
  if ((m = r.match(/^\^(\d+)\.(\d+)\.(\d+)$/))) { const [M, mi, p] = m.slice(1).map(Number), lo = `${M}.${mi}.${p}`, hi = M > 0 ? `${M + 1}.0.0` : mi > 0 ? `0.${mi + 1}.0` : `0.0.${p + 1}`; return cmp(ver, lo) >= 0 && cmp(ver, hi) < 0; }
  if ((m = r.match(/^~(\d+)\.(\d+)\.(\d+)$/))) { const [M, mi, p] = m.slice(1).map(Number); return cmp(ver, `${M}.${mi}.${p}`) >= 0 && cmp(ver, `${M}.${mi + 1}.0`) < 0; }
  if ((m = r.match(/^>=\s*(\d+\.\d+\.\d+)$/))) return cmp(ver, m[1]) >= 0;
  if ((m = r.match(/^(\d+\.\d+\.\d+)$/))) return cmp(ver, m[1]) === 0;
  return null;
}
function sv() {
  const r = $("#sv-in").value, res = versions.map(x => [x, sat(r, x)]);
  if (res[0][1] === null) { $("#sv-out").innerHTML = '<span class="y">supported forms: ^1.2.3, ~1.2.3, 1.2.3, >=1.2.3</span>'; return; }
  const note = { "4.17.21": "security fix", "5.0.0": "breaking changes", "0.3.0": "0.x minor = breaking" };
  $("#sv-out").innerHTML = res.map(([x, ok]) => `${ok ? '<span class="g">[✓]</span>' : '<span class="d">[ ]</span>'} ${x.padEnd(8)}${note[x] ? ' <span class="' + (x === "4.17.21" ? "k" : "y") + '">' + note[x] + "</span>" : ""}`).join("\n") +
    (sat(r, "4.17.21") === false && sat(r, "4.17.15") ? '\n\n<span class="r">this range can never receive the 4.17.21 security fix. Loosen or bump it.</span>' : "");
}
$("#sv-in").addEventListener("input", sv); $$("[data-sv]").forEach(b => b.onclick = () => { $("#sv-in").value = b.dataset.sv; sv(); }); sv();

